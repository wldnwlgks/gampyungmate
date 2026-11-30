// 등기사항전부증명서(등기부등본) 글자만으로 "주의 권리"를 찾는다. AI를 쓰지 않는다(AI_IDEAS.md ★3).
// pdf.js로 뽑은 글자 레이어든, 복사해서 붙여넣은 텍스트든 같은 함수로 처리한다.
// PDF마다 표 줄바꿈이 다르게 뽑혀 순위번호 구조를 못 찾을 수 있다 — 그런 경우 항목별로 추측하지 않고
// needsCheck를 표시하며, 선순위 합계·최초 설정일처럼 탁상감정 계산에 들어가는 숫자는 구조를 확실히
// 찾았을 때만 채운다(CLAUDE.md 2절 5번: 숫자를 지어내지 않는다).

import { normDate } from '../date';
import { num } from '../format';

export type RegistrySectionName = '갑구' | '을구';
export type RegistryRisk = 'danger' | 'warn' | 'info';

export interface RegistryItem {
  rank: string | null; // 순위번호(부기등기면 "3-1"처럼)
  section: RegistrySectionName;
  type: string; // 사람이 읽는 등기목적 이름(가압류, 근저당권 등)
  raw: string; // 원문 일부(대조용)
  date: string | null;
  amount: number | null;
  holder: string | null;
  cancelled: boolean; // "말소" 관련 표시가 있으면 true(추정)
  needsCheck: boolean; // 날짜 또는 금액을 못 찾음, 또는 구조를 확신할 수 없음
  risk: RegistryRisk;
}

export interface RegistryAnalysis {
  items: RegistryItem[];
  structured: boolean; // 순위번호 구조를 찾아 항목을 나눴는지
  activeMortgages: { rank: string | null; date: string; amount: number; holder: string | null }[];
  firstMortgageDate: string | null; // 살아 있는 근저당권 중 가장 이른 설정일(구조를 확신할 때만)
  priorLienTotal: number; // 살아 있는 근저당권 채권최고액 합계(구조를 확신할 때만)
  auctionBaseCandidates: { type: string; date: string; rank: string | null }[]; // 말소기준권리 후보(이른 순), 확정 아님
  warnings: string[];
}

interface KeywordDef {
  type: string;
  pattern: RegExp;
  risk: RegistryRisk;
}

// 등기목적 키워드. 순서가 중요하다 — "가압류"를 "압류"보다 먼저 검사해야 겹치지 않는다.
const KEYWORDS: KeywordDef[] = [
  { type: '가압류', pattern: /가압류/, risk: 'danger' },
  { type: '가처분', pattern: /가처분/, risk: 'danger' },
  { type: '가등기', pattern: /가등기/, risk: 'danger' },
  { type: '경매개시결정', pattern: /경매개시결정/, risk: 'danger' },
  { type: '예고등기', pattern: /예고등기/, risk: 'danger' },
  { type: '압류', pattern: /압류/, risk: 'danger' },
  { type: '신탁', pattern: /신탁/, risk: 'warn' },
  { type: '지상권', pattern: /지상권/, risk: 'warn' },
  { type: '지역권', pattern: /지역권/, risk: 'warn' },
  { type: '전세권', pattern: /전세권/, risk: 'warn' },
  { type: '환매특약', pattern: /환매특약/, risk: 'warn' },
  { type: '공유자', pattern: /공유자/, risk: 'warn' },
  { type: '근저당권', pattern: /근저당권/, risk: 'info' },
  { type: '소유권이전', pattern: /소유권\s*이전/, risk: 'info' },
  { type: '소유권보존', pattern: /소유권\s*보존/, risk: 'info' },
];

function classify(text: string): { type: string; risk: RegistryRisk } | null {
  for (const k of KEYWORDS) {
    if (k.pattern.test(text)) return { type: k.type, risk: k.risk };
  }
  return null;
}

function extractAmount(block: string): number | null {
  const m = /(?:채권최고액|청구금액|전세금|보증금)\s*금?\s*([\d,]+)\s*원/.exec(block);
  if (!m) return null;
  const n = num(m[1]);
  return isFinite(n) ? n : null;
}

function extractHolder(block: string): string | null {
  const m = /(?:근저당권자|채권자|저당권자|수탁자|신청인|소유자)\s*[:：]?\s*([가-힣A-Za-z0-9()㈜·]{2,30})/.exec(block);
  return m ? m[1] : null;
}

function extractDate(block: string): string | null {
  const d = normDate(block);
  return d || null;
}

