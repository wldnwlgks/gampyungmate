import { describe, it, expect } from 'vitest';
import { calcLand } from '../../src/lib/calc/land';

describe('공시지가기준법 (PRD 부록 A)', () => {
  it('프로토타입 기본 입력값 → 단가 1,560,000원', () => {
    const r = calcLand({
      pub: 1_250_000,
      time: 1.01234,
      region: 1.0,
      etc: 1.2,
      individualFactors: [1.0, 0.98, 1.0, 1.05, 1.0, 1.0],
      area: 330,
      roundUnit: 's3',
      roundTotal: 'none',
    });
    expect(r.unit).toBe(1_560_000);
  });
});
