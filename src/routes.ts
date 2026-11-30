// PRD 4절 정보 구조. 각 도구는 독립 주소를 갖는다(검색 노출, 애드센스 심사).
// 경로는 base(/gampyungmate 등)를 뺀 사이트 내부 경로다. 실제 링크는 url()로 만든다.
export const ROUTES = {
  home: '/',
  case: '/case/',
  tracker: '/tracker/',
  fee: '/fee/',
  invoice: '/invoice/',
  docs: '/docs/',
  area: '/area/',
  ratio: '/ratio/',
  time: '/time/',
  land: '/land/',
  sales: '/sales/',
  cost: '/cost/',
  income: '/income/',
  desk: '/desk/',
  photos: '/photos/',
  sheet: '/sheet/',
  report: '/report/',
  phrases: '/phrases/',
  forms: '/forms/', // 참고용 기본 양식·체크리스트 — 메뉴에는 없음(AUDIT E), 검색·건정보 화면에서만 연결
  about: '/about/',
  privacy: '/privacy/',
  terms: '/terms/',
} as const;

export type RouteKey = keyof typeof ROUTES;

// base(배포 경로)를 붙인 실제 링크. 빌드 시점의 import.meta.env.BASE_URL을 쓴다.
export function url(key: RouteKey, base: string): string {
  const b = base.endsWith('/') ? base.slice(0, -1) : base;
  const p = ROUTES[key];
  return key === 'home' ? b + '/' : b + p;
}
