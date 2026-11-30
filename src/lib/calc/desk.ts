import priorityRepayRaw from '../../data/priority-repay.json' with { type: 'json' };
import { parseD } from '../date';

export type PropertyKind = 'home' | 'shop';

export interface PriorityRepayRegion {
  key: string;
  label: string;
  includes: string[];
  depositCap: number;
  repay: number;
}

export interface PriorityRepayTable {
  kind: PropertyKind;
  effective: string;
  basis: string;
  source: string | null;
  verified: string | null;
  note?: string;
  regions: PriorityRepayRegion[];
}

// AUDIT A1(2026-11-30 재점검): 최초 담보물권(근저당 등) 설정일 당시 시행령을 따라야 하므로
// 연혁 전체를 둔다. docs/DOMAIN.md 2.5절에 없는 더 오래된 구간(1984~2001년 등)은 숫자를 지어내지
// 않고 비워 둔다 — priorityRepayLookup이 그 경우 null을 돌려주면 화면에서 "확인 필요"를 보여준다.
export const PRIORITY_REPAY = priorityRepayRaw as PriorityRepayTable[];

// 화면 초기화(지역 목록 표시 등)에는 가장 최근 표를 기본으로 쓴다.
export function latestPriorityRepayTable(kind: PropertyKind): PriorityRepayTable {
  const rows = PRIORITY_REPAY.filter((t) => t.kind === kind).sort((a, b) => (a.effective < b.effective ? 1 : -1));
  if (!rows.length) throw new Error('알 수 없는 물건 종류: ' + kind);
  return rows[0];
}

// 최초 근저당 설정일(mortgageDate) 당시 시행되던 표를 찾는다. 그 시점에 해당하는 표가 없으면
// null — 숫자를 지어내지 말고 "확인 필요"로 안내해야 한다.
export function priorityRepayLookup(kind: PropertyKind, mortgageDate: string): PriorityRepayTable | null {
  const target = parseD(mortgageDate);
  if (!isFinite(target)) return null;
  const candidates = PRIORITY_REPAY.filter((t) => t.kind === kind && parseD(t.effective) <= target).sort((a, b) => (a.effective < b.effective ? 1 : -1));
  return candidates[0] ?? null;
}

export interface DeskInput {
  value: number; // 추정 감정평가액(주택가액)
  ltvPct: number; // 담보인정비율(%)
  priorLien: number; // 선순위 채권
  repayPerUnit: number; // 1건당 최우선변제금
  units: number; // 공제 건수(방 수 등)
  actualDeposit: number; // 확인된 실제 임차보증금 합계
}

export interface DeskResult {
  loanAmount: number; // 담보인정금액 (가액 × LTV)
  roomDeduction: number; // 방 수 기준 공제액(한도 적용 전)
  deductionBeforeCap: number; // 방공제·실제 보증금 중 큰 값(한도 적용 전)
  halfValueCap: number; // 주택가액의 1/2
  deduction: number; // 실제 적용 공제액(1/2 한도 적용 후)
  capped: boolean; // 1/2 한도에 걸려 줄었는지
  available: number; // 대출 가능 금액
}

export function calcDesk(input: DeskInput): DeskResult {
  const loanAmount = input.value * (input.ltvPct / 100);
  const roomDeduction = input.repayPerUnit * input.units;
  const deductionBeforeCap = Math.max(roomDeduction, input.actualDeposit);
  const halfValueCap = input.value * 0.5;
  const capped = isFinite(halfValueCap) && deductionBeforeCap > halfValueCap;
  const deduction = capped ? halfValueCap : deductionBeforeCap;
  const available = Math.max(0, loanAmount - deduction - input.priorLien);
  return { loanAmount, roomDeduction, deductionBeforeCap, halfValueCap, deduction, capped, available };
}