function findSection(text: string, name: RegistrySectionName): string | null {
  const markers = name === '갑구' ? ['갑\\s*구', '갑구'] : ['을\\s*구', '을구'];
  const other = name === '갑구' ? ['을\\s*구', '을구'] : null;
  const startRe = new RegExp('(?:【|\\[|\\()?\\s*(?:' + markers.join('|') + ')\\s*(?:】|\\]|\\))?');
  const startM = startRe.exec(text);
  if (!startM) return null;
  const start = startM.index + startM[0].length;
  let end = text.length;
  if (other) {
    const otherRe = new RegExp('(?:【|\\[|\\()?\\s*(?:' + other.join('|') + ')\\s*(?:】|\\]|\\))?');
    const otherM = otherRe.exec(text.slice(start));
    if (otherM) end = start + otherM.index;
  }
  const footerM = /(열람일시|관할등기소|이\s*하\s*여백|주요\s*등기사항\s*요약)/.exec(text.slice(start, end));
  if (footerM) end = start + footerM.index;
  return text.slice(start, end);
}

// 순위번호로 시작하는 줄을 항목 경계로 본다. 못 찾으면 null(구조 없음).
function splitEntries(sectionText: string): { rank: string; body: string }[] | null {
  const lineStart = /(?:^|\n)[ \t]*(\d{1,3}(?:-\d{1,3})?)[ \t]+(?=\S)/g;
  const marks: { rank: string; index: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = lineStart.exec(sectionText))) {
    marks.push({ rank: m[1], index: m.index + m[0].length });
  }
  if (marks.length < 1) return null;
  const entries: { rank: string; body: string }[] = [];
  for (let i = 0; i < marks.length; i++) {
    const end = i + 1 < marks.length ? marks[i + 1].index : sectionText.length;
    entries.push({ rank: marks[i].rank, body: sectionText.slice(marks[i].index, end) });
  }
  return entries;
}

function cancelledRanks(fullText: string): Set<string> {
  const refs = new Set<string>();
  const re = /(\d{1,3}(?:-\d{1,3})?)\s*번\s*[^\n]{0,20}?(말소)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(fullText))) refs.add(m[1]);
  return refs;
}

export function parseRegistryRisks(text: string): RegistryAnalysis {
  const warnings: string[] = [];
  const items: RegistryItem[] = [];
  let structured = true;

  const gapgu = findSection(text, '갑구');
  const eulgu = findSection(text, '을구');
  if (!gapgu && !eulgu) {
    warnings.push('갑구·을구 표시를 찾지 못했습니다. 등기사항전부증명서가 맞는지, 글자가 제대로 뽑혔는지 확인하세요.');
  }
  const cancelRefs = cancelledRanks(text);

  (
    [
      ['갑구', gapgu] as const,
      ['을구', eulgu] as const,
    ] as [RegistrySectionName, string | null][]
  ).forEach(([section, body]) => {
    if (!body) return;
    const entries = splitEntries(body);
    if (!entries) {
      structured = false;
      return;
    }
    for (const e of entries) {
      const cls = classify(e.body);
      if (!cls) continue;
      const date = extractDate(e.body);
      const amount = extractAmount(e.body);
      const holder = extractHolder(e.body);
      const cancelled = cancelRefs.has(e.rank) || /말소/.test(e.body.slice(0, 15));
      items.push({
        rank: e.rank,
        section,
        type: cls.type,
        raw: e.body.replace(/\s+/g, ' ').trim().slice(0, 160),
        date,
        amount,
        holder,
        cancelled,
        needsCheck: !date || (cls.type !== '소유권이전' && cls.type !== '소유권보존' && cls.type !== '공유자' && amount == null && cls.risk !== 'warn'),
        risk: cls.risk,
      });
    }
  });

  if (!structured) {
    warnings.push('표의 줄 구조를 확실히 찾지 못해 순위번호별로 나누지 못했습니다. 아래 목록은 참고용이며, 선순위 합계·최초 설정일은 자동으로 채우지 않았습니다. 원문을 직접 대조하세요.');
  }

  const mortgages = items.filter((i) => i.type === '근저당권' && i.section === '을구');
  const activeMortgages = structured
    ? mortgages
        .filter((i) => !i.cancelled && i.date && i.amount != null)
        .map((i) => ({ rank: i.rank, date: i.date as string, amount: i.amount as number, holder: i.holder }))
    : [];

  const firstMortgageDate = activeMortgages.length
    ? activeMortgages.reduce((min, m) => (m.date < min ? m.date : min), activeMortgages[0].date)
    : null;
  const priorLienTotal = activeMortgages.reduce((s, m) => s + m.amount, 0);

  if (structured && mortgages.some((i) => i.needsCheck)) {
    warnings.push('근저당권 항목 중 금액 또는 날짜를 찾지 못한 것이 있어 선순위 합계에서 빠졌을 수 있습니다. 표로 직접 확인하세요.');
  }

  const auctionBaseCandidates = structured
    ? items
        .filter((i) => !i.cancelled && i.date && ['근저당권', '가압류', '압류', '경매개시결정', '전세권'].includes(i.type))
        .map((i) => ({ type: i.type, date: i.date as string, rank: i.rank }))
        .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    : [];

  return { items, structured, activeMortgages, firstMortgageDate, priorLienTotal, auctionBaseCandidates, warnings };
}
