import { test, expect } from '@playwright/test';

// 실제 화면 흐름: 탁상감정 계산 경로. 화면 예시값 그대로 대출 가능 금액이 정확히 계산되고,
// 입력을 바꾸면 결과가 다시 계산되는지까지 실제 브라우저에서 확인한다(Vitest의
// calc-desk.test.ts는 calcDesk() 함수만 보고, 화면 입력→표시까지는 보지 않는다).

test('탁상감정 화면 예시값으로 대출 가능 금액이 정확히 계산된다', async ({ page }) => {
  await page.goto('desk/');

  // 화면 기본 예시값(추정가 514,800,000원, LTV 70%, 서울, 2023-02-21 시행령 기준)
  // → 담보인정 360,360,000 - 방공제 55,000,000 - 선순위 0 = 305,360,000원.
  await expect(page.locator('#dk-o-ltv')).toHaveText('360,360,000원');
  await expect(page.locator('#dk-o-avail')).toHaveText('305,360,000원');

  // 입력을 바꾸면 결과도 다시 계산된다.
  await page.locator('#dk-lien').fill('10000000');
  await expect(page.locator('#dk-o-avail')).toHaveText('295,360,000원');

  await page.locator('#dk-v').fill('1,000,000,000');
  await expect(page.locator('#dk-o-ltv')).toHaveText('700,000,000원');
});

test('계산 결과 화면에 공통 면책 문구가 보인다', async ({ page }) => {
  await page.goto('desk/');
  await expect(page.locator('.result-disclaimer').first()).toHaveText('참고용 계산이며 감정평가서가 아닙니다.');
});
