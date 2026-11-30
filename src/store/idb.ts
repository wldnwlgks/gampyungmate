// IndexedDB 래퍼. 사진(p)·첨부(a)·내 양식(t)을 저장한다. (CLAUDE.md 2절 1번: 업무 자료는 기기 안에만)
export const DB_NAME = 'gm-db';
export const LEGACY_DB_NAME = 'appr-photos';
export const STORES = ['p', 'a', 't'] as const;
export type StoreName = (typeof STORES)[number];

function openDb(name: string, version: number): Promise<IDBDatabase | false> {
  return new Promise((resolve) => {
    try {
      const r = indexedDB.open(name, version);
      r.onupgradeneeded = () => {
        const d = r.result;
        STORES.forEach((n) => {
          if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: 'id' });
        });
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

class Idb {
  private db: IDBDatabase | false | null = null;
  private opening: Promise<IDBDatabase | false> | null = null;

  async open(): Promise<IDBDatabase | false> {
    if (this.db !== null) return this.db;
    if (!this.opening) this.opening = openDb(DB_NAME, 1).then((d) => (this.db = d));
    return this.opening;
  }

  private async tx<T>(storeName: StoreName, mode: IDBTransactionMode, fn: (os: IDBObjectStore) => IDBRequest | void): Promise<T | null> {
    const d = await this.open();
    if (!d) return null;
    try {
      return await new Promise<T | null>((resolve, reject) => {
        const t = d.transaction(storeName, mode);
        const os = t.objectStore(storeName);
        let out: T | null = null;
        const q = fn(os);
        if (q) q.onsuccess = () => (out = q.result);
        t.oncomplete = () => resolve(out);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      });
    } catch {
      return null;
    }
  }

  put(o: unknown, storeName: StoreName = 'p') {
    return this.tx(storeName, 'readwrite', (os) => os.put(o));
  }
  del(id: string, storeName: StoreName = 'p') {
    return this.tx(storeName, 'readwrite', (os) => os.delete(id));
  }
  async all<T = any>(storeName: StoreName = 'p'): Promise<T[]> {
    return (await this.tx<T[]>(storeName, 'readonly', (os) => os.getAll())) || [];
  }
}

export const idb = new Idb();

const MIGRATED_FLAG = 'gm.idbMigrated';

// 이전 프로토타입이 쓰던 'appr-photos' DB의 사진·첨부·양식을 'gm-db'로 한 번만 복사한다.
export async function migrateLegacyPhotosDb(): Promise<void> {
  try {
    if (localStorage.getItem(MIGRATED_FLAG)) return;
  } catch {
    return;
  }
  const old = await openDb(LEGACY_DB_NAME, 2);
  if (!old) {
    try {
      localStorage.setItem(MIGRATED_FLAG, '1');
    } catch {
      /* noop */
    }
    return;
  }
  for (const storeName of STORES) {
    if (!old.objectStoreNames.contains(storeName)) continue;
    const rows: unknown[] = await new Promise((resolve) => {
      try {
        const t = old.transaction(storeName, 'readonly');
        const q = t.objectStore(storeName).getAll();
        q.onsuccess = () => resolve(q.result || []);
        q.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
    for (const row of rows) await idb.put(row, storeName);
  }
  try {
    localStorage.setItem(MIGRATED_FLAG, '1');
  } catch {
    /* noop */
  }
}
