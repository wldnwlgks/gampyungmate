// 임차인별 소액임차인 여부·최우선변제금을 규칙으로 판정한다(AI 없음, AI_IDEAS.md ★2).
// 어느 금액표를 쓰는지는 desk.ts의 priorityRepayLookup(최초 담보물권 설정일 기준)을 그대로 쓴다.
//
// 판정 기준 확인 필요(2026-11-30 메모): 최우선변제 요건은 본래 "경매개시결정 기입등기 전
// 대항요건(전입+점유)"일 가능성이 크고, 최초 담보물권 설정일은 적용할 금액표(연혁)를 고르는
// 기준일일 뿐일 수 있다. 지금은 자료 구조상 경매개시결정일을 따로 받지 않아 "전입일이 최초
// 담보물권 설정일보다 빠른지"로 임시 판정한다 — 감정평가사 확인 전까지 참고용이며, 결과에
// BASIS_NOTE 경고를 항상 함께 보여준다. docs/DOMAIN.md 5절에도 같은 내용을 적어 둔다.
// 전입일이 없으면 판정하지 않고 "확인 필요"로 남긴다(CLAUDE.md 2절 6번: 숫자를 지어내지 않는다).

import type { PriorityRepayTable } from './desk';
import { parseD } from '../date';

export const BASIS_NOTE =
  '판정 기준 확인 필요: 최우선변제 요건은 "경매개시결정 기입등기 전 대항요건(전입+점유)"일 가능성이 크고, 최초 담보물권 설정일은 적용 금액표를 정하는 기준일일 뿐일 수 있습니다. 지금은 "전입일이 최초 담보물권 설정일보다 빠른지"로 임시 판정합니다 — 감정평가사 확인 전까지 참고용입니다.';

export interface TenantInput {
  tenant: string;
  deposit: number;
  moveInDate: string; // YYYY-MM-DD, 없으면 ''
}

export interface TenantJudgement extends TenantInput {
  qualifies: boolean | null; // null = 정보 부족으로 판정 보류
  recognizedRepay: number; // 인정 금액(최우선변제금표 금액과 보증금 중 작은 값), 미인정이면 0
  reason: string;
}

export interface TenantPriorityResult {
  judgements: TenantJudgement[];
  totalRecognized: number;
  qualifyingCount: number;
  needsCheckCount: number;
  basisNote: string; // 판정 기준 자체가 확인 전이라는 경고. 결과와 항상 함께 보여준다.
}

export function judgeTenants(tenants: TenantInput[], table: PriorityRepayTable | null, regionKey: string, mortgageDate: string): TenantPriorityResult {
  const mdate = parseD(mortgageDate);
  const region = table?.regions.find((r) => r.key === regionKey) ?? null;

  const judgements: TenantJudgement[] = tenants.map((t) => {
    if (!table || !region) {
      return { ...t, qualifies: null, recognizedRepay: 0, reason: '설정일 당시 지역별 최우선변제금 자료가 없습니다. 확인 필요.' };
    }
    if (!isFinite(t.deposit) || t.deposit <= 0) {
      return { ...t, qualifies: null, recognizedRepay: 0, reason: '보증금을 확인하지 못했습니다.' };
    }
    if (!t.moveInDate) {
      return { ...t, qualifies: null, recognizedRepay: 0, reason: '전입일을 확인하지 못해 대항요건(설정일보다 먼저 전입)을 판정할 수 없습니다.' };
    }
    const moveIn = parseD(t.moveInDate);
    if (!isFinite(moveIn) || !isFinite(mdate)) {
      return { ...t, qualifies: null, recognizedRepay: 0, reason: '날짜 형식을 확인하지 못했습니다.' };
    }
    if (moveIn > mdate) {
      return { ...t, qualifies: false, recognizedRepay: 0, reason: '전입일이 최초 담보물권 설정일보다 늦어 최우선변제 대상이 아닐 수 있습니다. 판정 기준 확인 필요(아래 안내 참고).' };
    }
    if (t.deposit > region.depositCap) {
      return { ...t, qualifies: false, recognizedRepay: 0, reason: `보증금이 소액임차인 기준(${region.label} ${region.depositCap.toLocaleString('ko-KR')}원 이하)을 넘습니다.` };
    }
    const recognizedRepay = Math.min(region.repay, t.deposit);
    return { ...t, qualifies: true, recognizedRepay, reason: `소액임차인 기준(${region.depositCap.toLocaleString('ko-KR')}원 이하) 충족.` };
  });

  const totalRecognized = judgements.reduce((s, j) => s + j.recognizedRepay, 0);
  const qualifyingCount = judgements.filter((j) => j.qualifies === true).length;
  const needsCheckCount = judgements.filter((j) => j.qualifies === null).length;
  return { judgements, totalRecognized, qualifyingCount, needsCheckCount, basisNote: BASIS_NOTE };
}
