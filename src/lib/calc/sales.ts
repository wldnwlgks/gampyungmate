export interface SalesCase {
  unitPrice: number; // 거래 단가
  adjustment: number; // 사정보정
  timeFactor: number; // 시점수정
  regionFactor: number; // 지역요인
  individualFactor: number; // 개별요인
  use: boolean;
}

export function calcSalesCaseUnit(c: SalesCase): number {
  return c.unitPrice * c.adjustment * c.timeFactor * c.regionFactor * c.individualFactor;
}

export interface SalesAdjustmentInput {
  cases: SalesCase[];
  how: 'avg' | number; // 평균 또는 특정 사례 인덱스
  area: number;
  landUnitPrice: number; // 공시지가기준법 단가
  landWeightPct: number; // 공시지가기준법 가중치(%)
}

export interface SalesAdjustmentResult {
  caseUnits: number[];
  comparedUnit: number; // 비준단가
  comparedValue: number; // 비준가액
  landValue: number;
  gapPct: number; // 비준가액 기준 두 가액 차이(%)
  finalUnit: number; // 조정 단가
  finalValue: number; // 조정 가액
}

export function calcSalesAdjustment(input: SalesAdjustmentInput): SalesAdjustmentResult {
  const caseUnits = input.cases.map(calcSalesCaseUnit);
  let comparedUnit: number;
  if (input.how === 'avg') {
    const used = input.cases.filter((c, i) => c.use && isFinite(caseUnits[i]));
    const usedUnits = input.cases.map((c, i) => (c.use && isFinite(caseUnits[i]) ? caseUnits[i] : null)).filter((x): x is number => x !== null);
    comparedUnit = used.length ? usedUnits.reduce((s, v) => s + v, 0) / used.length : NaN;
  } else {
    comparedUnit = caseUnits[input.how];
  }
  const comparedValue = comparedUnit * input.area;
  const landValue = input.landUnitPrice * input.area;
  const gapPct = ((comparedValue - landValue) / landValue) * 100;
  const w = input.landWeightPct / 100;
  const finalUnit = input.landUnitPrice * w + comparedUnit * (1 - w);
  const finalValue = finalUnit * input.area;
  return { caseUnits, comparedUnit, comparedValue, landValue, gapPct, finalUnit, finalValue };
}
