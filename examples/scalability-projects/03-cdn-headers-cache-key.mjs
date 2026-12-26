export function buildCdnCacheKey({ path, acceptEncoding = 'br', lang = 'en' }) {
  return `${path}|enc=${acceptEncoding}|lang=${lang}`;
}

export function cacheHeaderFor({ hashedStatic = false, sensitive = false }) {
  if (sensitive) return 'private, no-store';
  if (hashedStatic) return 'public, max-age=31536000, immutable';
  return 'public, max-age=60, stale-while-revalidate=300';
}
