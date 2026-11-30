import { describe, it, expect } from 'vitest';
import { parseRegistryRisks } from '../../src/lib/parse/registry-text';

// 실제 개인정보 없이 만든 가짜 등기부 텍스트(AI_IDEAS.md ★3 테스트용).
const FAKE_REGISTRY = `
등기사항전부증명서(현재 유효사항)

[토지] 서울특별시 강남구 테스트동 100-1

고유번호 1234-5678-901234

                        【 표제부 】 (토지의 표시)
표시번호  접수            소재지번                지목    면적       등기원인 및 기타사항
1    2015년3월5일     서울특별시 강남구 테스트동 100-1    대   330제곱미터

                        【 갑구 】 (소유권에 관한 사항)
순위번호  등기목적        접수                등기원인             권리자 및 기타사항
1    소유권보존      2015년3월5일 제1000호    2015년2월20일 신축    소유자 홍길동 서울특별시 강남구
2    소유권이전      2019년6월1일 제2000호    2019년5월20일 매매    소유자 김철수 서울특별시 서초구
3    가압류          2024년3월2일 제3000호    2024년2월28일 서울중앙지방법원의 가압류결정(2024카단123)  청구금액 금50,000,000원 채권자 주식회사테스트은행

                        【 을구 】 (소유권 이외의 권리에 관한 사항)
순위번호  등기목적             접수                등기원인                권리자 및 기타사항
1    근저당권설정     2018년7월1일 제4000호    2018년6월28일 설정계약      채권최고액 금300,000,000원 채무자 김철수 근저당권자 주식회사국민테스트은행
2    근저당권설정     2020년2월1일 제5000호    2020년1월20일 설정계약      채권최고액 금100,000,000원 근저당권자 주식회사신한테스트은행
3    1번근저당권설정등기말소   2022년5월1일 제6000호   2022년4월25일 해지

열람일시 : 2026년11월30일
`;

describe('parseRegistryRisks', () => {
  it('갑구·을구 항목을 종류별로 찾는다', () => {
    const r = parseRegistryRisks(FAKE_REGISTRY);
    expect(r.structured).toBe(true);
    const types = r.items.map((i) => i.type);
    expect(types).toContain('가압류');
    expect(types).toContain('근저당권');
    expect(types).toContain('소유권이전');
  });

  it('말소된 근저당권은 선순위 합계에서 뺀다', () => {
    const r = parseRegistryRisks(FAKE_REGISTRY);
    // 1번 근저당권(3억)은 말소됐고, 2번(1억)만 살아 있다.
    expect(r.activeMortgages).toHaveLength(1);
    expect(r.activeMortgages[0].amount).toBe(100000000);
    expect(r.firstMortgageDate).toBe('2020-02-01');
    expect(r.priorLienTotal).toBe(100000000);
  });

  it('가압류는 위험(danger)으로 분류한다', () => {
    const r = parseRegistryRisks(FAKE_REGISTRY);
    const item = r.items.find((i) => i.type === '가압류');
    expect(item?.risk).toBe('danger');
    expect(item?.amount).toBe(50000000);
  });

  it('말소기준권리 후보를 이른 순으로 나열한다(확정하지 않음)', () => {
    const r = parseRegistryRisks(FAKE_REGISTRY);
    expect(r.auctionBaseCandidates.length).toBeGreaterThan(0);
    expect(r.auctionBaseCandidates[0].date).toBe('2020-02-01');
  });

  it('갑구·을구를 찾지 못하면 구조 없음으로 경고한다', () => {
    const r = parseRegistryRisks('관계없는 텍스트입니다.');
    expect(r.structured).toBe(true);
    expect(r.items).toHaveLength(0);
    expect(r.warnings.length).toBeGreaterThan(0);
  });
});
