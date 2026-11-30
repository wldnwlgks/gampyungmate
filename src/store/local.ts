import { PREFIX, planKeyMigration } from './keys';

// 업무 자료는 이 브라우저(localStorage)에만 저장한다. 서버로 보내지 않는다. (CLAUDE.md 2절 1번)
export const store = {
  get<T = unknown>(key: string): T | null {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null');
    } catch {
      return null;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* 저장 공간 부족 등은 조용히 무시 — 기능이 멈추지 않게 한다 */
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* noop */
    }
  },
};

export function gmKeys(): string[] {
  const out: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) out.push(k);
    }
  } catch {
    /* noop */
  }
  return out;
}

// 처음 열었을 때 한 번, appr.* 키를 gm.*로 복사한다. 옛 키는 지우지 않는다(되돌릴 수 있게).
export function migrateLegacyKeys(): void {
  let allKeys: string[] = [];
  try {
    allKeys = Object.keys(localStorage);
  } catch {
    return;
  }
  const plan = planKeyMigration(allKeys);
  plan.forEach(({ from, to }) => {
    try {
      const v = localStorage.getItem(from);
      if (v != null) localStorage.setItem(to, v);
    } catch {
      /* noop */
    }
  });
}
