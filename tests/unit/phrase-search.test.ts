import { describe, it, expect } from 'vitest';
import { filterPhrases, allTags, type Phrase } from '../../src/lib/phrase-search';

const SAMPLE: Phrase[] = [
  { id: '1', title: '담보 기타의견', tags: ['담보', '기타의견'], body: '본건은 {{소재지}}에 위치한다.' },
  { id: '2', title: '보상 기타의견', tags: ['보상', '기타의견'], body: '본건은 공익사업에 편입된다.' },
  { id: '3', title: '발송 안내', tags: ['발송'], body: '평가서를 발송합니다.' },
];

describe('내 문구집 검색 (AUDIT B7)', () => {
  it('낱말로 제목·본문·태그를 찾는다', () => {
    expect(filterPhrases(SAMPLE, '공익사업', null).map((p) => p.id)).toEqual(['2']);
    expect(filterPhrases(SAMPLE, '기타의견', null).map((p) => p.id)).toEqual(['1', '2']);
  });
  it('태그로 좁힌다', () => {
    expect(filterPhrases(SAMPLE, '', '담보').map((p) => p.id)).toEqual(['1']);
  });
  it('검색어 없고 태그도 없으면 전체', () => {
    expect(filterPhrases(SAMPLE, '', null)).toHaveLength(3);
  });
  it('태그 목록은 중복 없이 정렬된다', () => {
    expect(allTags(SAMPLE)).toEqual(['기타의견', '담보', '발송', '보상']);
  });
});
