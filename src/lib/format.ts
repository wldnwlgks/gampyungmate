// 공통 숫자·문자 포맷 — 프로토타입(prototype/index.html)의 동일 이름 함수와 같은 동작을 보장한다.

export const PY = 400 / 121; // 1평 = 400/121㎡

export function num(v: unknown): number {
  const n = parseFloat(String(v ?? '').replace(/[,\s]/g, ''));
  return isFinite(n) ? n : NaN;
}

export function fmt(n: number, d = 2): string {
  return isFinite(n) ? n.toLocaleString('ko-KR', { maximumFractionDigits: d }) : '–';
}

export function won(n: number): string {
  return isFinite(n) ? Math.round(n).toLocaleString('ko-KR') + '원' : '–';
}

export function plain(n: number, d: number): string {
  if (!isFinite(n)) return '';
  let s = n.toFixed(d);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return Number(s).toLocaleString('ko-KR', { maximumFractionDigits: d });
}

// 유효숫자 d자리 반올림 (예: sig(1562451, 3) → 1560000)
export function sig(n: number, d: number): number {
  if (!n) return 0;
  const e = Math.floor(Math.log10(Math.abs(n))) - d + 1;
  const p = Math.pow(10, e);
  return Math.round(n / p) * p;
}

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as Record<string, string>)[c]);
}

export function csvOf(rows: unknown[][]): string {
  return (
    '﻿' +
    rows
      .map((r) =>
        r
          .map((c) => {
            const s = String(c ?? '');
            return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
          })
          .join(',')
      )
      .join('\r\n')
  );
}
