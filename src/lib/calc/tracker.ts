import { dayDiff, parseD, ymd } from '../date';
import { num } from '../format';

export const STAGES = ['접수', '자료수집', '현장조사', '평가·작성', '심사', '발송', '입금 완료'] as const;
export type Stage = (typeof STAGES)[number];
export const SENT_INDEX = STAGES.indexOf('발송');

export type RegStatus = '대상 아님' | '등록 필요' | '등록 완료';

export interface TrackerRow {
  st: Stage;
  due?: string;
  iss?: string; // 발급일
  reg?: RegStatus;
  iv?: boolean; // 계산서 발행
  pd?: boolean; // 입금
  amt?: string | number; // 공급가액
}

// 감정평가 정보체계 등록기한(발급일+40일) D-day. 등록 대상이 아니거나 발급일이 없으면 null.
export function regDd(todayStr: string, row: TrackerRow): number | null {
  if (row.reg !== '등록 필요' || !row.iss) return null;
  return dayDiff(todayStr, ymd(parseD(row.iss) + 40 * 864e5));
}

// 납기 D-day. 발송 이후 단계이거나 납기가 없으면 null.
export function ddayOf(todayStr: string, row: TrackerRow): number | null {
  if (!row.due || STAGES.indexOf(row.st) >= SENT_INDEX) return null;
  return dayDiff(todayStr, row.due);
}

export interface TrackerStats {
  open: number; // 진행 중(입금 전)
  soon: number; // 납기 7일 이내·지남
  noInvoice: number; // 발송 후 계산서 미발행
  receivable: number; // 미수금(부가세 포함)
  registerPending: number; // 정보체계 등록 대기
}

export function trkCalc(todayStr: string, rows: TrackerRow[]): TrackerStats {
  let open = 0;
  let soon = 0;
  let noInvoice = 0;
  let receivable = 0;
  let registerPending = 0;
  rows.forEach((r) => {
    if (r.reg === '등록 필요') registerPending++;
    if (r.pd) return;
    open++;
    const dd = ddayOf(todayStr, r);
    if (dd != null && dd <= 7) soon++;
    if (STAGES.indexOf(r.st) >= SENT_INDEX && !r.iv) noInvoice++;
    if (r.iv) receivable += (num(r.amt) || 0) * 1.1;
  });
  return { open, soon, noInvoice, receivable, registerPending };
}

export interface HomeTodayTiles {
  dueToday: number; // 오늘 마감
  dueThisWeek: number; // 이번 주 발송(납기가 이번 주 안, 오늘 포함 0~6일 뒤)
  registerSoon: number; // 정보체계 등록 기한 임박(지남 포함, 7일 이내)
  receivable: number; // 미수금
}

// 홈 상단 "오늘 할 일" 4칸. (AUDIT C4)
export function homeTodayTiles(todayStr: string, rows: TrackerRow[]): HomeTodayTiles {
  let dueToday = 0;
  let dueThisWeek = 0;
  let registerSoon = 0;
  rows.forEach((r) => {
    if (!r.pd) {
      const dd = ddayOf(todayStr, r);
      if (dd === 0) dueToday++;
      if (dd != null && dd >= 0 && dd <= 6) dueThisWeek++;
    }
    const rd = regDd(todayStr, r);
    if (rd != null && rd <= 7) registerSoon++;
  });
  return { dueToday, dueThisWeek, registerSoon, receivable: trkCalc(todayStr, rows).receivable };
}
