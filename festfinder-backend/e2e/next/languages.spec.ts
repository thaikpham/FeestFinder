import { expect, test, type Page, type Request } from '@playwright/test';
import { langRedirect } from '../../../festfinder-web/src/kd/lang-pref.ts';
import { LANG_NAME } from '../../../festfinder-web/src/kd/copy/index.ts';
import { LANGS } from '../../../festfinder-web/src/kd/langs.ts';
import { watch } from '../checks.ts';

/*
 * Every language but Vietnamese and English (design v2 phase 10; twelve in all since 2026-12-16): every public page at ?lang=<it>, each its
 * own address for search engines, the site's lines in that language (English where a line has
 * none, and for what organisers write), dates the local way; the lines reach the browser only with
 * a page in that language.
 */

/** Opens a page and waits until it has hydrated and read the session. */
async function open(page: Page, path: string) {
  const problems = watch(page);
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  return problems;
}

test('a page names its twelve languages to search engines and arrives in its own', async ({ request }) => {
  const html = await (await request.get('/e/ravo?lang=th')).text();
  for (const l of LANGS) {
    expect(html).toMatch(new RegExp(`<link rel="alternate" hrefLang="${l}" href="http://localhost:\\d+/e/ravo${l === 'vi' ? '' : `\\?lang=${l}`}"`));
  }
  expect(html).toMatch(/<link rel="canonical" href="http:\/\/localhost:\d+\/e\/ravo\?lang=th"/);
  expect(html).toContain('<meta property="og:locale" content="th_TH"/>');
  expect(html).toContain('ราคา');
  const home = await (await request.get('/?lang=ja')).text();
  expect(home).toMatch(/<h1[^>]*>すべてのEDMナイトを、ひとつの地図に<\/h1>/);
  expect(home).toMatch(/<link rel="alternate" hrefLang="id" href="[^"]*\/\?lang=id"/);
  // A Vietnamese or English page carries none of the other languages' lines.
  for (const path of ['/e/ravo', '/e/ravo?lang=en']) expect(await (await request.get(path)).text()).not.toContain('ราคา');
  // The sitemap lists every page in every language.
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const l of LANGS.slice(1)) expect(sitemap).toMatch(new RegExp(`<loc>[^<]+/e/ravo\\?lang=${l}</loc>`));
  // The language as a folder of the address is the page with ?lang=.
  const moved = await request.get('/e/ravo/ja', { maxRedirects: 0 });
  expect(moved.status()).toBe(308);
  expect(moved.headers().location).toBe('/e/ravo?lang=ja');
});

/*
 * One city's list (/?city=<slug>, drawn on the server: festfinder-web/src/kd/web/list/city.tsx) is
 * the home page to search engines in every language: the same title, canonical and hreflang links.
 */
test("one city's list has the home page's head in every language", async ({ request }) => {
  /** The head's title, meta tags and canonical and alternate links, sorted: React may stream a tag (the font's size-adjust) before or after the rest. */
  const head = (html: string) => {
    const h = html.slice(0, html.indexOf('</head>'));
    return [...h.matchAll(/<title>[^<]*<\/title>|<meta\b[^>]*>|<link rel="(?:canonical|alternate)"[^>]*>/g)].map((m) => m[0]).sort();
  };
  for (const l of LANGS) {
    const q = l === 'vi' ? '' : `lang=${l}`;
    const home = await (await request.get(`/${q ? '?' + q : ''}`)).text();
    const city = await (await request.get(`/?city=ho-chi-minh${q ? '&' + q : ''}`)).text();
    expect(head(city), l).toEqual(head(home));
    expect(head(city).some((t) => t.startsWith('<link rel="canonical"')), l).toBe(true);
    expect(city, l).toContain(`lang="${l}"`);
  }
});

