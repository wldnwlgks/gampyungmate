import { idb, type StoreName } from './idb';
import { gmKeys } from './local';

export const APP_NAME = '감평메이트';
export const LEGACY_APP_NAME = '감정평가 도구함';
const LEGACY_PREFIX = 'appr.';
const PREFIX = 'gm.';

export interface BackupFile {
  app: string;
  version: number;
  saved: string;
  local: Record<string, string>;
  photos?: BackupBlobRow[];
  atts?: BackupBlobRow[];
  tpls?: BackupBlobRow[];
}

interface BackupBlobRow {
  id: string;
  data: string; // data: URL
  [key: string]: unknown;
}

export function blobToData(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(b);
  });
}

export async function dataToBlob(u: string): Promise<Blob> {
  const m = /^data:([^;]+);base64,(.*)$/.exec(u);
  if (!m) throw new Error('잘못된 data URL');
  const bin = atob(m[2]);
  const a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type: m[1] });
}

export async function buildBackup(includePhotos: boolean): Promise<BackupFile> {
  const data: BackupFile = { app: APP_NAME, version: 1, saved: new Date().toISOString(), local: {} };
  gmKeys().forEach((k) => {
    try {
      const v = localStorage.getItem(k);
      if (v != null) data.local[k] = v;
    } catch {
      /* noop */
    }
  });
  if (includePhotos) {
    data.photos = [];
    for (const p of await idb.all<StoredRow>('p')) data.photos.push(await toBackupRow(p));
    data.atts = [];
    for (const a of await idb.all<StoredRow>('a')) data.atts.push(await toBackupRow(a));
    data.tpls = [];
    for (const t of await idb.all<StoredRow>('t')) data.tpls.push(await toBackupRow(t));
  }
  return data;
}

interface StoredRow {
  id: string;
  blob: Blob;
  [key: string]: unknown;
}

async function toBackupRow(o: StoredRow): Promise<BackupBlobRow> {
  const { blob, ...rest } = o;
  return { ...rest, data: await blobToData(blob) };
}

export class RestoreError extends Error {}

// 지금 이 버전("감평메이트")과 예전 프로토타입("감정평가 도구함") 백업을 둘 다 복원한다.
export async function restoreBackup(json: string): Promise<void> {
  let d: BackupFile;
  try {
    d = JSON.parse(json);
  } catch {
    throw new RestoreError('이 사이트의 백업 파일이 아닙니다');
  }
  if (!d || typeof d.local !== 'object' || (d.app !== APP_NAME && d.app !== LEGACY_APP_NAME)) {
    throw new RestoreError('이 사이트의 백업 파일이 아닙니다');
  }
  const isLegacy = d.app === LEGACY_APP_NAME;
  Object.entries(d.local).forEach(([k, v]) => {
    if (typeof v !== 'string') return;
    if (isLegacy) {
      if (!k.startsWith(LEGACY_PREFIX)) return;
      try {
        localStorage.setItem(PREFIX + k.slice(LEGACY_PREFIX.length), v);
      } catch {
        /* noop */
      }
    } else {
      if (!k.startsWith(PREFIX)) return;
      try {
        localStorage.setItem(k, v);
      } catch {
        /* noop */
      }
    }
  });

  await restoreBlobStore(d.photos, 'p', (r, b) => ({
    id: String(r.id),
    caseId: r.caseId ? String(r.caseId) : null,
    blob: b,
    cat: String(r.cat || '기타'),
    desc: String(r.desc || ''),
    date: String(r.date || ''),
    gps: Array.isArray(r.gps) ? (r.gps as unknown[]).map(Number) : null,
    order: +(r.order as number) || 0,
  }));
  await restoreBlobStore(d.atts, 'a', (r, b) => ({
    id: String(r.id),
    caseId: String(r.caseId || ''),
    name: String(r.name || '첨부'),
    type: String(r.type || ''),
    tag: String(r.tag || '기타'),
    added: +(r.added as number) || Date.now(),
    blob: b,
  }));
  await restoreBlobStore(d.tpls, 't', (r, b) => ({
    id: String(r.id),
    name: String(r.name || '양식'),
    ext: ['docx', 'xlsx', 'hwpx'].includes(r.ext as string) ? r.ext : 'docx',
    added: +(r.added as number) || Date.now(),
    blob: b,
  }));
}

async function restoreBlobStore(
  rows: BackupBlobRow[] | undefined,
  storeName: StoreName,
  mk: (r: BackupBlobRow, b: Blob) => unknown
): Promise<void> {
  if (!Array.isArray(rows) || !rows.length) return;
  for (const o of await idb.all<{ id: string }>(storeName)) await idb.del(o.id, storeName);
  for (const r of rows) {
    try {
      if (!/^data:/.test(r.data)) continue;
      await idb.put(mk(r, await dataToBlob(r.data)), storeName);
    } catch {
      /* noop — 손상된 행 하나는 건너뛰고 나머지는 복원한다 */
    }
  }
}
