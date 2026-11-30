import { store } from './local';
import type { Phrase } from '../lib/phrase-search';
import { FORMS } from '../lib/forms-data';

function seedPhrases(): Phrase[] {
  const phr = FORMS.find((f) => f.id === 'phr');
  const snips = phr?.items.find((i) => i.t === 'snips');
  if (!snips || snips.t !== 'snips') return [];
  return snips.list.map(([title, body], i) => ({ id: 'seed' + i, title, tags: ['기타의견', '시작 샘플'], body }));
}

// 내 문구집 — 이 브라우저에만 저장(gm.phrases), 백업 파일에 자동으로 포함된다. (AUDIT B7)
// 처음 열 때는 참고용 기본 문구(forms-data의 '기타의견 문구' 뼈대)로 시작한다.
export function getPhrases(): Phrase[] {
  const saved = store.get<Phrase[]>('phrases');
  if (saved) return saved;
  const seeded = seedPhrases();
  store.set('phrases', seeded);
  return seeded;
}

export function savePhrases(phrases: Phrase[]): void {
  store.set('phrases', phrases);
}

function genId(): string {
  return 'p' + Math.random().toString(36).slice(2, 9);
}

export function newPhrase(title: string, tags: string[], body: string): Phrase {
  return { id: genId(), title, tags, body };
}
