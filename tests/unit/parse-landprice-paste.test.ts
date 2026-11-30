import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseLandPricePaste } from '../../src/lib/parse/landprice-paste';

const fixture = (name: string) => readFileSync(join(__dirname, '..', 'fixtures', name), 'utf-8');

describe('지가변동률 붙여넣기 (AUDIT B3)', () => {
  it('세로형(월별 한 줄, 탭 구분 텍스트)을 인식한다', () => {
    const r = parseLandPricePaste(fixture('landprice-paste-vertical.txt'));
    expect(r.rows).toEqual([
      { monthKey: '2026-01', rate: 0.162 },
      { monthKey: '2026-02', rate: 0.118 },
      { monthKey: '2026-03', rate: 0.205 },
    ]);
  });

  it('가로형(월이 열 헤더인 HTML 표)을 인식한다', () => {
    const r = parseLandPricePaste('', fixture('landprice-paste-horizontal.html'));
    expect(r.rows).toEqual([
      { monthKey: '2026-01', rate: 0.162 },
      { monthKey: '2026-02', rate: 0.118 },
      { monthKey: '2026-03', rate: 0.205 },
    ]);
    expect(r.regionText).toContain('경기도 수원시 영통구');
  });

  it('알아볼 수 없는 내용은 빈 결과를 돌려준다', () => {
    const r = parseLandPricePaste('아무 관계 없는 한 줄');
    expect(r.rows).toEqual([]);
  });
});
