/**
 * FeestFinder's own channels: the footer links them and the home page's JSON-LD names them as the
 * brand's `sameAs` (lib/site.ts), so search engines read one brand (Google turned "feestfinder" into
 * "feetfinder", 2026-12-08). The API's graph says the same (`SITE_SAME_AS` in
 * festfinder-backend/src/services/seo/shared.ts): change both together.
 */
export const SOCIAL = { instagram: 'https://www.instagram.com/feestfinder/', facebook: 'https://www.facebook.com/feestfinderasia' } as const;
