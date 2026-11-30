// 임대차 현황(임차인·보증금·전입일·확정일자) 표를 붙여넣기로 받는다(AI 없음, AI_IDEAS.md ★2).
// 엑셀·한글·웹 표 복사 형식을 그대로 받아 clipboard-table과 같은 방식으로 처리한다.

import { parseClipboardTable, findColumn } from './clipboard-table';
import { num } from '../format';
import { normDate } from '../date';

export interface LeaseTenantRow {
  tenant: string; // 임차인·호실
  deposit: number; // 보증금(원), 못 찾으면 NaN
  rent: number; // 월세(원), 없으면 0
  moveInDate: string; // 전입일(YYYY-MM-DD), 못 찾으면 ''
  confirmedDate: string; // 확정일자(YYYY-MM-DD), 못 찾으면 ''
}

export interface LeaseParseResult {
  rows: LeaseTenantRow[];
  mode: 'table' | 'empty';
  matchedColumns: string[];
}

export function parseLeaseTable(text: string, html?: string | null): LeaseParseResult {
  const table = parseClipboardTable(text, html);
  if (!table.length) return { rows: [], mode: 'empty', matchedColumns: [] };

  const header = table[0];
  const tenantCol = findColumn(header, ['임차인', '성명', '호실', '상호']);
  const depositCol = findColumn(header, ['보증금']);
  const rentCol = findColumn(header, ['월세', '차임']);
  const moveInCol = findColumn(header, ['전입일', '전입신고일', '전입']);
  const confirmedCol = findColumn(header, ['확정일자', '확정']);

  const hasHeader = [tenantCol, depositCol, rentCol, moveInCol, confirmedCol].some((c) => c >= 0);
  if (!hasHeader) return { rows: [], mode: 'empty', matchedColumns: [] };

  const get = (r: string[], i: number) => (i >= 0 && i < r.length ? r[i] : '');
  const rows: LeaseTenantRow[] = table
    .slice(1)
    .filter((r) => r.some((c) => c.trim()))
    .map((r) => ({
      tenant: get(r, tenantCol),
      deposit: num(get(r, depositCol)),
      rent: rentCol >= 0 ? num(get(r, rentCol)) || 0 : 0,
      moveInDate: normDate(get(r, moveInCol)),
      confirmedDate: normDate(get(r, confirmedCol)),
    }));

  const matchedColumns = [
    tenantCol >= 0 && '임차인·호실',
    depositCol >= 0 && '보증금',
    rentCol >= 0 && '월세',
    moveInCol >= 0 && '전입일',
    confirmedCol >= 0 && '확정일자',
  ].filter((x): x is string => typeof x === 'string');

  return { rows, mode: 'table', matchedColumns };
}
