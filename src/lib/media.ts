/**
 * Cloudflare R2 media helper for Craters & Meteorites Index.
 *
 * When VITE_MEDIA_URL is unset (default prior to R2 provisioning), returns null
 * so zero broken <img> or <video> tags render and pages gracefully fall back to
 * clean procedural SVG crater/meteorite glyphs.
 *
 * Target bucket: crater-index-media
 * Proposed CDN:  https://crater.mainindex.fun (pending DNS approval)
 */
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL ?? '').trim().replace(/\/$/, '');

export interface ImpactMediaUrls {
  image: string;
  image640: string;
  hero: string;
  poster: string;
}

export function isMediaEnabled(): boolean {
  return Boolean(MEDIA_BASE);
}

export function getImpactMedia(slug: string): ImpactMediaUrls | null {
  if (!MEDIA_BASE) return null;
  return {
    image: `${MEDIA_BASE}/images/${slug}.webp`,
    image640: `${MEDIA_BASE}/images/${slug}-640.webp`,
    hero: `${MEDIA_BASE}/hero/${slug}-16x9.webp`,
    poster: `${MEDIA_BASE}/posters/${slug}.webp`,
  };
}

export function getBannerMedia(key: string): string | null {
  if (!MEDIA_BASE) return null;
  return `${MEDIA_BASE}/banners/${key}.webp`;
}
