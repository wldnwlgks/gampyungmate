export const LEGACY_PREFIX = 'appr.';
export const PREFIX = 'gm.';

export interface KeyMigration {
  from: string;
  to: string;
}

// localStorage에 실제로 있는 키 이름 목록을 받아, appr.* → gm.* 로 옮길 대상만 고른다.
// gm.* 키가 이미 있으면 건드리지 않는다(한 번만 옮기면 됨, 재실행해도 안전).
export function planKeyMigration(existingKeys: string[]): KeyMigration[] {
  const existing = new Set(existingKeys);
  return existingKeys
    .filter((k) => k.startsWith(LEGACY_PREFIX))
    .map((k) => ({ from: k, to: PREFIX + k.slice(LEGACY_PREFIX.length) }))
    .filter((m) => !existing.has(m.to));
}
