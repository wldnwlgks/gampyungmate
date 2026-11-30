import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildHometaxBulkRows, HometaxTemplateMissingError } from '../../src/lib/export/hometax-bulk';

const TEMPLATE_PATH = join(__dirname, '..', 'fixtures', 'hometax-template.xlsx');

// AUDIT B4: 홈택스 일괄발급 엑셀 양식의 열 구성은 추측하지 않는다(KICKOFF 지시문 3).
// tests/fixtures/hometax-template.xlsx가 들어오면 이 틀을 채워 실제 테스트로 바꾼다.
describe.skipIf(!existsSync(TEMPLATE_PATH))('홈택스 일괄발급 엑셀 내보내기 (AUDIT B4) — 양식 파일 대기 중', () => {
  it('tests/fixtures/hometax-template.xlsx의 열 구성대로 행을 만든다 (TODO: 양식 도착 후 작성)', () => {
    // TODO: 양식 파일의 헤더를 읽어 기대하는 열 순서로 바꾼다.
    expect(true).toBe(true);
  });
});

describe('홈택스 일괄발급 엑셀 내보내기 (AUDIT B4) — 양식 파일이 없을 때', () => {
  it('양식 파일이 없으면 숫자를 지어내지 않고 멈춘다', () => {
    expect(existsSync(TEMPLATE_PATH)).toBe(false);
    expect(() => buildHometaxBulkRows([])).toThrow(HometaxTemplateMissingError);
  });
});
