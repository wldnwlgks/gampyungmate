import { PY } from '../format';

export type AreaUnit = 'sqm' | 'py' | 'ha' | 'db' | 'jb' | 'km';
export type PriceUnit = 'sqm' | 'py' | '33';

export const AREA_FACTOR: Record<AreaUnit, number> = { sqm: 1, py: PY, ha: 10000, db: 300 * PY, jb: 3000 * PY, km: 1e6 };
export const AREA_DECIMALS: Record<AreaUnit, number> = { sqm: 2, py: 2, ha: 4, db: 4, jb: 4, km: 6 };

// 단가 단위를 넓이로 환산한 값 — "1 단위 = 이만큼의 ㎡" (AREA_FACTOR와 같은 규칙).
// 평당가는 ㎡당가 × (1평의 ㎡, 400/121) — AUDIT 재점검(2026-11-30)에서 반대 방향으로 계산되던
// 것을 바로잡음. '33'(3.3㎡당)은 관행상 3.3을 그대로 곱하는 표기라 평 환산과 약 0.2% 차이가 난다.
export const PRICE_AREA_FACTOR: Record<PriceUnit, number> = { sqm: 1, py: PY, '33': 3.3 };

// 한 단위의 입력값으로 나머지 모든 면적 단위를 계산한다.
export function convertArea(value: number, from: AreaUnit): Record<AreaUnit, number> {
  const out = {} as Record<AreaUnit, number>;
  (Object.keys(AREA_FACTOR) as AreaUnit[]).forEach((k) => {
    out[k] = (value * AREA_FACTOR[from]) / AREA_FACTOR[k];
  });
  return out;
}

// 단가(원/단위) 환산. 단위가 넓을수록(예: 평 > ㎡) 단가 숫자도 커진다.
export function convertPrice(value: number, from: PriceUnit): Record<PriceUnit, number> {
  const out = {} as Record<PriceUnit, number>;
  (Object.keys(PRICE_AREA_FACTOR) as PriceUnit[]).forEach((k) => {
    out[k] = (value * PRICE_AREA_FACTOR[k]) / PRICE_AREA_FACTOR[from];
  });
  return out;
}
