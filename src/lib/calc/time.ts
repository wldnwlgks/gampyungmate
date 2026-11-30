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

export type UnpublishedPolicy = 'none' | 'extend' | 'avg3' | 'zero';

export interface UnpublishedResult {
  rates: Record<string, number>; // 빈칸을 정책대로 채운 최종 변동률
  estimated: Set<string>; // 정책으로 채워 넣은(실제 입력이 아닌) 월
}

// 미공표 월(빈칸) 처리 — AUDIT A3. '그대로'를 고르면 손대지 않는다(기존 동작과 같음).
export function applyUnpublishedPolicy(rows: MonthRow[], rawRates: Record<string, number>, policy: UnpublishedPolicy): UnpublishedResult {
  const rates: Record<string, number> = { ...rawRates };
  const estimated = new Set<string>();
  if (policy === 'none') return { rates, estimated };
  rows.forEach((r, i) => {
    if (isFinite(rates[r.key])) return;
    if (policy === 'zero') {
      rates[r.key] = 0;
      estimated.add(r.key);
    } else if (policy === 'extend') {
      for (let j = i - 1; j >= 0; j--) {
        if (isFinite(rates[rows[j].key])) {
          rates[r.key] = rates[rows[j].key];
          estimated.add(r.key);
          break;
        }
      }
    } else if (policy === 'avg3') {
      const prev = rows
        .slice(Math.max(0, i - 3), i)
        .map((p) => rates[p.key])
        .filter((v) => isFinite(v));
      if (prev.length) {
        rates[r.key] = prev.reduce((s, v) => s + v, 0) / prev.length;
        estimated.add(r.key);
      }
    }
  });
  return { rates, estimated };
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
