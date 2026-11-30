import { PY } from '../format';

export type AreaUnit = 'sqm' | 'py' | 'ha' | 'db' | 'jb' | 'km';
export type PriceUnit = 'sqm' | 'py' | '33';

export const AREA_FACTOR: Record<AreaUnit, number> = { sqm: 1, py: PY, ha: 10000, db: 300 * PY, jb: 3000 * PY, km: 1e6 };
export const AREA_DECIMALS: Record<AreaUnit, number> = { sqm: 2, py: 2, ha: 4, db: 4, jb: 4, km: 6 };
export const PRICE_FACTOR: Record<PriceUnit, number> = { sqm: 1, py: 1 / PY, '33': 1 / 3.3 };

// 한 단위의 입력값으로 나머지 모든 면적 단위를 계산한다.
export function convertArea(value: number, from: AreaUnit): Record<AreaUnit, number> {
  const out = {} as Record<AreaUnit, number>;
  (Object.keys(AREA_FACTOR) as AreaUnit[]).forEach((k) => {
    out[k] = value * AREA_FACTOR[from] / AREA_FACTOR[k];
  });
  return out;
}

export function convertPrice(value: number, from: PriceUnit): Record<PriceUnit, number> {
  const out = {} as Record<PriceUnit, number>;
  (Object.keys(PRICE_FACTOR) as PriceUnit[]).forEach((k) => {
    out[k] = value * PRICE_FACTOR[k] / PRICE_FACTOR[from];
  });
  return out;
}
