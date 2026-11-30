import { describe, it, expect } from 'vitest';
import { calcFeeQuote, feeOf, DEF_TIERS } from '../../src/lib/calc/fee';

describe('수수료 (PRD 부록 A)', () => {
  it('감정평가액 514,800,000원 → 수수료 758,320원', () => {
    expect(feeOf(DEF_TIERS, 514_800_000)).toBe(758_320);
  });

  it('calcFeeQuote 기본값(조정 100%, 실비 없음)도 같은 기준 수수료', () => {
    const r = calcFeeQuote({ value: 514_800_000, adjPct: 100, roundMode: 'none', expenses: [0, 0, 0, 0] });
    expect(r.base).toBe(758_320);
    expect(r.fee).toBe(758_320);
    expect(r.supply).toBe(758_320);
    expect(r.vat).toBe(75_832);
    expect(r.total).toBe(834_152);
  });
});
