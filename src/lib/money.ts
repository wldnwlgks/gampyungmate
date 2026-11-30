import { num } from './format';

// 한글 금액 표기("3억 2천만원", "1,250,000원")를 원 단위 숫자로 바꾼다.
export function moneyOf(s: unknown): number {
  const t = String(s).replace(/\s/g, '').replace(/원.*$/, '');
  if (!/[조억만천백]/.test(t)) {
    const m = /([\d,]+(?:\.\d+)?)/.exec(t);
    return m ? num(m[1]) : NaN;
  }
  const UNIT: Record<string, number> = { 조: 1e12, 억: 1e8, 천만: 1e7, 백만: 1e6, 십만: 1e5, 만: 1e4, 천: 1e3, 백: 100 };
  let tot = 0;
  let hit = false;
  const re = /([\d,]+(?:\.\d+)?)(조|억|천만|백만|십만|만|천|백)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    if (!m[1]) break;
    const n = parseFloat(m[1].replace(/,/g, ''));
    if (m[2]) {
      tot += n * UNIT[m[2]];
      hit = true;
    } else if (hit) {
      tot += n;
    } else {
      tot += n;
    }
  }
  return tot || NaN;
}
