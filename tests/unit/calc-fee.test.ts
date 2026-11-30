import { describe, it, expect } from 'vitest';
import { calcFeeQuote, feeOf, DEF_TIERS, FEE_MIN, FEE_SCHEDULE } from '../../src/lib/calc/fee';

describe('수수료 (PRD 부록 A)', () => {
  it('감정평가액 514,800,000원 → 수수료 758,320원', () => {
    expect(feeOf(DEF_TIERS, 514_800_000)).toBe(758_320);
  });

  it('calcFeeQuote 기본값(조정 100%, 실비 없음)도 같은 기준 수수료', () => {
    const r = calcFeeQuote({ value: 514_800_000, adjPct: 100, roundMode: 'none', expenses: [] });
    expect(r.base).toBe(758_320);
    expect(r.fee).toBe(758_320);
    expect(r.supply).toBe(758_320);
    expect(r.vat).toBe(75_832);
    expect(r.total).toBe(834_152);
  });

  it('요율표는 데이터 파일(근거·확인 상태 포함)에서 온다', () => {
    expect(FEE_MIN).toBe(250_000);
    expect(FEE_SCHEDULE.basis).toContain('감정평가업자의 보수에 관한 기준');
    expect(FEE_SCHEDULE.verified).toBeNull();
  });
});

describe('수수료 실비·할인 (AUDIT A2)', () => {
  it('514,800,000원 + 실비 30,000원(과세) + 할인 10% → 공급가액·부가세·합계가 손 계산과 일치', () => {
    const r = calcFeeQuote({
      value: 514_800_000,
      adjPct: 90, // 10% 할인
      roundMode: 'k',
      expenses: [{ name: '공부발급비', amount: 30_000, taxable: true }],
    });
    // 758,320 × 0.9 = 682,488 → 천원 미만 절사 682,000
    expect(r.fee).toBe(682_000);
    expect(r.supply).toBe(712_000); // 682,000 + 30,000
    expect(r.vat).toBe(71_200);
    expect(r.total).toBe(783_200);
  });

  it('면세 실비는 부가세 계산에서 빠지고 합계에만 더해진다', () => {
    const r = calcFeeQuote({
      value: 514_800_000,
      adjPct: 100,
      roundMode: 'none',
      expenses: [
        { name: '여비(과세)', amount: 50_000, taxable: true },
        { name: '등기부 발급비(면세)', amount: 20_000, taxable: false },
      ],
    });
    expect(r.taxableExpenses).toBe(50_000);
    expect(r.nonTaxableExpenses).toBe(20_000);
    expect(r.supply).toBe(758_320 + 50_000); // 면세분은 공급가액(과세분)에 포함하지 않는다
    expect(r.vat).toBe(Math.floor(r.supply * 0.1));
    expect(r.total).toBe(r.supply + r.vat + 20_000);
  });
});
