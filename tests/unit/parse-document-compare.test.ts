import { describe, it, expect } from 'vitest';
import { parseDocumentText, compareDocuments } from '../../src/lib/parse/document-compare';

// 실제 개인정보 없이 만든 가짜 공부 텍스트(AI_IDEAS.md ★1 테스트용).
const FAKE_REGISTRY = `
[토지] 서울특별시 강남구 테스트동 100-1
지목 대
표시번호 1 2015년3월5일 서울특별시 강남구 테스트동 100-1 대 330제곱미터
갑구
1 소유권보존 소유자 홍길동
2 소유권이전 소유자 김철수
`;

const FAKE_LAND_REGISTER = `
토지대장
소재 서울특별시 강남구 테스트동 100-1
지번 100-1
지목 대
면적 333㎡
소유자 김철수
`;

const FAKE_BUILDING_REGISTER = `
건축물대장(일반건축물)
대지위치 서울특별시 강남구 테스트동 100-1
구조 철근콘크리트구조
주용도 근린생활시설
지상 3층
사용승인일 2015년 3월 10일
`;

const FAKE_LAND_USE_PLAN = `
토지이용계획확인서
소재지 서울특별시 강남구 테스트동 100-1
지목 대
면적 330㎡
지역지구등 지정여부 제2종일반주거지역
`;

describe('parseDocumentText', () => {
  it('등기부에서 소재지·지번·지목·면적·소유자(최신)를 뽑는다', () => {
    const d = parseDocumentText('등기부', FAKE_REGISTRY);
    expect(d.fields.지번).toBe('100-1');
    expect(d.fields.지목).toBe('대');
    expect(d.fields.면적).toBe('330');
    expect(d.fields.소유자).toBe('김철수');
  });

  it('토지대장에서 면적을 뽑는다', () => {
    const d = parseDocumentText('토지대장', FAKE_LAND_REGISTER);
    expect(d.fields.면적).toBe('333');
    expect(d.fields.소유자).toBe('김철수');
  });

  it('건축물대장에서 구조·용도·사용승인일을 뽑는다', () => {
    const d = parseDocumentText('건축물대장', FAKE_BUILDING_REGISTER);
    expect(d.fields.구조).toBe('철근콘크리트구조');
    expect(d.fields.용도).toBe('근린생활시설');
    expect(d.fields.사용승인일).toBe('2015-03-10');
  });

  it('토지이용계획에서 용도지역을 뽑는다', () => {
    const d = parseDocumentText('토지이용계획', FAKE_LAND_USE_PLAN);
    expect(d.fields.용도지역).toBe('제2종일반주거지역');
  });
});

describe('compareDocuments', () => {
  it('등기부 면적(330)과 토지대장 면적(333)이 다르면 불일치로 표시한다', () => {
    const docs = [parseDocumentText('등기부', FAKE_REGISTRY), parseDocumentText('토지대장', FAKE_LAND_REGISTER)];
    const mismatches = compareDocuments(docs);
    const areaMismatch = mismatches.find((m) => m.field === '면적');
    expect(areaMismatch).toBeTruthy();
    expect(areaMismatch?.values.map((v) => v.value).sort()).toEqual(['330', '333']);
  });

  it('값이 같은 항목(지번)은 불일치로 표시하지 않는다', () => {
    const docs = [parseDocumentText('등기부', FAKE_REGISTRY), parseDocumentText('토지대장', FAKE_LAND_REGISTER)];
    const mismatches = compareDocuments(docs);
    expect(mismatches.find((m) => m.field === '지번')).toBeUndefined();
  });

  it('문서가 1개뿐이면 대조할 수 없다(불일치 없음)', () => {
    const docs = [parseDocumentText('등기부', FAKE_REGISTRY)];
    expect(compareDocuments(docs)).toHaveLength(0);
  });
});
