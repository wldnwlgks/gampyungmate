import { describe, it, expect } from 'vitest';
import { parseLeaseTable } from '../../src/lib/parse/lease-table';

// 실제 개인정보 없이 만든 가짜 임대차 현황표(AI_IDEAS.md ★2 테스트용).
const FAKE_TABLE = ['임차인\t호실\t보증금\t전입일\t확정일자', '임차인1\t101호\t30,000,000\t2019-03-01\t2019-03-02', '임차인2\t102호\t200,000,000\t2021-01-10\t2021-01-10'].join('\n');

describe('parseLeaseTable', () => {
  it('탭 구분 표에서 임차인·보증금·전입일·확정일자를 뽑는다', () => {
    const r = parseLeaseTable(FAKE_TABLE);
    expect(r.mode).toBe('table');
    expect(r.rows).toHaveLength(2);
    expect(r.rows[0].deposit).toBe(30000000);
    expect(r.rows[0].moveInDate).toBe('2019-03-01');
    expect(r.rows[1].deposit).toBe(200000000);
  });

  it('표 형식이 아니면 빈 결과를 돌려준다', () => {
    const r = parseLeaseTable('그냥 아무 텍스트');
    expect(r.mode).toBe('empty');
    expect(r.rows).toHaveLength(0);
  });
});
