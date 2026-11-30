import { describe, it, expect } from 'vitest';
import { convertArea, convertPrice } from '../../src/lib/calc/area';
import { calcRatio } from '../../src/lib/calc/ratio';
import { buildMonthRows, calcTimeFactor, applyUnpublishedPolicy } from '../../src/lib/calc/time';
import { calcCost } from '../../src/lib/calc/cost';
import { calcIncome } from '../../src/lib/calc/income';
import { calcSalesAdjustment } from '../../src/lib/calc/sales';
import { bizOk, bizFmt, calcInvoiceAmounts } from '../../src/lib/calc/invoice';
import { calcSheetTotals } from '../../src/lib/calc/sheet';
import { trkCalc, ddayOf, regDd, homeTodayTiles } from '../../src/lib/calc/tracker';
import { kor, korWon } from '../../src/lib/korean-number';
import { PY } from '../../src/lib/format';

describe('면적·단가 환산', () => {
  it('100평 → ㎡ (프로토타입 변환 비율)', () => {
    const r = convertArea(100, 'py');
    expect(r.sqm).toBeCloseTo(100 * PY, 6);
  });

  // AUDIT 재점검(2026-11-30): 프로토타입의 평당가 계산이 ㎡당가 × 1/PY로 거꾸로 되어 있었다.
  // 평당가 = ㎡당가 × 400/121(약 3.305785)이 맞다.
  it('1,250,000원/㎡ → 평당 4,132,231원', () => {
    const r = convertPrice(1_250_000, 'sqm');
    expect(Math.round(r.py)).toBe(4_132_231);
    expect(r.py).toBeCloseTo(1_250_000 * PY, 6);
  });
  it("3.3㎡당은 3.3을 그대로 곱한 값(평당과 약 0.2% 차이)", () => {
    const r = convertPrice(1_250_000, 'sqm');
    expect(r['33']).toBe(1_250_000 * 3.3);
    expect(r['33']).not.toBeCloseTo(r.py, 0);
  });
  it('역방향(평당 → ㎡당)도 왕복 변환이 맞는다', () => {
    const r = convertPrice(4_132_231, 'py');
    expect(Math.round(r.sqm)).toBe(1_250_000);
  });
});

describe('건폐율·용적률', () => {
  it('프로토타입 기본 입력값', () => {
    const r = calcRatio({
      siteArea: 330,
      buildingArea: 195,
      legalBc: 60,
      legalFar: 250,
      floors: [
        { name: '지하1층', area: 180, includedInFar: false },
        { name: '1층', area: 190, includedInFar: true },
        { name: '2층', area: 190, includedInFar: true },
        { name: '3층', area: 190, includedInFar: true },
        { name: '4층', area: 150, includedInFar: true },
      ],
    });
    expect(r.gfa).toBe(900);
    expect(r.gfa2).toBe(720);
    expect(r.bc).toBeCloseTo(59.0909, 3);
    expect(r.far).toBeCloseTo(218.1818, 3);
    expect(r.bcOk).toBe(true);
    expect(r.farOk).toBe(true);
  });
});

describe('시점수정', () => {
  it('2026-01-01~2026-11-20, 월 변동률 모두 입력', () => {
    const rows = buildMonthRows('2026-01-01', '2026-11-20');
    expect(rows.length).toBe(11);
    const rates: Record<string, number> = {};
    rows.forEach((r) => (rates[r.key] = 0.1));
    const res = calcTimeFactor(rows, rates, 5);
    expect(res.ok).toBe(true);
    expect(res.factor).toBeGreaterThan(1);
  });
  it('변동률이 비어 있으면 ok=false', () => {
    const rows = buildMonthRows('2026-01-01', '2026-02-01');
    const res = calcTimeFactor(rows, {}, 5);
    expect(res.ok).toBe(false);
  });
});

describe('시점수정 — 미공표 월 처리 (AUDIT A3)', () => {
  const rows = buildMonthRows('2026-01-01', '2026-11-20'); // 11개월, 마지막 11월이 미공표라고 가정
  const rawRates: Record<string, number> = {};
  rows.slice(0, -1).forEach((r, i) => (rawRates[r.key] = 0.1 + i * 0.01)); // 1~10월만 입력, 11월은 빈칸

  it("'그대로'(기본)는 빈칸을 건드리지 않는다", () => {
    const { rates, estimated } = applyUnpublishedPolicy(rows, rawRates, 'none');
    expect(estimated.size).toBe(0);
    expect(isFinite(rates[rows[rows.length - 1].key])).toBe(false);
  });

  it('최근월 연장: 미공표 월에 바로 전 달 변동률을 넣는다', () => {
    const last = rows[rows.length - 1].key;
    const prevLast = rows[rows.length - 2].key;
    const { rates, estimated } = applyUnpublishedPolicy(rows, rawRates, 'extend');
    expect(rates[last]).toBe(rawRates[prevLast]);
    expect(estimated.has(last)).toBe(true);
  });

  it('직전 3개월 평균', () => {
    const last = rows[rows.length - 1].key;
    const prev3 = rows.slice(-4, -1).map((r) => rawRates[r.key]);
    const { rates, estimated } = applyUnpublishedPolicy(rows, rawRates, 'avg3');
    expect(rates[last]).toBeCloseTo(prev3.reduce((s, v) => s + v, 0) / 3, 10);
    expect(estimated.has(last)).toBe(true);
  });

  it('0% 처리', () => {
    const last = rows[rows.length - 1].key;
    const { rates, estimated } = applyUnpublishedPolicy(rows, rawRates, 'zero');
    expect(rates[last]).toBe(0);
    expect(estimated.has(last)).toBe(true);
  });

  it('정책을 적용하면 미공표 월이 있어도 calcTimeFactor가 결과를 낸다', () => {
    const { rates } = applyUnpublishedPolicy(rows, rawRates, 'extend');
    const res = calcTimeFactor(rows, rates, 5);
    expect(res.ok).toBe(true);
  });
});

