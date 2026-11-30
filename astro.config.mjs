// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import siteConfig from './site.config.json' with { type: 'json' };

// 기준 URL은 site.config.json 한 곳(origin, basePath)에서만 바꾸면 됩니다.
// 지금은 도메인이 없어 GitHub Pages 기본 주소를 자리표시자로 둡니다.
export default defineConfig({
  site: siteConfig.origin,
  base: siteConfig.basePath,
  integrations: [sitemap()],
});
