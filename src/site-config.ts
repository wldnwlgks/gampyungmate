import raw from '../site.config.json' with { type: 'json' };

export const siteConfig = raw;

export const basePath = raw.basePath.endsWith('/') ? raw.basePath : raw.basePath + '/';

export function siteUrl(path = ''): string {
  const p = path.startsWith('/') ? path.slice(1) : path;
  return raw.origin.replace(/\/$/, '') + basePath + p;
}
