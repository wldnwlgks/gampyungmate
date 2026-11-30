// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { execSync } from 'node:child_process';
import siteConfig from './site.config.json' with { type: 'json' };
import pkg from './package.json' with { type: 'json' };

// 기준 URL은 site.config.json 한 곳(origin, basePath)에서만 바꾸면 됩니다.
// 지금은 도메인이 없어 GitHub Pages 기본 주소를 자리표시자로 둡니다.

// 화면 아래 버전·커밋 해시 표시용(다른 AI 앱을 만들며 배운 교훈: 어느 배포본인지 바로 알 수 있어야 한다).
function commitHash() {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'unknown';
  }
}

export default defineConfig({
  site: siteConfig.origin,
  base: siteConfig.basePath,
  integrations: [sitemap()],
  vite: {
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __COMMIT_HASH__: JSON.stringify(commitHash()),
    },
  },
});
