import { PY, num } from '../format';
import { normDate } from '../date';
import { moneyOf } from '../money';

const ZONES =
  /(제[123]종(?:전용|일반)?주거지역|준주거지역|(?:중심|일반|근린|유통)상업지역|(?:전용|일반|준)공업지역|(?:보전|생산|자연)녹지지역|(?:계획|생산|보전)관리지역|농림지역|자연환경보전지역)/;
const SIDO =
  '(?:서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충청북|충청남|충북|충남|전라북|전라남|전북|전남|경상북|경상남|경북|경남|제주)';

export interface ParsedCase {
  no?: string;
  c?: string;
  cm?: string;
  o?: string;
  jb?: string;
  ar?: string;
  zone?: string;
  p?: string;
  k?: string;
  base?: string;
  due?: string;
  val?: string;
  loan?: string;
}

// 의뢰 메일·공문 등에서 붙여넣은 글을 건 정보 11개 필드로 뽑는다(규칙 기반, AI 없음).
export function parseText(t: string): ParsedCase {
  const o: ParsedCase = {};
  const L = (re: RegExp): string => {
    const m = re.exec(t);
    return m ? m[1].trim() : '';
  };

  o.no = L(/(?:평가번호|사건번호|접수번호|관리번호)\s*[:：]?\s*([0-9A-Za-z가-힣\-]+)/) || undefined;
  o.c = L(/(?:의뢰인|의뢰기관|의뢰처)\s*[:：]?\s*([^\n,/]+)/) || undefined;
  o.cm = L(/((?:01[016789]|0\d{1,2})-?\d{3,4}-?\d{4})/) || undefined;

  let addr = L(/(?:소재지|물건지|주소|대상물건|필지)\s*[:：]?\s*([^\n]+)/);
  if (!addr) {
    const m = new RegExp(
      '(' + SIDO + '[가-힣]*\\s+[가-힣]+[시군구](?:\\s+[가-힣]+[구])?\\s+[가-힣0-9]+(?:[읍면동리가]|로|길)[^\\n]*?(?:산\\s?)?\\d+(?:-\\d+)?)'
    ).exec(t);
    if (m) addr = m[1];
  }
  if (addr) {
    addr = addr.replace(/\s+/g, ' ').trim();
    const j = /((?:산\s?)?\d+(?:-\d+)?)(?:\s*번지)?\s*$/.exec(addr);
    if (j) o.jb = j[1];
    o.o = addr;
  }

  const ar = /([\d,]+(?:\.\d+)?)\s*(?:㎡|m²|m2|제곱미터)/.exec(t);
  if (ar) {
    o.ar = ar[1].replace(/,/g, '');
  } else {
    const py = /([\d,]+(?:\.\d+)?)\s*평(?![가-힣])/.exec(t);
    if (py) o.ar = (num(py[1]) * PY).toFixed(2);
  }

  const z = ZONES.exec(t);
  if (z) o.zone = z[1];

  const purp = /(담보|경매|매매|소송|보상|일반거래|시가참고|공매|재평가)/.exec(t);
  if (purp) o.p = purp[1];

  // 전·답·대지는 한 글자(또는 짧은) 지목이라 "대전", "전라남도", "현대지점"처럼 지명·상호
  // 안에 우연히 들어간 글자와 헷갈리기 쉽다 — 앞뒤가 한글이 아닐 때만(단어 경계)로 본다.
  const kind = /(아파트|다세대|연립|오피스텔|단독주택|다가구|근린생활시설|상가|공장|창고|토지\s*및\s*건물|토지·건물|임야|농지|(?<![가-힣])전(?![가-힣])|(?<![가-힣])답(?![가-힣])|(?<![가-힣])대지(?![가-힣]))/.exec(t);
  if (kind) o.k = kind[1];

  o.base = normDate(L(/기준시점\s*[:：]?\s*([^\n]+)/)) || undefined;
  o.due = normDate(L(/(?:납기|기한|회신\s*요청일|제출\s*기한)\s*[:：]?\s*([^\n]+)/)) || undefined;

  const v = L(/(?:감정평가액|평가액|감정가|추정가)\s*[:：]?\s*([^\n]+)/);
  if (v) {
    const n = moneyOf(v);
    if (isFinite(n)) o.val = Math.round(n).toLocaleString('ko-KR');
  }

  const ln = L(/(?:대출|여신)(?:\s*금액|\s*예정액)?\s*[:：]?\s*([^\n]+)/);
  if (ln) {
    const n = moneyOf(ln);
    if (isFinite(n)) o.loan = Math.round(n).toLocaleString('ko-KR');
  }

  if (!o.base) {
    const d = normDate(t);
    if (d) o.base = d;
  }

  (Object.keys(o) as (keyof ParsedCase)[]).forEach((k) => {
    if (!o[k]) delete o[k];
  });
  return o;
}
