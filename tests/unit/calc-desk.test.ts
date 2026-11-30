import { describe, it, expect } from 'vitest';
import { calcDesk, latestPriorityRepayTable, priorityRepayLookup } from '../../src/lib/calc/desk';

describe('탁상감정·담보검토 (PRD 부록 A)', () => {
  it('프로토타입 기본 입력값(현재 시행령, 서울, 설정일 미입력)', () => {
    const seoul = latestPriorityRepayTable('home').regions.find((r) => r.key === 'seoul')!;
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
    expect(r.capped).toBe(false);
  });
});

describe('최우선변제금 연혁 (AUDIT A1)', () => {
  it('(주택, 2022-03-01, 서울) → 5,000만원 — 2021-05-11 시행령 적용', () => {
    const table = priorityRepayLookup('home', '2022-03-01');
    expect(table?.effective).toBe('2021-05-11');
    const seoul = table!.regions.find((r) => r.key === 'seoul')!;
    expect(seoul.repay).toBe(50_000_000);
  });

  it('(주택, 오늘, 서울, 가액 1억, 방 3) → 1/2 한도로 5,000만원까지만 공제', () => {
    const table = priorityRepayLookup('home', '2026-11-30')!;
    const seoul = table.regions.find((r) => r.key === 'seoul')!;
    expect(seoul.repay).toBe(55_000_000); // 현재(2023-02-21) 시행령

    const r = calcDesk({
      value: 100_000_000,
      ltvPct: 70,
      priorLien: 0,
      repayPerUnit: seoul.repay,
      units: 3,
      actualDeposit: 0,
    });
    expect(r.roomDeduction).toBe(165_000_000);
    expect(r.capped).toBe(true);
    expect(r.deduction).toBe(50_000_000);
  });

  it('표에 없는 오래된 설정일은 숫자를 지어내지 않고 null(확인 필요)을 돌려준다', () => {
    expect(priorityRepayLookup('home', '1999-01-01')).toBeNull();
    expect(priorityRepayLookup('shop', '2010-01-01')).toBeNull();
  });

  it('화면에 적용한 시행일을 보여줄 수 있어야 한다', () => {
    const table = priorityRepayLookup('home', '2015-01-01')!;
    expect(table.effective).toBe('2014-01-01');
    expect(table.basis).toContain('주택임대차보호법');
  });
});
