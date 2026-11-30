// 수수료 견적 — 감정평가액 구간별 요율 (출처: 민간 정리본, 최신 고시 대조 필요. docs/DOMAIN.md 2.4)

export type FeeTier = [number, number]; // [구간 상한(원), 초과분 요율(만분의)]

export const FEE_MIN = 250000;

export const DEF_TIERS: FeeTier[] = [
  [5e7, 0],
  [5e8, 11],
  [1e9, 9],
  [5e9, 8],
  [1e10, 7],
  [5e10, 6],
  [1e11, 5],
  [3e11, 4],
  [6e11, 3],
  [1e12, 2],
  [Infinity, 1],
];

export function feeOf(tiers: FeeTier[], v: number): number {
  if (!(v > 0)) return NaN;
  let f = FEE_MIN;
  let from = 0;
  for (const [to, r] of tiers) {
    if (v > from) f += (Math.min(v, to) - from) * r / 10000;
    from = to;
    if (v <= to) break;
  }
  return f;
}

export function krBig(n: number): string {
  if (!isFinite(n)) return '초과';
  if (n >= 1e12) return n / 1e12 + '조원';
  if (n >= 1e8) return (n / 1e8).toLocaleString('ko-KR') + '억원';
  return (n / 1e4).toLocaleString('ko-KR') + '만원';
}

export interface FeeQuoteInput {
  value: number; // 감정평가액
  adjPct: number; // 조정률(%), 100 = 조정 없음
  roundMode: 'none' | 'k'; // 천원 미만 절사
  expenses: number[]; // 실비 항목들
  tiers?: FeeTier[];
}

export interface FeeQuoteResult {
  base: number; // 기준 수수료
  fee: number; // 조정 후 수수료
  expensesTotal: number;
  supply: number; // 공급가액
  vat: number;
  total: number;
}

export function calcFeeQuote(input: FeeQuoteInput): FeeQuoteResult {
  const tiers = input.tiers ?? DEF_TIERS;
  const base = feeOf(tiers, input.value);
  let fee = base * (input.adjPct / 100);
  if (input.roundMode === 'k') fee = Math.floor(fee / 1000) * 1000;
  const expensesTotal = input.expenses.reduce((s, x) => s + (isFinite(x) ? x : 0), 0);
  const supply = fee + expensesTotal;
  const vat = Math.floor(supply * 0.1);
  const total = supply + vat;
  return { base, fee, expensesTotal, supply, vat, total };
}
