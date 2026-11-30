import { store } from '../store/local';
import { todayStr, parseD, ymd } from './date';
import type { Stage, RegStatus } from './calc/tracker';

// 관리표 한 줄 = 건 하나. 접수부터 입금까지, 건 정보(평가번호·소재지 등)까지 같은 행에 둔다.
export interface CaseRecord {
  id: string;
  d: string; // 접수일
  no?: string; // 평가번호
  c?: string; // 의뢰인
  cm?: string;
  o?: string; // 소재지
  jb?: string;
  p?: string; // 평가 목적
  k?: string;
  ar?: string;
  zone?: string;
  base?: string;
  s1?: string;
  s2?: string;
  wd?: string;
  val?: string;
  w?: string; // 담당 평가사
  due?: string;
  amt?: string;
  loan?: string;
  memo?: string;
  st: Stage;
  iv: boolean;
  pd: boolean;
  iss?: string;
  reg?: RegStatus;
}

function seedExamples(): CaseRecord[] {
  const t = todayStr();
  const p = (n: number) => ymd(parseD(t) + n * 864e5);
  return [
    { id: '', d: p(-6), c: '(예시) ○○은행 ○○지점', o: '○○동 123-4 토지·건물', p: '담보', w: '김평가', st: '현장조사', due: p(3), amt: '680000', iv: false, pd: false },
    { id: '', d: p(-20), c: '(예시) 개인 의뢰인', o: '○○아파트 101동 1203호', p: '매매 참고', w: '이평가', st: '발송', due: p(-5), amt: '420000', iv: false, pd: false },
  ];
}

function genId(): string {
  return 'c' + Math.random().toString(36).slice(2, 9);
}

export function getTracker(): CaseRecord[] {
  let trk = store.get<CaseRecord[]>('trk');
  if (!Array.isArray(trk)) trk = seedExamples();
  let changed = false;
  trk.forEach((r) => {
    if (!r.id) {
      r.id = genId();
      changed = true;
    }
  });
  if (changed) saveTracker(trk);
  return trk;
}

export function saveTracker(rows: CaseRecord[]): void {
  store.set('trk', rows);
}

export function getCurrentCaseId(rows: CaseRecord[]): string | null {
  let id = store.get<string>('cur');
  if (!rows.find((r) => r.id === id)) id = rows[0]?.id ?? null;
  return id;
}

export function setCurrentCaseId(id: string): void {
  store.set('cur', id);
}

export function findCase(rows: CaseRecord[], id: string | null): CaseRecord | null {
  return rows.find((r) => r.id === id) ?? null;
}

export function newCase(): CaseRecord {
  return { id: genId(), d: todayStr(), o: '', p: '', w: '', st: '접수', due: '', amt: '', iv: false, pd: false };
}

export function caseLabel(r: CaseRecord): string {
  return (r.no ? r.no + ' · ' : '') + (r.c || '(의뢰인 미입력)') + (r.o ? ' · ' + r.o : '');
}

export function caseAddress(r: CaseRecord): string {
  return [r.o, r.jb && !(r.o || '').includes(r.jb) ? r.jb : ''].filter(Boolean).join(' ');
}

// 지금 화면에 들어올 때, 작업 중인 건 정보를 가져온다. 건이 없으면 null.
export function getCurrentCase(): CaseRecord | null {
  const rows = getTracker();
  return findCase(rows, getCurrentCaseId(rows));
}
