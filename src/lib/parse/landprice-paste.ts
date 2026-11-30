import { parseClipboardTable } from './clipboard-table';
import { num } from '../format';

export interface LandPriceRateRow {
  monthKey: string; // YYYY-MM
  rate: number; // %
}

export interface LandPricePasteResult {
  rows: LandPriceRateRow[];
  regionText: string; // 표에서 찾은 시·군·구/용도지역 설명(있으면) — 사용자가 맞는 지역인지 확인하도록
}

// "2026.01" "2026-01" "2026년 1월" "2026/01" 등을 YYYY-MM으로 통일
function normMonthKey(s: string): string | null {
  const m = /(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*월?/.exec(s);
  if (!m) return null;
  const mm = +m[2];
  if (mm < 1 || mm > 12) return null;
  return `${m[1]}-${String(mm).padStart(2, '0')}`;
}

// 한 행에 [월, 변동률]이 같이 있는 형태(월별로 줄을 바꿔 붙여넣는 경우)
function parseRowPerMonth(table: string[][]): { rows: LandPriceRateRow[]; regionText: string } {
  const rows: LandPriceRateRow[] = [];
  let regionText = '';
  table.forEach((r) => {
    const cells = r.map((c) => c.trim()).filter((c) => c);
    if (cells.length < 2) return;
    let monthKey: string | null = null;
    let rate: number | null = null;
    for (const cell of cells) {
      const mk = normMonthKey(cell);
      if (mk && !monthKey) {
        monthKey = mk;
        continue;
      }
      const n = num(cell.replace(/%/g, ''));
      if (isFinite(n) && rate == null && cell !== monthKey) rate = n;
    }
    if (monthKey && rate != null) rows.push({ monthKey, rate });
    else if (!monthKey && !regionText && cells.some((c) => /[가-힣]/.test(c)) && !cells.some((c) => isFinite(num(c)))) regionText = cells.join(' ');
  });
  return { rows, regionText };
}

// 월이 가로로 나열된 헤더 행 + 그 아래 변동률 행(R-ONE 조회 화면의 가로 표 형태)
function parseMonthsAsHeader(table: string[][]): { rows: LandPriceRateRow[]; regionText: string } {
  const headerIdx = table.findIndex((r) => r.filter((c) => normMonthKey(c.trim())).length >= 2);
  if (headerIdx < 0) return { rows: [], regionText: '' };
  const header = table[headerIdx];
  const monthCols: { col: number; monthKey: string }[] = [];
  header.forEach((c, i) => {
    const mk = normMonthKey(c.trim());
    if (mk) monthCols.push({ col: i, monthKey: mk });
  });
  const dataRow = table.slice(headerIdx + 1).find((r) => monthCols.some(({ col }) => isFinite(num((r[col] || '').replace(/%/g, '')))));
  if (!dataRow) return { rows: [], regionText: '' };
  const rows: LandPriceRateRow[] = monthCols
    .map(({ col, monthKey }) => ({ monthKey, rate: num((dataRow[col] || '').replace(/%/g, '')) }))
    .filter((r) => isFinite(r.rate));
  const regionText = header.slice(0, monthCols[0]?.col ?? 0).concat(dataRow.slice(0, monthCols[0]?.col ?? 0)).map((s) => s.trim()).filter(Boolean).join(' ');
  return { rows, regionText };
}

// 한국부동산원 R-ONE에서 복사한 월별 지가변동률 표를 읽는다. 세로형(월별 한 줄)과
// 가로형(월이 열 헤더) 두 형태를 모두 시도한다. (AUDIT B3)
export function parseLandPricePaste(text: string, html?: string | null): LandPricePasteResult {
  const table = parseClipboardTable(text, html);
  if (!table.length) return { rows: [], regionText: '' };

  const horizontal = parseMonthsAsHeader(table);
  if (horizontal.rows.length >= 2) return sortResult(horizontal);

  const vertical = parseRowPerMonth(table);
  return sortResult(vertical);
}

function sortResult(r: { rows: LandPriceRateRow[]; regionText: string }): LandPricePasteResult {
  const rows = [...r.rows].sort((a, b) => (a.monthKey < b.monthKey ? -1 : a.monthKey > b.monthKey ? 1 : 0));
  return { rows, regionText: r.regionText };
}
