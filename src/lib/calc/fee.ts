import feeScheduleRaw from '../../data/fee-schedule.json' with { type: 'json' };

// 수수료 견적 — 감정평가액 구간별 요율 (출처: 민간 정리본, 최신 고시 대조 필요. docs/DOMAIN.md 2.4)

export type FeeTier = [number, number]; // [구간 상한(원), 초과분 요율(만분의)]

export interface FeeScheduleData {
  basis: string;
  effective: string | null;
  source: string | null;
  verified: string | null;
  note?: string;
  min: number;
  tiers: [number | null, number][];
}

export const FEE_SCHEDULE = feeScheduleRaw as FeeScheduleData;
export const FEE_MIN = FEE_SCHEDULE.min;
export const DEF_TIERS: FeeTier[] = FEE_SCHEDULE.tiers.map(([to, r]) => [to == null ? Infinity : to, r]);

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

export interface ExpenseItem {
  name: string;
  amount: number;
  taxable: boolean; // 과세(실비 대부분)면 true, 면세 항목이면 false
}

export interface FeeQuoteInput {
  value: number; // 감정평가액
  adjPct: number; // 조정률(%), 100 = 조정 없음(100 초과면 할증, 미만이면 할인)
  roundMode: 'none' | 'k'; // 천원 미만 절사
  expenses: ExpenseItem[]; // 실비 항목들(과세·면세 구분)
  tiers?: FeeTier[];
}

export interface FeeQuoteResult {
  base: number; // 기준 수수료
  fee: number; // 조정 후 수수료
  taxableExpenses: number;
  nonTaxableExpenses: number;
  expensesTotal: number;
  supply: number; // 공급가액(과세분 = 수수료 + 실비 과세분)
  vat: number;
  total: number; // 공급가액 + 부가세 + 실비 면세분
}

export function calcFeeQuote(input: FeeQuoteInput): FeeQuoteResult {
  const tiers = input.tiers ?? DEF_TIERS;
  const base = feeOf(tiers, input.value);
  let fee = base * (input.adjPct / 100);
  if (input.roundMode === 'k') fee = Math.floor(fee / 1000) * 1000;
  const taxableExpenses = input.expenses.filter((e) => e.taxable).reduce((s, e) => s + (isFinite(e.amount) ? e.amount : 0), 0);
  const nonTaxableExpenses = input.expenses.filter((e) => !e.taxable).reduce((s, e) => s + (isFinite(e.amount) ? e.amount : 0), 0);
  const supply = fee + taxableExpenses;
  const vat = Math.floor(supply * 0.1);
  const total = supply + vat + nonTaxableExpenses;
  return { base, fee, taxableExpenses, nonTaxableExpenses, expensesTotal: taxableExpenses + nonTaxableExpenses, supply, vat, total };
}

export interface FeePreset {
  adjPct: number;
  roundMode: 'none' | 'k';
  expenses: ExpenseItem[];
}
