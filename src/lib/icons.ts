// 직접 그린 단색 라인 아이콘(24x24, stroke 1.75). 제3자 아이콘 세트를 쓰지 않는다.
// 그룹 7개(홈·5개 업무 그룹·안내) + 로고 심볼 + 사이드바 토글(햄버거)만 둔다 —
// 그룹 안 개별 도구는 텍스트만 쓴다(Linear 사이드바와 같은 1depth 아이콘 방식).

export type IconKey = 'home' | 'case' | 'calc' | 'write' | 'settle' | 'data' | 'about' | 'menu' | 'search';

const ICONS: Record<IconKey, string> = {
  home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9"/>',
  case: '<rect x="3.5" y="7" width="17" height="12" rx="1.5"/><path d="M3.5 9h17"/><path d="M8 7V6a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 6v1"/>',
  calc: '<rect x="5" y="3.5" width="14" height="17" rx="1.8"/><path d="M7.5 7h9"/><circle cx="8" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="8" cy="16" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="16" r=".9" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r=".9" fill="currentColor" stroke="none"/>',
  write: '<path d="M6 3.5h9l3.5 3.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M15 3.5V7h3.5"/><path d="M8 12h8M8 15.5h8M8 8.5h4"/>',
  settle: '<circle cx="12" cy="12" r="8.5"/><path d="M9.3 9.6c0-1 .9-1.7 2.2-1.7 1.6 0 2.5.9 2.5 1.9 0 2.6-5 1.6-5 4.3 0 1.1 1 1.9 2.5 1.9 1.4 0 2.3-.7 2.4-1.7"/><path d="M12 6.6v1M12 16.4v1"/>',
  data: '<rect x="3.5" y="4.5" width="8" height="8" rx="1.6"/><rect x="12.5" y="11.5" width="8" height="8" rx="1.6"/><path d="M9 12.5v2a1.5 1.5 0 0 0 1.5 1.5h2"/>',
  about: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
};

export function iconSvg(name: IconKey, size = 20): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

// 사이드바 맨 위 제품 심볼 — 문서 모서리를 접은 모양 위에 확인 체크를 둔 단순 도형(직접 그림).
export function logoMark(size = 26): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" fill="var(--accent)"/>
    <path d="M8 12.5 11 15.5 16.5 9" stroke="var(--accent-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
