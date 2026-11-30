// AUDIT B4 — 홈택스 전자세금계산서 일괄발급 엑셀 내보내기.
//
// 자리만 만들어 두고 멈춘 상태다: 홈택스 "일괄발급" 업로드 양식의 열 구성(열 순서, 머리글 문구,
// 날짜·금액 형식, 시트 이름 등)은 실제 양식 파일 없이는 추측해서 맞출 수 없다(CLAUDE.md 2절:
// 확신 없는 실무 규칙을 코드로 굳히지 않는다). HYO님이 tests/fixtures/hometax-template.xlsx로
// 최신 양식을 넣어 주면, 그 파일의 열 구성을 그대로 따라 이 함수를 완성한다.
//
// 완성되면 할 일:
// 1. tests/fixtures/hometax-template.xlsx의 헤더 행을 읽어 HometaxBulkRow의 필드 순서를 맞춘다.
// 2. buildHometaxBulkRows()가 관리표(CaseRecord[])에서 발행 대상 행을 그 열 순서의 2차원 배열로 만든다.
// 3. src/pages/tracker/index.astro에 "홈택스 일괄발급 엑셀로 내보내기" 버튼을 추가하고,
//    xlsx 파일로 저장한다(SheetJS 등 라이브러리 필요 여부도 양식을 보고 정한다).
// 4. 실제 홈택스 일괄발급 업로드로 1회 검증한 뒤 완료 기준을 통과시킨다.

import type { CaseRecord } from '../case-store';

export interface HometaxBulkRow {
  // TODO: tests/fixtures/hometax-template.xlsx 열 구성을 보고 채운다(지금은 비워 둠).
}

export class HometaxTemplateMissingError extends Error {
  constructor() {
    super('tests/fixtures/hometax-template.xlsx가 아직 없습니다. 홈택스 일괄발급 양식 파일을 받아야 열 구성을 만들 수 있습니다.');
    this.name = 'HometaxTemplateMissingError';
  }
}

// 지금은 항상 멈춘다 — 양식 파일이 들어오면 구현한다.
export function buildHometaxBulkRows(_cases: CaseRecord[]): HometaxBulkRow[] {
  throw new HometaxTemplateMissingError();
}
