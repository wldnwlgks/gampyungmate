import { describe, it, expect } from 'vitest';
import { parseText } from '../../src/lib/parse/case-text';

const SAMPLE = `[감정평가 의뢰]
의뢰인: 국민은행 수원지점
담당 010-1234-5678
평가번호 2026-1129
소재지: 경기도 수원시 영통구 매탄동 123-4
면적 330㎡ 제2종일반주거지역
담보 목적, 기준시점 2026. 11. 20.
대출 3억 2천만원 예정
토지 및 건물`;

describe('붙여넣기 추출 (PRD 부록 A)', () => {
  it('예시 문자에서 11개 필드를 채운다', () => {
    const o = parseText(SAMPLE);
    expect(Object.keys(o)).toHaveLength(11);
    expect(o.no).toBe('2026-1129');
    expect(o.ar).toBe('330');
    expect(o.base).toBe('2026-11-20');
    expect(o.loan).toBe('320,000,000');
    expect(o.c).toBe('국민은행 수원지점');
    expect(o.zone).toBe('제2종일반주거지역');
    expect(o.p).toBe('담보');
    expect(o.k).toBe('토지 및 건물');
    expect(o.jb).toBe('123-4');
  });
});
