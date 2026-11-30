import { describe, it, expect } from 'vitest';
import { formatBasisLine } from '../../src/lib/legal-basis';

describe('근거 줄 형식 (AUDIT D1)', () => {
  it('확인된 값', () => {
    expect(formatBasisLine({ basis: '「감정평가에 관한 규칙」 제13조', effective: '2016-08-31', verified: '확인됨(2026-11-30)' })).toBe(
      '근거 · 「감정평가에 관한 규칙」 제13조 · 시행일 2016-08-31 · 확인 상태: 확인됨(2026-11-30)'
    );
  });
  it('확인되지 않은 값은 공통 문구를 쓴다', () => {
    const line = formatBasisLine({ basis: '테스트 법령', effective: null, verified: null });
    expect(line).toContain('시행일 확인 필요');
    expect(line).toContain('확인 상태: 확인 필요(감수 전)');
  });
});
