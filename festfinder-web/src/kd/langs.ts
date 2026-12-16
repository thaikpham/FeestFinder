/**
 * The site's languages, in the order the menus list them (owner, 2026-12-16: twelve). The one list:
 * the copy, the proxy's rule (lang-pref.ts), the rewrites (next.config.ts), the checks and the
 * sitemap all read it. A new language is a code here, its name, locale and flag, and its lines in
 * copy/lines/<code>.ts. Pure, with no imports: the config and the screen checks load it as it is.
 */
export const LANGS = ['vi', 'en', 'zh', 'ko', 'ja', 'th', 'id', 'fr', 'de', 'es', 'nl', 'ru'] as const;
export type Lang = (typeof LANGS)[number];
/** The languages whose lines live in copy/lines: every one but Vietnamese and English, which each `{en, vi}` pair carries. */
export type LineLang = Exclude<Lang, 'vi' | 'en'>;
export const isLang = (v: unknown): v is Lang => (LANGS as readonly string[]).includes(v as string);
export const LINE_LANGS = LANGS.slice(2) as unknown as readonly LineLang[];
/** "zh|ko|…" for a pattern: the languages in a [lang] folder of their own. */
export const LINE_CODES = LINE_LANGS.join('|');
/** "en|zh|ko|…": every language an address names (Vietnamese is the address without `?lang=`). */
export const ASKED_CODES = 'en|' + LINE_CODES;
