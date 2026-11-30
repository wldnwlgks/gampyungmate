import { defineConfig, devices } from '@playwright/test';

// 다른 AI 앱을 만들며 배운 교훈: 화면 흐름은 Vitest 함수 테스트만으로 통과 처리하지 않는다.
// 실제 브라우저에서 빌드된 사이트를 띄워 붙여넣기→분석→반영, PDF 업로드, 계산 경로를 돈다.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4795/gampyungmate/',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4795 --host 127.0.0.1',
    url: 'http://127.0.0.1:4795/gampyungmate/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
