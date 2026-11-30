// 숫자 → 한글 금액 표기 (예: 514800000 → "오억일천사백팔십만")

export function kor(n: number): string {
  n = Math.floor(Math.abs(n));
  if (!n) return '영';
  const d = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const u = ['천', '백', '십', ''];
  const big = ['', '만', '억', '조', '경'];
  let s = '';
  let i = 0;
  while (n > 0) {
    const g = n % 10000;
    if (g) {
      const gs = String(g).padStart(4, '0');
      let t = '';
      for (let j = 0; j < 4; j++) {
        const c = +gs[j];
        if (c) t += d[c] + u[j];
      }
      s = t + big[i] + s;
    }
    n = Math.floor(n / 10000);
    i++;
  }
  return s;
}

export function korWon(n: number): string {
  return isFinite(n) && n > 0 ? `금${kor(n)}원정 (₩${Math.floor(n).toLocaleString('ko-KR')})` : '금액을 입력하세요';
}
