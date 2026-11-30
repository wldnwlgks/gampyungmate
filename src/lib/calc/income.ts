export interface IncomeInput {
  deposit: number; // 보증금 합계
  monthlyRent: number; // 월 임대료 합계
  otherIncome: number; // 기타 연 수입
  depositRatePct: number; // 보증금 운용이율(%)
  vacancyPct: number; // 공실·대손률(%)
  opexRatioPct: number; // 운영경비율(유효총수익 대비, %)
  capRatePct: number; // 환원율(%)
}

export interface IncomeResult {
  pgi: number; // 가능총수익
  vacancyLoss: number;
  egi: number; // 유효총수익
  opex: number; // 운영경비
  noi: number; // 순수익
  value: number; // 수익가액
}

export function calcIncome(input: IncomeInput): IncomeResult {
  const dr = input.depositRatePct / 100;
  const vac = input.vacancyPct / 100;
  const ex = input.opexRatioPct / 100;
  const cap = input.capRatePct / 100;
  const pgi = input.monthlyRent * 12 + input.deposit * dr + (input.otherIncome || 0);
  const vacancyLoss = pgi * vac;
  const egi = pgi - vacancyLoss;
  const opex = egi * ex;
  const noi = egi - opex;
  const value = noi / cap;
  return { pgi, vacancyLoss, egi, opex, noi, value };
}
