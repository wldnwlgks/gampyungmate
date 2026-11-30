import { describe, it, expect } from 'vitest';
import { substituteTokens, buildTokenMap } from '../../src/lib/template-tokens';
import type { CaseRecord } from '../../src/lib/case-store';

describe('{{필드}} 치환 (AUDIT B7)', () => {
  it('값이 있으면 바꾸고, 없으면 그대로 둔다(지어내지 않는다)', () => {
    const map = { 의뢰인: '국민은행 수원지점', 소재지: '' };
    expect(substituteTokens('{{의뢰인}}님께, {{소재지}} 건입니다.', map)).toBe('국민은행 수원지점님께, {{소재지}} 건입니다.');
  });

  it('건 정보로 토큰 맵을 만든다', () => {
    const rec: CaseRecord = { id: 'c1', d: '2026-11-01', no: '2026-1129', c: '국민은행', o: '수원시 매탄동', jb: '123-4', val: '514800000', ar: '330', st: '접수', iv: false, pd: false };
    const map = buildTokenMap(rec);
    expect(map['평가번호']).toBe('2026-1129');
    expect(map['감정평가액']).toBe('514,800,000');
    expect(map['감정평가액한글']).toContain('금오억일천사백팔십만원정');
    expect(map['면적평']).toBe((330 / (400 / 121)).toFixed(2));
    expect(map['소재지전체']).toBe('수원시 매탄동 123-4');
  });

  it('건이 없으면 빈 맵을 돌려준다(지어내지 않는다)', () => {
    const map = buildTokenMap(null);
    expect(map['의뢰인']).toBe('');
    expect(map['소재지전체']).toBe('');
  });
});
