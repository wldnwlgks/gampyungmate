import { parseClipboardTable, findColumn } from './clipboard-table';
import { num } from '../format';

export type SheetKind = '토지' | '건물' | '제시외건물' | '기타';

export interface SheetPasteRow {
  kind: SheetKind;
  location: string;
  lot: string;
  landUseBook: string;
  landUseSurvey: string;
  zoneStructure: string;
  areaBook: number;
  areaSurvey: number;
  unitPrice: number;
  note: string;
}

export interface SheetPasteResult {
  rows: SheetPasteRow[];
  mode: 'table' | 'lot-only' | 'empty';
  matchedColumns: string[]; // 미리보기에 "이 열로 인식했습니다"라고 보여줄 라벨
  totalArea: number; // 면적 사정 합계(필지 수 표시용)
  parcelCount: number;
}

function toKind(s: string | undefined): SheetKind {
  const t = (s || '').trim();
  if (t === '건물' || t === '제시외건물' || t === '기타') return t;
  return '토지';
}

// 엑셀·한글·웹 표를 붙여넣은 내용을 명세표 행으로 바꾼다. 헤더를 못 찾으면 지번 목록으로 본다.
export function parseSheetPaste(text: string, html?: string | null): SheetPasteResult {
  const table = parseClipboardTable(text, html);
  if (!table.length) return { rows: [], mode: 'empty', matchedColumns: [], totalArea: 0, parcelCount: 0 };

  const singleColumn = table.every((r) => r.filter((c) => c.trim()).length <= 1);
  if (singleColumn) {
    const rows: SheetPasteRow[] = table
      .map((r) => r[0] || '')
      .filter((lot) => lot.trim())
      .filter((lot) => !/^(지번|lot)$/i.test(lot.trim())) // 헤더 한 줄이 섞여 있으면 건너뜀
      .map((lot) => ({ kind: '토지' as SheetKind, location: '', lot: lot.trim(), landUseBook: '', landUseSurvey: '', zoneStructure: '', areaBook: NaN, areaSurvey: NaN, unitPrice: NaN, note: '' }));
    return { rows, mode: 'lot-only', matchedColumns: ['지번'], totalArea: 0, parcelCount: rows.length };
  }

  const header = table[0];
  const kindCol = findColumn(header, ['구분']);
  const locationCol = findColumn(header, ['소재지', '주소']);
  const lotCol = findColumn(header, ['지번']);
  const landUseBookCol = findColumn(header, ['지목·용도(공부)', '지목(공부)', '용도(공부)']);
  const landUseSurveyCol = findColumn(header, ['지목·용도(사정)', '지목(사정)', '용도(사정)']);
  const landUseAnyCol = findColumn(header, ['지목']);
  const zoneCol = findColumn(header, ['용도지역', '구조']);
  const areaBookCol = findColumn(header, ['면적 공부', '공부면적', '면적(공부)']);
  const areaSurveyCol = findColumn(header, ['면적 사정', '사정면적', '면적(사정)']);
  const areaAnyCol = findColumn(header, ['면적']);
  const unitPriceCol = findColumn(header, ['단가']);
  const noteCol = findColumn(header, ['비고']);

  const hasHeader = [kindCol, locationCol, lotCol, landUseBookCol, landUseSurveyCol, landUseAnyCol, zoneCol, areaBookCol, areaSurveyCol, areaAnyCol, unitPriceCol, noteCol].some((c) => c >= 0);
  if (!hasHeader) return { rows: [], mode: 'empty', matchedColumns: [], totalArea: 0, parcelCount: 0 };

  const dataRows = table.slice(1);
  const get = (r: string[], i: number) => (i >= 0 && i < r.length ? r[i] : '');

  const rows: SheetPasteRow[] = dataRows
    .filter((r) => r.some((c) => c.trim()))
    .map((r) => {
      const areaBook = num(get(r, areaBookCol >= 0 ? areaBookCol : areaAnyCol));
      const areaSurvey = num(get(r, areaSurveyCol >= 0 ? areaSurveyCol : areaAnyCol));
      return {
        kind: toKind(get(r, kindCol)),
        location: get(r, locationCol),
        lot: get(r, lotCol),
        landUseBook: get(r, landUseBookCol >= 0 ? landUseBookCol : landUseAnyCol),
        landUseSurvey: get(r, landUseSurveyCol >= 0 ? landUseSurveyCol : landUseAnyCol),
        zoneStructure: get(r, zoneCol),
        areaBook,
        areaSurvey,
        unitPrice: num(get(r, unitPriceCol)),
        note: get(r, noteCol),
      };
    });

  const matchedColumns = [
    kindCol >= 0 && '구분',
    locationCol >= 0 && '소재지',
    lotCol >= 0 && '지번',
    (landUseBookCol >= 0 || landUseAnyCol >= 0) && '지목·용도(공부)',
    (landUseSurveyCol >= 0 || landUseAnyCol >= 0) && '지목·용도(사정)',
    zoneCol >= 0 && '용도지역·구조',
    (areaBookCol >= 0 || areaAnyCol >= 0) && '면적 공부',
    (areaSurveyCol >= 0 || areaAnyCol >= 0) && '면적 사정',
    unitPriceCol >= 0 && '단가',
    noteCol >= 0 && '비고',
  ].filter((x): x is string => typeof x === 'string');

  const totalArea = rows.reduce((s, r) => s + (isFinite(r.areaSurvey) ? r.areaSurvey : 0), 0);
  return { rows, mode: 'table', matchedColumns, totalArea, parcelCount: rows.length };
}
