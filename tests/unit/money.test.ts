import { describe, it, expect } from 'vitest';
import { moneyOf } from '../../src/lib/money';

describe('한글 금액 파서 (PRD 부록 A)', () => {
  it('"3억 2천만원" → 320,000,000', () => {
    expect(moneyOf('3억 2천만원')).toBe(320_000_000);
  });
});
