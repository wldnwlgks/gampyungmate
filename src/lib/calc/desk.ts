import priorityRepay from '../../data/priority-repay.json' with { type: 'json' };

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
  regions: PriorityRepayRegion[];
}

// 0-1 단계: 현재 시행령 한 시점만 들어 있다(최초 근저당 설정일 기준 연혁 조회는 AUDIT A1 / ROADMAP 0-2에서 다룬다).
export const PRIORITY_REPAY = priorityRepay as PriorityRepayTable[];

export function priorityRepayTable(kind: PropertyKind): PriorityRepayTable {
  const t = PRIORITY_REPAY.find((x) => x.kind === kind);
  if (!t) throw new Error('알 수 없는 물건 종류: ' + kind);
  return t;
}

export interface DeskInput {
  value: number; // 추정 감정평가액
  ltvPct: number; // 담보인정비율(%)
  priorLien: number; // 선순위 채권
  repayPerUnit: number; // 1건당 최우선변제금
  units: number; // 공제 건수(방 수 등)
  actualDeposit: number; // 확인된 실제 임차보증금 합계
}

export interface DeskResult {
  loanAmount: number; // 담보인정금액 (가액 × LTV)
  roomDeduction: number; // 방 수 기준 공제액
  deduction: number; // 실제 적용 공제액(방공제·실제 보증금 중 큰 값)
  available: number; // 대출 가능 금액
}

export function calcDesk(input: DeskInput): DeskResult {
  const loanAmount = input.value * (input.ltvPct / 100);
  const roomDeduction = input.repayPerUnit * input.units;
  const deduction = Math.max(roomDeduction, input.actualDeposit);
  const available = Math.max(0, loanAmount - deduction - input.priorLien);
  return { loanAmount, roomDeduction, deduction, available };
}
