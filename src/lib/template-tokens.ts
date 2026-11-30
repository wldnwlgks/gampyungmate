import { num, PY } from './format';
import { krDate, todayStr } from './date';
import { kor } from './korean-number';
import { CASE_FIELDS, MONEY_FIELDS } from './case-fields';
import { caseAddress, type CaseRecord } from './case-store';

// 건 정보를 {{필드}} 치환용 맵으로 만든다. /case/의 tokenMap, /phrases/의 문구 치환이 함께 쓴다.
export function buildTokenMap(r: CaseRecord | null): Record<string, string> {
  const rec = (r || {}) as Partial<CaseRecord>;
  const m: Record<string, string> = {};
  CASE_FIELDS.forEach(({ key, token, type }) => {
    let v = (rec as any)[key] || '';
    if (type === 'date' && v) v = krDate(v);
    if (MONEY_FIELDS.includes(key) && v) v = Math.round(num(v)).toLocaleString('ko-KR');
    m[token] = v;
  });
  const val = num((rec as any).val);
  const amt = num((rec as any).amt);
  m['감정평가액한글'] = val > 0 ? `금${kor(val)}원정` : '';
  m['면적평'] = num((rec as any).ar) > 0 ? (num((rec as any).ar) / PY).toFixed(2) : '';
  m['부가세'] = amt > 0 ? Math.floor(amt * 0.1).toLocaleString('ko-KR') : '';
  m['청구합계'] = amt > 0 ? (amt + Math.floor(amt * 0.1)).toLocaleString('ko-KR') : '';
  m['오늘'] = krDate(todayStr());
  m['소재지전체'] = r ? caseAddress(r) : '';
  return m;
}

// 본문의 {{필드}}를 맵에 있는 값으로 바꾼다. 값이 없으면(빈칸) 그대로 둔다 — 지어내지 않는다.
export function substituteTokens(text: string, map: Record<string, string>): string {
  return text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, k) => (k in map && map[k] !== '' ? map[k] : m));
}

export function availableTokens(): string[] {
  return CASE_FIELDS.map((c) => c.token).concat(['감정평가액한글', '면적평', '부가세', '청구합계', '소재지전체', '오늘']);
}