describe('원가법', () => {
  it('정액법 기본 입력값', () => {
    const r = calcCost({ unitCost: 1_200_000, area: 900, usefulLife: 50, age: 12, residualRatePct: 0, method: 'sl' });
    expect(r.replacementCost).toBe(1_080_000_000);
    expect(r.rate).toBeCloseTo(1 - 12 / 50, 10);
  });
});

describe('수익환원법', () => {
  it('기본 입력값', () => {
    const r = calcIncome({ deposit: 50_000_000, monthlyRent: 3_000_000, otherIncome: 0, depositRatePct: 2.5, vacancyPct: 5, opexRatioPct: 15, capRatePct: 4.5 });
    expect(r.pgi).toBeCloseTo(3_000_000 * 12 + 50_000_000 * 0.025, 6);
    expect(r.value).toBeGreaterThan(0);
  });
});

describe('거래사례비교법', () => {
  it('사례 평균으로 비준단가 산정', () => {
    const r = calcSalesAdjustment({
      cases: [
        { unitPrice: 1_480_000, adjustment: 1, timeFactor: 1.01822, regionFactor: 1, individualFactor: 1.04, use: true },
        { unitPrice: 1_620_000, adjustment: 1, timeFactor: 1.0087, regionFactor: 1, individualFactor: 0.97, use: true },
        { unitPrice: 1_390_000, adjustment: 1, timeFactor: 1.0251, regionFactor: 1, individualFactor: 1.08, use: true },
      ],
      how: 'avg',
      area: 330,
      landUnitPrice: 1_560_000,
      landWeightPct: 50,
    });
    expect(r.comparedUnit).toBeGreaterThan(0);
    expect(r.finalValue).toBeGreaterThan(0);
  });
});

describe('세금계산서', () => {
  it('사업자등록번호 체크디짓', () => {
    // 국세청 예시(형식 검증용): 체크디짓 계산이 일관적인지만 확인
    expect(bizOk('123')).toBeNull();
    expect(bizFmt('1234567890')).toBe('123-45-67890');
  });
  it('공급가액 입력 → 세액·합계', () => {
    const r = calcInvoiceAmounts('sup', 758_320);
    expect(r.vat).toBe(75_832);
    expect(r.total).toBe(834_152);
  });
});

describe('감정평가명세표', () => {
  it('토지·건물 소계와 합계', () => {
    const r = calcSheetTotals(
      [
        { kind: '토지', location: '', lot: '', surveyedArea: 330, unitPrice: 1_560_000 },
        { kind: '건물', location: '', lot: '', surveyedArea: 900, unitPrice: 912_000 },
      ],
      'none'
    );
    expect(r.land).toBe(330 * 1_560_000);
    expect(r.building).toBe(900 * 912_000);
    expect(r.total).toBe(r.land + r.building);
  });
});

describe('관리표', () => {
  it('납기 지난 건을 soon에 센다', () => {
    const stats = trkCalc('2026-11-30', [
      { st: '현장조사', due: '2026-11-29', pd: false },
      { st: '입금 완료', due: '2026-10-01', pd: true },
    ]);
    expect(stats.open).toBe(1);
    expect(stats.soon).toBe(1);
  });
  it('발송 이후 단계는 D-day를 계산하지 않는다', () => {
    expect(ddayOf('2026-11-30', { st: '발송', due: '2026-12-01' })).toBeNull();
  });
  it('등록 필요 + 발급일 있으면 40일 기한', () => {
    expect(regDd('2026-11-30', { st: '발송', reg: '등록 필요', iss: '2026-11-01' })).toBe(11);
  });
});

describe('홈 "오늘 할 일" 4칸 (AUDIT C4)', () => {
  it('오늘 마감·이번 주 발송·등록 임박·미수를 센다', () => {
    const tiles = homeTodayTiles('2026-11-30', [
      { st: '현장조사', due: '2026-11-30', pd: false }, // 오늘 마감
      { st: '현장조사', due: '2026-12-03', pd: false }, // 이번 주(3일 뒤)
      { st: '현장조사', due: '2026-12-10', pd: false }, // 이번 주 아님(10일 뒤)
      { st: '발송', reg: '등록 필요', iss: '2026-10-25', iv: true, amt: '100000' }, // 등록기한 4일 남음(임박) + 미수
      { st: '입금 완료', due: '2026-11-30', pd: true }, // 입금 완료는 제외
    ]);
    expect(tiles.dueToday).toBe(1);
    expect(tiles.dueThisWeek).toBe(2);
    expect(tiles.registerSoon).toBe(1);
    expect(tiles.receivable).toBeCloseTo(110_000, 6);
  });
});

describe('한글 금액', () => {
  it('514,800,000 → 금오억일천사백팔십만원정', () => {
    expect(kor(514_800_000)).toBe('오억일천사백팔십만');
    expect(korWon(514_800_000)).toContain('금오억일천사백팔십만원정');
  });
});
