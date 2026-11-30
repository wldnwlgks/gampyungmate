import { describe, it, expect } from 'vitest';
import { calcDesk, priorityRepayTable } from '../../src/lib/calc/desk';

describe('탁상감정·담보검토 (PRD 부록 A)', () => {
  it('프로토타입 기본 입력값(현재 시행령, 서울, 설정일 미입력)', () => {
    const seoul = priorityRepayTable('home').regions.find((r) => r.key === 'seoul')!;
    expect(seoul.repay).toBe(55_000_000);

    const r = calcDesk({
      value: 514_800_000,
      ltvPct: 70,
      priorLien: 0,
      repayPerUnit: seoul.repay,
      units: 1,
      actualDeposit: 0,
    });
    expect(r.loanAmount).toBe(360_360_000);
    expect(r.deduction).toBe(55_000_000);
    expect(r.available).toBe(305_360_000);
  });
});
