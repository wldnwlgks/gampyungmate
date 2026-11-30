export type DepreciationMethod = 'sl' | 'db'; // 정액법 / 정률법

export interface CostInput {
  unitCost: number; // 재조달원가 단가
  area: number; // 연면적
  usefulLife: number; // 경제적 내용연수
  age: number; // 경과연수
  residualRatePct: number; // 잔가율(%)
  method: DepreciationMethod;
}

export interface CostResult {
  replacementCost: number; // 재조달원가
  depreciation: number; // 감가수정액
  rate: number; // 잔존가치율(0~1)
  value: number; // 적산가액
  unitValue: number; // ㎡당 적산단가
}

export function calcCost(input: CostInput): CostResult {
  const { unitCost, area, usefulLife: N, age: n, method } = input;
  const R = input.residualRatePct / 100;
  const rc = unitCost * area;
  let rate: number;
  if (method === 'sl') {
    rate = 1 - (1 - R) * Math.min(n, N) / N;
  } else {
    if (!(R > 0)) {
      rate = NaN;
    } else {
      const k = 1 - Math.pow(R, 1 / N);
      rate = Math.pow(1 - k, Math.min(n, N));
    }
  }
  const value = rc * rate;
  return { replacementCost: rc, depreciation: rc - value, rate, value, unitValue: value / area };
}
