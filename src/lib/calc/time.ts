import { parseD } from '../date';

export interface MonthRow {
  key: string; // YYYY-MM
  days: number; // 기간에 걸친 일수
  dim: number; // 그 달의 총 일수
}

// 시작일~기준시점을 월별 행으로 나눈다 (일할 적용을 위한 걸친 일수 포함).
export function buildMonthRows(startStr: string, endStr: string): MonthRow[] {
  const s = parseD(startStr);
  const e = parseD(endStr);
  if (!isFinite(s) || !isFinite(e) || e < s) return [];
  const sd = new Date(s);
  const ed = new Date(e);
  const rows: MonthRow[] = [];
  let y = sd.getUTCFullYear();
  let m = sd.getUTCMonth();
  let guard = 0;
  while ((y < ed.getUTCFullYear() || (y === ed.getUTCFullYear() && m <= ed.getUTCMonth())) && guard++ < 600) {
    const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const ms = Date.UTC(y, m, 1);
    const me = Date.UTC(y, m, dim);
    const days = Math.round((Math.min(me, e) - Math.max(ms, s)) / 864e5) + 1;
    const key = y + '-' + String(m + 1).padStart(2, '0');
    rows.push({ key, days, dim });
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }
  return rows;
}

export interface TimeFactorResult {
  ok: boolean; // 모든 월의 변동률이 입력되었는지
  factor: number; // 반올림한 시점수정치
  rawFactor: number;
  cumPct: number; // 누적 변동률(%)
  totalDays: number;
  monthFactors: Record<string, number>; // 월별 계수(1+r×days/dim)
}

// 월별 지가변동률(%)을 걸친 일수만큼 일할해 누적 곱한다.
export function calcTimeFactor(rows: MonthRow[], rates: Record<string, number>, decimals: number): TimeFactorResult {
  let f = 1;
  let total = 0;
  let ok = rows.length > 0;
  const monthFactors: Record<string, number> = {};
  rows.forEach((r) => {
    const v = rates[r.key];
    total += r.days;
    if (!isFinite(v)) {
      ok = false;
      return;
    }
    const mf = 1 + (v / 100) * (r.days / r.dim);
    f *= mf;
    monthFactors[r.key] = mf;
  });
  const p = Math.pow(10, decimals);
  const factor = ok ? Math.round(f * p) / p : NaN;
  return { ok, factor, rawFactor: f, cumPct: (f - 1) * 100, totalDays: total, monthFactors };
}
