export interface Phrase {
  id: string;
  title: string;
  tags: string[];
  body: string;
}

// 내 문구집 검색 — 제목·본문·태그에서 낱말을 찾고, 태그가 선택되어 있으면 그 태그를 가진 것만.
export function filterPhrases(phrases: Phrase[], query: string, tag: string | null): Phrase[] {
  const q = query.trim().toLowerCase();
  return phrases.filter((p) => {
    if (tag && !p.tags.includes(tag)) return false;
    if (!q) return true;
    const hay = (p.title + ' ' + p.body + ' ' + p.tags.join(' ')).toLowerCase();
    return hay.includes(q);
  });
}

export function allTags(phrases: Phrase[]): string[] {
  const set = new Set<string>();
  phrases.forEach((p) => p.tags.forEach((t) => set.add(t)));
  return Array.from(set).sort();
}