test('a Thai page reads Thai from the list to an event', async ({ page }) => {
  const problems = await open(page, '/?lang=th');
  await expect(page.getByRole('heading', { level: 1, name: 'ทุกค่ำคืน EDM บนแผนที่เดียว' })).toBeVisible();
  // A night in the list opens the event, in Thai.
  await page.locator('main a[href="/e/ravo?lang=th"]').first().click();
  await expect(page).toHaveURL(/\/e\/ravo\?lang=th$/);
  await expect(page.getByText('ราคา', { exact: true }).first()).toBeVisible();
  // What the organiser wrote stays as written; the API answers in English.
  await expect(page.getByRole('heading', { level: 1, name: 'Ravolution Music Festival' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('a Japanese event page writes its dates the Japanese way and brings its font', async ({ page }) => {
  const problems = await open(page, '/e/ravo?lang=ja');
  await expect(page.getByText('料金', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/\d{1,2}月\d{1,2}日/).first()).toBeVisible();
  await expect(page.locator('link[href="/fonts/noto-sans-jp.css"]')).toHaveCount(1);
  expect(problems).toEqual([]);
});

// The languages of 2026-12-16: each reads its own lines, weekdays and dates on the home page, an event, the directory and the blog's course.
const OWN = {
  zh: ['每一个 EDM 之夜，尽在一张地图', '星期六 9月19日', '学习曲风'],
  ko: ['모든 EDM 나이트를 한 지도에서', '토요일 9월 19일', '장르 배우기'],
  fr: ['Toutes les nuits EDM, sur une seule carte', 'samedi 19 sept.', 'Apprendre les genres'],
  de: ['Jede EDM-Nacht auf einer Karte', 'Samstag 19. Sept.', 'Die Genres lernen'],
  es: ['Todas las noches EDM, en un solo mapa', 'sábado 19 sept', 'Aprende los géneros'],
  nl: ['Elke EDM-nacht op één kaart', 'zaterdag 19 sep', 'Leer de genres'],
  ru: ['Все EDM-ночи на одной карте', 'суббота 19 сент.', 'Изучить жанры'],
};
for (const [lang, [home, day, course]] of Object.entries(OWN)) {
  test(`${lang}: the home page, an event and the blog's course read in their language, with no Japanese font`, async ({ page }) => {
    const problems = await open(page, `/?lang=${lang}`);
    await expect(page.getByRole('heading', { level: 1, name: home })).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);
    await page.goto(`/e/ravo?lang=${lang}`);
    await expect(page.getByText(day).first()).toBeVisible();
    await page.goto(`/blog?lang=${lang}`);
    await expect(page.getByRole('heading', { level: 2, name: course })).toBeVisible();
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    await expect(page.locator('link[href="/fonts/noto-sans-jp.css"]')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

test('a language in a path leads to the address that names it; one the site does not speak is no page', async ({ request }) => {
  for (const [path, to] of [['/zh', '/?lang=zh'], ['/a/ko', '/a?lang=ko'], ['/edm/de', '/blog?lang=de'], ['/blog/ko', '/blog?lang=ko'], ['/edm/techno/ru', '/edm/techno?lang=ru'], ['/blog/hoc/bass/fr', '/blog/hoc/bass?lang=fr'], ['/in/ha-noi/fr', '/?city=ha-noi&lang=fr']]) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(308);
    expect(res.headers().location, path).toBe(to);
  }
  for (const path of ['/e/ravo/xx', '/home/zh', '/a-all/ko', '/blog-all/ja']) expect((await request.get(path)).status(), path).toBe(404);
});

test('the Indonesian artist directory and about page', async ({ page }) => {
  const problems = await open(page, '/a?lang=id');
  await expect(page.getByText('Punya profil').first()).toBeVisible();
  await page.goto('/about?lang=id');
  await expect(page.getByRole('region', { name: 'FeestFinder dalam angka' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Satu tempat untuk tahu ada apa malam ini' })).toBeVisible();
  expect(problems).toEqual([]);
});

/** A person's browser: crawlers, previews and headless browsers are never moved (kd/lang-pref.ts). */
const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36';

test('a first visit reads English; the language a person picks is kept, and a shared link never moves them back', async ({ browser, baseURL }) => {
  // The rule itself, with production's first-visit language (this build's is Vietnamese: playwright.next.config.ts).
  const at = (path: string, search: string, cookie: 'vi' | 'en' | null, ua = CHROME) => langRedirect({ path, search, cookie, ua, fallback: 'en' })?.to ?? null;
  expect(at('/e/ravo', '', null)).toBe('/e/ravo?lang=en');
  expect(at('/', '?view=map', null)).toBe('/?view=map&lang=en');
  expect(at('/e/ravo', '?lang=th', null)).toBeNull();
  expect(at('/e/ravo', '?lang=en', 'vi')).toBe('/e/ravo');
  expect(at('/e/ravo', '', 'vi')).toBeNull();
  expect(at('/blog/some-post', '', 'en')).toBe('/blog/some-post?lang=en');
  expect(at('/blog', '?category=news', null)).toBe('/blog?category=news&lang=en');
  expect(at('/edm/techno', '?lang=en', 'vi')).toBe('/edm/techno');
  expect(at('/blog/hoc/goc-re', '', 'en')).toBe('/blog/hoc/goc-re?lang=en');
  expect(langRedirect({ path: '/edm/techno', search: '?setlang=en', cookie: 'vi', ua: CHROME })).toEqual({ to: '/edm/techno?lang=en', set: 'en' });
  expect(at('/e/ravo', '', null, 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')).toBeNull();
  for (const p of ['/studio', '/blog/new', '/console', '/e/ravo.md']) expect(at(p, '', null)).toBeNull();
  // A language link keeps the choice and opens the clean address, for anyone.
  expect(langRedirect({ path: '/e/ravo', search: '?setlang=vi&lang=en', cookie: 'en', ua: CHROME })).toEqual({ to: '/e/ravo', set: 'vi' });
  expect(langRedirect({ path: '/', search: '?view=map&setlang=en', cookie: null, ua: null })).toEqual({ to: '/?view=map&lang=en', set: 'en' });

  // In a browser: the language menu keeps the choice in the cookie the proxy reads.
  const ctx = await browser.newContext({ userAgent: CHROME, viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const problems = watch(page);
  const cookie = async () => (await ctx.cookies(baseURL)).find((c) => c.name === 'ff_lang')?.value;
  await page.goto('/e/ravo');
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  const bar = page.getByRole('banner');
  await bar.getByRole('button', { name: 'Ngôn ngữ: Tiếng Việt' }).click();
  await bar.getByRole('menuitemradio', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/e\/ravo\?lang=en$/);
  expect(await cookie()).toBe('en');
  // Every Vietnamese address now opens in English.
  await page.goto('/o/ravoent');
  await expect(page).toHaveURL(/\/o\/ravoent\?lang=en$/);
  // Back to Vietnamese: kept, even when someone shares an English link.
  await bar.getByRole('button', { name: 'Language: English' }).click();
  await bar.getByRole('menuitemradio', { name: 'Tiếng Việt' }).click();
  await expect(page).toHaveURL(/\/o\/ravoent$/);
  expect(await cookie()).toBe('vi');
  await page.goto('/e/ravo?lang=en');
  await expect(page).toHaveURL(/\/e\/ravo$/);
  // Every language is in the menu; the filters of an address come along (Japanese here).
  await page.goto('/?q=hozo');
  await bar.getByRole('button', { name: 'Ngôn ngữ: Tiếng Việt' }).click();
  for (const l of LANGS) await expect(bar.getByRole('menuitemradio', { name: LANG_NAME[l], exact: true })).toBeVisible();
  await expect(bar.getByRole('menuitemradio')).toHaveCount(LANGS.length);
  await expect(bar.getByRole('menuitemradio', { name: 'Tiếng Việt' })).toHaveAttribute('aria-checked', 'true');
  await bar.getByRole('menuitemradio', { name: '日本語' }).click();
  await expect(page).toHaveURL(/\/\?q=hozo&lang=ja$/);
  expect(await cookie()).toBe('ja');
  await expect(bar.getByRole('button', { name: '言語: 日本語' })).toBeVisible();
  expect(problems).toEqual([]);
  await ctx.close();
});

test('the router\'s prefetch is never moved to another language; a page load and a navigation still are', async ({ request, browser, baseURL }) => {
  const get = (path: string, headers: Record<string, string>) => request.get(path, { headers: { 'user-agent': CHROME, ...headers }, maxRedirects: 0 });
  const prefetch = { rsc: '1', 'next-router-prefetch': '1', 'next-router-segment-prefetch': '/_tree' };
  // Someone who reads English, and a link's path without its query (Next prefetches that too): no content, cached by nobody.
  let res = await get('/a?_rsc=abc12', { ...prefetch, cookie: 'ff_lang=en' });
  expect(res.status()).toBe(204);
  expect(res.headers()['cache-control']).toBe('private, no-store');
  expect(res.headers().location).toBeUndefined();
  expect(res.headers()['set-cookie']).toBeUndefined();
  // The same address navigated to (the router's request) or opened moves, without the router's _rsc.
  res = await get('/a?_rsc=abc12', { rsc: '1', cookie: 'ff_lang=en' });
  expect(res.status()).toBe(307);
  expect(res.headers().location).toBe('/a?lang=en');
  res = await get('/a', { cookie: 'ff_lang=en' });
  expect(res.status()).toBe(307);
  expect(res.headers().location).toBe('/a?lang=en');
  // Someone who chose Vietnamese and an English link: the prefetch is not moved, the click is, and a language link's prefetch keeps no choice.
  res = await get('/e/ravo?lang=en&_rsc=abc12', { ...prefetch, cookie: 'ff_lang=vi' });
  expect(res.status()).toBe(204);
  res = await get('/e/ravo?lang=en&_rsc=abc12', { rsc: '1', cookie: 'ff_lang=vi' });
  expect(res.status()).toBe(307);
  expect(res.headers().location).toBe('/e/ravo');
  res = await get('/e/ravo?setlang=en&_rsc=abc12', { ...prefetch, cookie: 'ff_lang=vi' });
  expect(res.status()).toBe(204);
  expect(res.headers()['set-cookie']).toBeUndefined();
  // A path the API answers still reaches it (without the router's headers and _rsc, which the proxy now sees).
  res = await get('/health?_rsc=abc12', prefetch);
  expect(res.status()).toBe(200);

  // In a browser that reads English: the tab bar's places are prefetched with and without their query,
  // none of them moved, every prefetch answered, and the page goes quiet.
  const ctx = await browser.newContext({ userAgent: CHROME, viewport: { width: 390, height: 844 } });
  await ctx.addCookies([{ name: 'ff_lang', value: 'en', url: baseURL! }]);
  const page = await ctx.newPage();
  const problems = watch(page);
  const moved: string[] = [];
  const empty: string[] = [];
  const pending = new Set<Request>();
  page.on('request', (r) => { if (r.headers()['next-router-prefetch']) pending.add(r); });
  page.on('requestfinished', (r) => pending.delete(r));
  page.on('requestfailed', (r) => pending.delete(r));
  page.on('response', (r) => {
    if (!r.request().headers()['next-router-prefetch']) return;
    if (r.status() === 307) moved.push(r.url());
    if (r.status() === 204) empty.push(new URL(r.url()).pathname);
  });
  await page.goto('/?lang=en');
  await expect(page.getByRole('heading', { level: 1, name: 'Every EDM night, on one map' })).toBeVisible();
  await expect.poll(() => empty).toContain('/blog');
  await expect.poll(() => pending.size).toBe(0);
  await page.waitForLoadState('networkidle', { timeout: 10_000 });
  expect(moved).toEqual([]);
  expect(page.url()).toMatch(/\/\?lang=en$/);
  expect(problems).toEqual([]);
  await ctx.close();
});

test("the skip link is in the page's own language in its HTML, and leads to its <main>", async ({ request }) => {
  const skip = (html: string) => [...html.matchAll(/<a href="#main" class="kd-skip"[^>]*>([^<]*)<\/a>/g)].map((m) => m[1]);
  for (const path of ['/?lang=en', '/e/ravo?lang=en', '/a?lang=en', '/o/ravoent?lang=en', '/blog?lang=en', '/about?lang=en']) {
    const html = await (await request.get(path)).text();
    expect(skip(html), path).toEqual(['Skip to content']);
    expect(html, path).toMatch(/<main id="main"/);
  }
  for (const path of ['/', '/e/ravo']) expect(skip(await (await request.get(path)).text()), path).toEqual(['Bỏ qua tới nội dung']);
});
