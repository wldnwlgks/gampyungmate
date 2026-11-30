import { describe, it, expect } from 'vitest';
import { convertArea, convertPrice } from '../../src/lib/calc/area';
import { calcRatio } from '../../src/lib/calc/ratio';
import { buildMonthRows, calcTimeFactor } from '../../src/lib/calc/time';
import { calcCost } from '../../src/lib/calc/cost';
import { calcIncome } from '../../src/lib/calc/income';
import { calcSalesAdjustment } from '../../src/lib/calc/sales';
import { bizOk, bizFmt, calcInvoiceAmounts } from '../../src/lib/calc/invoice';
import { calcSheetTotals } from '../../src/lib/calc/sheet';
import { trkCalc, ddayOf, regDd } from '../../src/lib/calc/tracker';
import { kor, korWon } from '../../src/lib/korean-number';
import { PY } from '../../src/lib/format';

describe('면적·단가 환산', () => {
  it('100평 → ㎡ (프로토타입 변환 비율)', () => {
    const r = convertArea(100, 'py');
    expect(r.sqm).toBeCloseTo(100 * PY, 6);
  });
  it('단가 환산은 프로토타입과 같은 식(v*PU[target]/PU[source])을 따른다', () => {
    const r = convertPrice(1_250_000, 'sqm');
    expect(r.py).toBeCloseTo((1_250_000 * (1 / PY)) / 1, 6);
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

describe('한글 금액', () => {
  it('514,800,000 → 금오억일천사백팔십만원정', () => {
    expect(kor(514_800_000)).toBe('오억일천사백팔십만');
    expect(korWon(514_800_000)).toContain('금오억일천사백팔십만원정');
  });
});
