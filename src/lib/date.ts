// 날짜 문자열(YYYY-MM-DD)만 다룬다. 시간대 계산 없이 UTC 정오 기준 일수 계산.

export function todayStr(): string {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function parseD(s: string | undefined): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN;
}

export function ymd(t: number): string {
  const d = new Date(t);
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}

export function dayDiff(a: string, b: string): number {
  return Math.round((parseD(b) - parseD(a)) / 864e5);
}

export function krDate(s: string | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  return m ? `${+m[1]}. ${+m[2]}. ${+m[3]}.` : '○○○○. ○○. ○○.';
}

// "2026. 11. 20" / "2026-11-20" / "2026/11/20" 등을 YYYY-MM-DD로 통일
export function normDate(s: string | undefined): string {
  const m = /(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/.exec(s || '');
  return m ? `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}` : '';
}
