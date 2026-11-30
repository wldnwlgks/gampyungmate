import { idb } from '../store/idb';

export interface PhotoRecord {
  id: string;
  caseId: string | null;
  blob: Blob;
  cat: string;
  desc: string;
  date: string;
  gps: [number, number] | null;
  order: number;
}

export const CATS = ['광역위치도', '상세위치도', '지적도', '토지개황도', '건물개황도', '전경', '원경', '건물 외관', '내부', '출입구', '도로 상황', '주위 환경', '이용 상황', '기계·설비', '위치도', '기타'];

function exifOf(buf: ArrayBuffer): { date?: string; gps?: [number, number] } {
  try {
    const v = new DataView(buf);
    if (v.getUint16(0) !== 0xffd8) return {};
    let o = 2;
    while (o < v.byteLength - 10) {
      const m = v.getUint16(o);
      const len = v.getUint16(o + 2);
      if (m === 0xffe1 && v.getUint32(o + 4) === 0x45786966) return tiff(v, o + 10);
      if ((m & 0xff00) !== 0xff00 || m === 0xffda) break;
      o += 2 + len;
    }
  } catch {
    /* noop */
  }
  return {};
}

function tiff(v: DataView, t: number): { date?: string; gps?: [number, number] } {
  const le = v.getUint16(t) === 0x4949;
  const g16 = (p: number) => v.getUint16(p, le);
  const g32 = (p: number) => v.getUint32(p, le);
  const ifd = (off: number) => {
    const n = g16(t + off);
    const o: Record<number, { c: number; vo: number }> = {};
    for (let i = 0; i < n; i++) {
      const e = t + off + 2 + i * 12;
      o[g16(e)] = { c: g32(e + 4), vo: e + 8 };
    }
    return o;
  };
  const str = (tg: { c: number; vo: number }) => {
    const p = tg.c > 4 ? t + g32(tg.vo) : tg.vo;
    let s = '';
    for (let i = 0; i < tg.c - 1; i++) s += String.fromCharCode(v.getUint8(p + i));
    return s;
  };
  const rat = (p: number) => g32(p) / g32(p + 4);
  const res: { date?: string; gps?: [number, number] } = {};
  const i0 = ifd(g32(t + 4));
  try {
    if (i0[0x8769]) {
      const ex = ifd(g32(i0[0x8769].vo));
      const d = ex[0x9003] || ex[0x9004];
      if (d) res.date = str(d);
    }
  } catch {
    /* noop */
  }
  if (!res.date && i0[0x0132])
    try {
      res.date = str(i0[0x0132]);
    } catch {
      /* noop */
    }
  try {
    if (i0[0x8825]) {
      const gp = ifd(g32(i0[0x8825].vo));
      if (gp[2] && gp[4]) {
        const dms = (tg: { c: number; vo: number }) => {
          const p = t + g32(tg.vo);
          return rat(p) + rat(p + 8) / 60 + rat(p + 16) / 3600;
        };
        let la = dms(gp[2]);
        let lo = dms(gp[4]);
        if (gp[1] && String.fromCharCode(v.getUint8(gp[1].vo)) === 'S') la = -la;
        if (gp[3] && String.fromCharCode(v.getUint8(gp[3].vo)) === 'W') lo = -lo;
        if (isFinite(la) && isFinite(lo) && (la || lo)) res.gps = [+la.toFixed(6), +lo.toFixed(6)];
      }
    }
  } catch {
    /* noop */
  }
  if (res.date) {
    const m = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2})/.exec(res.date);
    res.date = m ? `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}` : '';
  }
  return res;
}

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });

export async function shrink(src: string, rot = 0): Promise<Blob> {
  const img = await loadImg(src);
  const M = 1600;
  const s = Math.min(1, M / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * s);
  const h = Math.round(img.naturalHeight * s);
  const c = document.createElement('canvas');
  const sw = rot % 180 !== 0;
  c.width = sw ? h : w;
  c.height = sw ? w : h;
  const x = c.getContext('2d')!;
  x.translate(c.width / 2, c.height / 2);
  x.rotate((rot * Math.PI) / 180);
  x.drawImage(img, -w / 2, -h / 2, w, h);
  return await new Promise<Blob>((resolve) => c.toBlob((b) => resolve(b!), 'image/jpeg', 0.85));
}

export async function hydrateUrl(p: PhotoRecord): Promise<string> {
  return URL.createObjectURL(p.blob);
}

// 사진 파일을 줄이고 촬영 정보를 읽어 gm-db 'p' 저장소에 넣는다. 추가된 레코드를 반환한다.
export async function addImageFiles(files: File[] | FileList, caseId: string | null): Promise<PhotoRecord[]> {
  const list = Array.from(files).filter((f) => /^image\//.test(f.type));
  const added: PhotoRecord[] = [];
  let order = (await idb.all<PhotoRecord>('p')).filter((p) => p.caseId === caseId).length;
  for (const f of list) {
    try {
      let ex: { date?: string; gps?: [number, number] } = {};
      if (/jpe?g/i.test(f.type)) ex = exifOf(await f.arrayBuffer());
      const u = URL.createObjectURL(f);
      const blob = await shrink(u);
      URL.revokeObjectURL(u);
      const rec: PhotoRecord = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        caseId,
        blob,
        cat: order === 0 ? '전경' : '기타',
        desc: '',
        date: ex.date || '',
        gps: ex.gps || null,
        order: order++,
      };
      await idb.put(rec, 'p');
      added.push(rec);
    } catch {
      /* 읽지 못한 사진 하나는 건너뛴다 */
    }
  }
  return added;
}
