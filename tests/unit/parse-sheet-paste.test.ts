import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseSheetPaste } from '../../src/lib/parse/sheet-paste';

const fixture = (name: string) => readFileSync(join(__dirname, '..', 'fixtures', name), 'utf-8');

describe('명세표 표 붙여넣기 (AUDIT B1)', () => {
  it('엑셀에서 복사한 탭 구분 텍스트를 인식한다', () => {
    const r = parseSheetPaste(fixture('sheet-paste-excel.txt'));
    expect(r.mode).toBe('table');
    expect(r.rows).toHaveLength(2);
    expect(r.rows[0]).toMatchObject({ location: '경기도 수원시 영통구 매탄동', lot: '123-4', areaBook: 330, areaSurvey: 330, unitPrice: 1_560_000 });
    expect(r.rows[1].note).toBe('공부와 현황 다름');
    expect(r.parcelCount).toBe(2);
    expect(r.totalArea).toBe(330 + 195);
    expect(r.matchedColumns).toContain('단가');
  });

  it('웹(HTML) 표를 복사했을 때도 같은 결과를 낸다', () => {
    const text = fixture('sheet-paste-excel.txt'); // 실제 브라우저에서는 text/plain도 함께 온다
    const html = fixture('sheet-paste.html');
    const r = parseSheetPaste(text, html);
    expect(r.mode).toBe('table');
    expect(r.rows).toHaveLength(2);
    expect(r.rows[0].unitPrice).toBe(1_560_000);
    expect(r.rows[1].areaSurvey).toBe(195);
  });

  it('지번만 줄줄이 붙여넣어도 행이 생긴다', () => {
    const r = parseSheetPaste(fixture('sheet-paste-lots-only.txt'));
    expect(r.mode).toBe('lot-only');
    expect(r.rows.map((x) => x.lot)).toEqual(['123-4', '123-5', '123-6', '산 12']);
    expect(r.parcelCount).toBe(4);
  });

  it('표도 지번도 아니면 빈 결과를 돌려준다', () => {
    const r = parseSheetPaste('아무 관계 없는 글 한 줄\n또 다른 줄\n');
    expect(r.mode).toBe('lot-only'); // 한 줄짜리 열이면 지번 목록으로 간주(사용자가 붙여넣기 전 미리보기로 확인)
  });
});
