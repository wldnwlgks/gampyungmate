import { describe, it, expect } from 'vitest';
import { judgeTenants, BASIS_NOTE } from '../../src/lib/calc/tenant-priority';
import type { PriorityRepayTable } from '../../src/lib/calc/desk';

// 2023-02-21 시행 주택 표(src/data/priority-repay.json과 동일한 값)를 가짜로 재구성해 쓴다.
const TABLE: PriorityRepayTable = {
  kind: 'home',
  effective: '2023-02-21',
  basis: '주택임대차보호법 시행령',
  source: null,
  verified: null,
  regions: [
    { key: 'seoul', label: '서울특별시', includes: [], depositCap: 165000000, repay: 55000000 },
    { key: 'etc', label: '그 밖의 지역', includes: [], depositCap: 75000000, repay: 25000000 },
  ],
};
const MORTGAGE_DATE = '2024-01-01';

describe('judgeTenants', () => {
  it('보증금이 기준 이하이고 전입이 설정일보다 빠르면 소액임차인으로 인정한다', () => {
    const r = judgeTenants([{ tenant: '임차인1', deposit: 30000000, moveInDate: '2019-03-01' }], TABLE, 'seoul', MORTGAGE_DATE);
    expect(r.judgements[0].qualifies).toBe(true);
    expect(r.judgements[0].recognizedRepay).toBe(30000000); // 최우선변제금(5500만)보다 보증금이 작으면 보증금만큼
    expect(r.qualifyingCount).toBe(1);
  });

  it('보증금이 기준을 넘으면 인정하지 않는다', () => {
    const r = judgeTenants([{ tenant: '임차인2', deposit: 200000000, moveInDate: '2019-03-01' }], TABLE, 'seoul', MORTGAGE_DATE);
    expect(r.judgements[0].qualifies).toBe(false);
    expect(r.judgements[0].recognizedRepay).toBe(0);
  });

  it('전입일이 설정일보다 늦으면 대항요건 미비로 인정하지 않는다', () => {
    const r = judgeTenants([{ tenant: '임차인3', deposit: 50000000, moveInDate: '2024-06-01' }], TABLE, 'seoul', MORTGAGE_DATE);
    expect(r.judgements[0].qualifies).toBe(false);
    expect(r.judgements[0].reason).toContain('전입일');
  });

  it('전입일을 모르면 확인 필요(null)로 남기고 숫자를 지어내지 않는다', () => {
    const r = judgeTenants([{ tenant: '임차인4', deposit: 50000000, moveInDate: '' }], TABLE, 'seoul', MORTGAGE_DATE);
    expect(r.judgements[0].qualifies).toBeNull();
    expect(r.judgements[0].recognizedRepay).toBe(0);
    expect(r.needsCheckCount).toBe(1);
  });

  it('설정일 당시 표가 없으면(null) 전원 확인 필요로 남긴다', () => {
    const r = judgeTenants([{ tenant: '임차인5', deposit: 30000000, moveInDate: '2019-03-01' }], null, 'seoul', MORTGAGE_DATE);
    expect(r.judgements[0].qualifies).toBeNull();
  });

  it('인정 금액 합계를 더한다', () => {
    const r = judgeTenants(
      [
        { tenant: 'A', deposit: 30000000, moveInDate: '2019-03-01' },
        { tenant: 'B', deposit: 60000000, moveInDate: '2020-01-01' },
      ],
      TABLE,
      'seoul',
      MORTGAGE_DATE
    );
    expect(r.totalRecognized).toBe(85000000); // A: min(5500만,3000만)=3000만, B: min(5500만,6000만)=5500만
  });

  it('판정 기준 자체가 확인 전이라는 경고를 항상 함께 돌려준다', () => {
    const r = judgeTenants([{ tenant: '임차인1', deposit: 30000000, moveInDate: '2019-03-01' }], TABLE, 'seoul', MORTGAGE_DATE);
    expect(r.basisNote).toBe(BASIS_NOTE);
    expect(r.basisNote).toContain('판정 기준 확인 필요');
  });
});
