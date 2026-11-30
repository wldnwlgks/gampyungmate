import type { RouteKey } from '../routes';
import type { IconKey } from './icons';

export interface NavItem {
  route: RouteKey;
  label: string;
  roles: string; // 'as' | 'a' | 's' — 기존 역할 필터(data-r)와 같은 값
}

export interface NavGroup {
  key: string;
  label: string;
  icon: IconKey;
  roles: string;
  items: NavItem[];
}

// 사이드바와 각 페이지의 breadcrumb이 함께 쓰는 단일 소스. (DESIGN.md 1절)
export const NAV_GROUPS: NavGroup[] = [
  {
    key: 'case',
    label: '접수·건관리',
    icon: 'case',
    roles: 'as',
    items: [
      { route: 'case', label: '건 정보·첨부·내 양식', roles: 'as' },
      { route: 'tracker', label: '진행·수금 관리표', roles: 'as' },
    ],
  },
  {
    key: 'calc',
    label: '평가 계산',
    icon: 'calc',
    roles: 'as',
    items: [
      { route: 'area', label: '면적·단가 환산', roles: 'as' },
      { route: 'ratio', label: '건폐율·용적률', roles: 'as' },
      { route: 'time', label: '시점수정(지가변동률)', roles: 'as' },
      { route: 'land', label: '공시지가기준법', roles: 'a' },
      { route: 'sales', label: '거래사례비교·시산가액 조정', roles: 'a' },
      { route: 'cost', label: '원가법(감가수정)', roles: 'a' },
      { route: 'income', label: '수익환원법', roles: 'a' },
      { route: 'desk', label: '탁상감정·담보검토', roles: 'as' },
    ],
  },
  {
    key: 'write',
    label: '작성·출력',
    icon: 'write',
    roles: 'as',
    items: [
      { route: 'photos', label: '사진대지', roles: 'as' },
      { route: 'sheet', label: '감정평가명세표', roles: 'as' },
      { route: 'report', label: '평가서 작성 도우미', roles: 'as' },
      { route: 'phrases', label: '내 문구집', roles: 'as' },
    ],
  },
  {
    key: 'settle',
    label: '정산',
    icon: 'settle',
    roles: 'as',
    items: [
      { route: 'fee', label: '수수료 견적', roles: 'as' },
      { route: 'invoice', label: '세금계산서', roles: 's' },
    ],
  },
  {
    key: 'data',
    label: '자료',
    icon: 'data',
    roles: 'as',
    items: [{ route: 'docs', label: '서류 발급처·사이트', roles: 'as' }],
  },
];

export function groupOf(route: RouteKey): NavGroup | null {
  return NAV_GROUPS.find((g) => g.items.some((i) => i.route === route)) ?? null;
}

export function labelOf(route: RouteKey): string {
  for (const g of NAV_GROUPS) {
    const item = g.items.find((i) => i.route === route);
    if (item) return item.label;
  }
  return route;
}
