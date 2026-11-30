import { test, expect } from '@playwright/test';

// 실제 화면 흐름: 붙여넣기 → 분석(미리보기) → 확인 → 반영.
// 등기부 "주의 권리" 확인(/desk/)에서 끝까지 돈다 — 함수 테스트(parse-registry-text.test.ts)와
// 달리 실제 DOM·버튼 상태·입력 칸 반영까지 확인한다.

const FAKE_REGISTRY = `
갑구
1 소유권보존 2015년3월5일 소유자 홍길동
2 가압류 2024년3월2일 청구금액 금50,000,000원 채권자 주식회사테스트은행

을구
1 근저당권설정 2020년2월1일 채권최고액 금100,000,000원 근저당권자 주식회사신한테스트은행
`;

test('등기부 붙여넣기 → 분석 미리보기 → 반영까지 끝까지 된다', async ({ page }) => {
  await page.goto('desk/');

  // 반영 전: 선순위 채권 칸은 기본값(0)이다.
  await expect(page.locator('#dk-lien')).toHaveValue('0');

  // 1) 붙여넣기
  await page.locator('#dk-reg-text').fill(FAKE_REGISTRY);

  // 2) 분석(미리보기) — 반영 전에는 결과 영역이 숨어 있어야 한다.
  await expect(page.locator('#dk-reg-result')).toBeHidden();
  await page.locator('#dk-reg-run').click();
  await expect(page.locator('#dk-reg-result')).toBeVisible();

  // 3) 미리보기 표에 분석 결과가 보인다 — 아직 입력 칸에는 반영되지 않았다.
  await expect(page.locator('#dk-reg-rows')).toContainText('가압류');
  await expect(page.locator('#dk-reg-rows')).toContainText('근저당권');
  await expect(page.locator('#dk-lien')).toHaveValue('0');

  // 4) 반영 — 이제 선순위 채권·설정일 칸에 들어간다.
  await page.locator('#dk-reg-apply').click();
  await expect(page.locator('#dk-lien')).toHaveValue('100,000,000');
  await expect(page.locator('#dk-mdate')).toHaveValue('2020-02-01');

  // 5) 연타 방지: 반영 버튼을 곧바로 다시 눌러도(같은 분석 결과) 값이 그대로다(중복 처리 없음).
  await page.locator('#dk-reg-apply').click();
  await expect(page.locator('#dk-lien')).toHaveValue('100,000,000');
});
