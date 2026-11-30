// 건 정보 필드 정의 — 모든 화면이 공유하는 기준(CLAUDE.md 2절: case). [키, 라벨, {{필드}}용 토큰, 입력형식]
export type FieldType = 'text' | 'date' | 'area';

export interface CaseFieldDef {
  key: string;
  label: string;
  token: string;
  type: FieldType;
}

export const CASE_FIELDS: CaseFieldDef[] = [
  { key: 'no', label: '평가번호', token: '평가번호', type: 'text' },
  { key: 'c', label: '의뢰인', token: '의뢰인', type: 'text' },
  { key: 'cm', label: '의뢰인 담당·연락처', token: '의뢰인연락처', type: 'text' },
  { key: 'p', label: '평가 목적', token: '평가목적', type: 'text' },
  { key: 'k', label: '물건 종류', token: '물건종류', type: 'text' },
  { key: 'o', label: '소재지', token: '소재지', type: 'text' },
  { key: 'jb', label: '지번', token: '지번', type: 'text' },
  { key: 'ar', label: '면적(㎡)', token: '면적', type: 'text' },
  { key: 'zone', label: '용도지역', token: '용도지역', type: 'text' },
  { key: 'base', label: '기준시점', token: '기준시점', type: 'date' },
  { key: 's1', label: '조사 시작', token: '조사시작일', type: 'date' },
  { key: 's2', label: '조사 종료', token: '조사종료일', type: 'date' },
  { key: 'wd', label: '작성일', token: '작성일', type: 'date' },
  { key: 'val', label: '감정평가액(원)', token: '감정평가액', type: 'text' },
  { key: 'w', label: '담당 평가사', token: '담당평가사', type: 'text' },
  { key: 'due', label: '납기', token: '납기', type: 'date' },
  { key: 'amt', label: '수수료 공급가액(원)', token: '수수료', type: 'text' },
  { key: 'loan', label: '대출 예정액(원)', token: '대출예정액', type: 'text' },
  { key: 'memo', label: '메모', token: '메모', type: 'area' },
];

export const MONEY_FIELDS = ['val', 'amt', 'loan'];
