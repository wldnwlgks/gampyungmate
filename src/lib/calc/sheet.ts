export type SheetRoundMode = 'none' | 'k' | 'm';

export function sheetAmount(surveyedArea: number, unitPrice: number, roundMode: SheetRoundMode): number {
  let v = surveyedArea * unitPrice;
  if (roundMode === 'k') v = Math.floor(v / 1000) * 1000;
  else if (roundMode === 'm') v = Math.floor(v / 10000) * 10000;
  return v;
}

export interface SheetRow {
  kind: '토지' | '건물' | '제시외건물' | '기타';
  location: string;
  lot: string;
  surveyedArea: number;
  unitPrice: number;
}

export interface SheetTotals {
  land: number;
  building: number;
  etc: number;
  total: number;
  amounts: number[]; // 행별 금액(roundMode 적용)
}

export function calcSheetTotals(rows: SheetRow[], roundMode: SheetRoundMode): SheetTotals {
  const totals = { land: 0, building: 0, etc: 0 };
  const amounts = rows.map((r) => {
    const a = sheetAmount(r.surveyedArea, r.unitPrice, roundMode);
    if (isFinite(a)) {
      if (r.kind === '토지') totals.land += a;
      else if (r.kind === '기타') totals.etc += a;
      else totals.building += a; // 건물, 제시외건물
    }
    return a;
  });
  const total = totals.land + totals.building + totals.etc;
  return { ...totals, total, amounts };
}
