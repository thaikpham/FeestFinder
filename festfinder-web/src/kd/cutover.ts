/**
 * The paths this app renders as pages (src/app/(kd)). src/proxy.ts sends every other path to
 * the API, and KdLink makes only these client navigations.
 *
 * Add a route here in the same change that moves it to (kd).
 */
export const CUTOVER: readonly RegExp[] = [
  /^\/kit$/,
  // The home page, both languages: the map, the timeline and the calendar (/list and /map redirect here).
  /^\/(en)?$/,
  // The EDM tree's branches (?lang= is rewritten to a page of its own); the tree itself opens /blog.
  /^\/edm\/[a-z-]+$/,
  // The event pages, both languages (/e/<slug>/en is where ?lang=en is rewritten to).
  /^\/e\/[^/]+(\/en)?$/,
  // The organiser pages, both languages.
  /^\/o\/[^/]+(\/en)?$/,
  // The artist pages and the artist directory (/a, /a/style/<style>, /a/city/<city>), both languages.
  /^\/a(\/en)?$/,
  /^\/a\/(style|city)\/[^/]+(\/en)?$/,
  /^\/a\/(?!(en|style|city)(\/|$))[^/]+(\/en)?$/,
  // The blog: the list, one post, its author's page, a new one, one's own; both languages.
  /^\/blog(\/(en|new|mine))?$/,
  /^\/blog\/(?!(en|new|mine)(\/|$))[^/]+(\/(en|edit))?$/,
  // The course's stages (?lang= is rewritten to a page of its own).
  /^\/blog\/hoc\/[a-z-]+$/,
  // Public collections, both languages.
  /^\/c\/[^/]+(\/en)?$/,
  // Saved events and collections, the about, advertising and privacy pages, one explore stat.
  /^\/saved$/,
  /^\/(about|advertise|privacy)$/,
  /^\/stats\/[^/]+$/,
  // The app: every screen of it.
  /^\/app(\/.*)?$/,
  // Studio, the organisers' back office: every screen of it.
  /^\/studio(\/.*)?$/,
  // The signed-in person's own profile on the web.
  /^\/profile$/,
  // The Console, the team's back office: every tab of it.
  /^\/console(\/.*)?$/,
];

/** Whether a path (with or without its query) is served by a rebuilt page. */
export function isCutOver(path: string): boolean {
  const p = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  return CUTOVER.some((r) => r.test(p));
}
