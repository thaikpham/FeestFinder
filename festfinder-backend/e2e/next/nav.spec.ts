import { expect, test, type Page, type Request } from '@playwright/test';
import { signInWith, watch } from '../checks.ts';
import { ACCOUNTS, ROUTES } from './routes.ts';

/*
 * One frame for the public site (design v2 phase 1, artboard 03 of the design review): on a
 * computer one bar with five places, the search and "Đăng sự kiện"; on a phone the tab bar on every
 * public screen; Đã lưu and Tôi at most two taps from anywhere; every logo a link home; the
 * breadcrumbs of a detail page without the EDM level.
 */

async function open(page: Page, path: string) {
  const problems = watch(page);
  await page.goto(path);
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  return problems;
}

test('a computer: the tab bar\'s places on top (owner, 2026-10-21), the search, the languages, "Đăng sự kiện"; no styles menu', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems = await open(page, '/');
  const nav = page.getByRole('navigation', { name: 'Chính' });
  // The same places, order and icons as the phone's tab bar; "Tôi" is the account menu at the end. The map is the home page (owner, 2026-12-11).
  await expect(nav.getByRole('link')).toHaveText(['Bản đồ', 'Blog', 'Đã lưu']);
  await expect(nav.getByRole('link', { name: 'Bản đồ' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('banner').getByRole('button', { name: 'Dòng nhạc' })).toHaveCount(0);
  await expect(page.getByRole('banner').getByRole('link', { name: 'Đăng sự kiện' })).toHaveAttribute('href', '/studio/new');
  // The language switch is one button, the page's language; it opens the five (owner, 2026-12-16). Escape closes it and gives the focus back.
  const language = page.getByRole('banner').getByRole('button', { name: 'Ngôn ngữ: Tiếng Việt' });
  await language.press('ArrowDown');
  await expect(page.getByRole('menu', { name: 'Ngôn ngữ' }).getByRole('menuitemradio')).toHaveCount(12);
  await expect(page.getByRole('menuitemradio', { name: 'Tiếng Việt' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu', { name: 'Ngôn ngữ' })).toHaveCount(0);
  await expect(language).toBeFocused();
  // No tab bar on a computer (its "Tôi" tab is the account menu here).
  await expect(page.getByRole('navigation', { name: 'Chính' }).getByRole('link', { name: 'Tôi' })).toBeHidden();
  // Between 900 and 1200px the field is an icon that opens the search sheet; ⌘K / Ctrl+K opens it too.
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Tìm kiếm' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('a phone: the four places in the tab bar on every public screen; the bar on top keeps the logo and the search, "Đăng sự kiện" is in "Tôi"', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const missing: string[] = [];
  // The kit is the parts' catalogue, not a page of the site.
  for (const path of ROUTES.visitor.filter((p) => p !== '/kit')) {
    await open(page, path);
    const tabs = page.getByRole('navigation', { name: 'Chính' });
    for (const name of ['Bản đồ', 'Blog', 'Đã lưu', 'Tôi']) {
      if (!(await tabs.getByText(name, { exact: true }).isVisible())) missing.push(`${path}: ${name}`);
    }
    // They share the whole width: no empty column at the end.
    const last = (await tabs.getByRole('link', { name: 'Tôi', exact: true }).boundingBox())!;
    if (last.x + last.width < 380) missing.push(`${path}: the tabs stop at ${Math.round(last.x + last.width)}px of 390`);
    // Search left the tab bar for the top (design v2 phase 12, owner 2026-10-18).
    if (await tabs.getByText('Tìm', { exact: true }).count()) missing.push(`${path}: Tìm in the tab bar`);
    if (!(await page.getByRole('banner').getByRole('button', { name: 'Tìm kiếm' }).isVisible())) missing.push(`${path}: search on top`);
    // The top is the newcomer's on a phone (owner, 2026-10-18): "Đăng sự kiện" lives in "Tôi".
    if (await page.getByRole('banner').getByRole('link', { name: 'Đăng sự kiện' }).isVisible()) missing.push(`${path}: Đăng sự kiện on top`);
  }
  expect(missing, missing.join('\n')).toEqual([]);
});

test('Đã lưu and Tôi are at most two taps from any page on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInWith(page, ACCOUNTS.fan);
  await open(page, '/e/ravo');
  const tabs = page.getByRole('navigation', { name: 'Chính' });
  // Đã lưu: one tap.
  await tabs.getByRole('link', { name: 'Đã lưu' }).click();
  await expect(page).toHaveURL(/\/saved$/);
  await expect(tabs.getByRole('link', { name: 'Đã lưu' })).toHaveAttribute('aria-current', 'page');
  // Tôi: the hub on /profile; FeestFinder sells no tickets, so there is no "Vé của tôi".
  await tabs.getByRole('link', { name: 'Tôi' }).click();
  await expect(page).toHaveURL(/\/profile$/);
  const hub = page.getByRole('navigation', { name: 'Tôi' });
  await expect(hub.getByRole('link', { name: /^Vé của tôi/ })).toHaveCount(0);
  // The hub holds the workspaces, the language and signing out too.
  await expect(hub.getByRole('link', { name: /^Người tham dự/ })).toBeVisible();
  await expect(hub.getByRole('link', { name: /^Ngôn ngữ/ })).toHaveAttribute('href', '/profile?setlang=en');
  await expect(hub.getByRole('button', { name: 'Đăng xuất' })).toBeVisible();
});

test('every logo is a link home; a detail page’s breadcrumbs skip the EDM level', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '/e/ravo');
  const logos = page.getByRole('link', { name: 'FeestFinder, trang chủ' });
  await expect(logos).toHaveCount(1);
  for (const logo of await logos.all()) await expect(logo).toHaveAttribute('href', '/');
  const crumbs = page.getByRole('navigation', { name: 'Đường dẫn' });
  await expect(crumbs.getByRole('link')).toHaveText([/^Sự kiện ở /]);
  await expect(crumbs.getByText('EDM', { exact: true })).toHaveCount(0);
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Ravolution Music Festival');
});

test('the back offices: the logo leads home and the switcher to the other workspaces', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await signInWith(page, ACCOUNTS.organizer);
  await open(page, '/studio');
  const rail = page.getByRole('navigation', { name: 'Studio' });
  await expect(rail.getByRole('link', { name: 'FeestFinder, trang chủ' })).toHaveAttribute('href', '/');
  await rail.getByRole('button', { name: /Không gian/ }).click();
  const menu = page.getByRole('menu', { name: 'Không gian làm việc' });
  await expect(menu.getByRole('menuitemradio', { name: 'Nhà tổ chức' })).toHaveAttribute('aria-checked', 'true');
  await expect(menu.getByRole('menuitem', { name: 'Người tham dự' })).toHaveAttribute('href', '/');
});

test('a phone: scrolling down hides the frame, scrolling up brings it back (ui/immersive.tsx)', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  // The frame stays still under automation; this check is a person.
  await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  const page = await ctx.newPage();
  const problems = await open(page, '/');
  const away = page.locator('html[data-chrome-away]');
  await page.mouse.wheel(0, 600);
  await expect(away).toHaveCount(1);
  await expect.poll(async () => (await page.getByRole('banner').boundingBox())?.y ?? 0).toBeLessThan(-40);
  await page.mouse.wheel(0, -200);
  await expect(away).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Chính' }).getByText('Đã lưu', { exact: true })).toBeInViewport();
  expect(problems).toEqual([]);
  await ctx.close();
});

test('a computer too: scrolling down slides the nav away, scrolling up brings it back, and the timeline’s date rises with it (owner, 2026-12-11)', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  const page = await ctx.newPage();
  const problems = await open(page, '/');
  const banner = page.getByRole('banner');
  // Into the first day's nights, past the map that fills the first screen.
  const first = (await page.locator('.kd-tl-date').first().boundingBox())!;
  await page.mouse.wheel(0, first.y + 40);
  await expect(page.locator('html[data-chrome-away]')).toHaveCount(1);
  await expect.poll(async () => (await banner.boundingBox())?.y ?? 0).toBeLessThan(-40);
  // The sticky date of the day in view sits near the top, where the nav was.
  await expect.poll(() => page.locator('.kd-tl-date').evaluateAll((ds) => ds.some((d) => Math.round(d.getBoundingClientRect().top) === 20))).toBe(true);
  await page.mouse.wheel(0, -200);
  await expect(page.locator('html[data-chrome-away]')).toHaveCount(0);
  await expect.poll(async () => (await banner.boundingBox())?.y ?? -1).toBe(0);
  // A focus inside the nav keeps it on screen.
  await page.mouse.wheel(0, 600);
  await expect(page.locator('html[data-chrome-away]')).toHaveCount(1);
  await banner.getByRole('link', { name: 'Blog' }).focus();
  await expect.poll(async () => (await banner.boundingBox())?.y ?? -1).toBe(0);
  expect(problems).toEqual([]);
  await ctx.close();
});

test('a link prefetches its page once someone reaches for it; only the places as soon as they are in sight (owner, 2026-10-22)', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await ctx.newPage();
  const problems = watch(page);
  /** The addresses the router prefetched, without its _rsc, and the prefetches not answered yet. */
  const prefetched: string[] = [];
  const pending = new Set<Request>();
  page.on('request', (r) => {
    if (!r.headers()['next-router-prefetch']) return;
    pending.add(r);
    const u = new URL(r.url());
    u.searchParams.delete('_rsc');
    prefetched.push(u.pathname + u.search);
  });
  page.on('requestfinished', (r) => pending.delete(r));
  page.on('requestfailed', (r) => pending.delete(r));
  const settled = async () => { await expect.poll(() => [...pending].map((r) => r.url())).toEqual([]); await page.waitForTimeout(300); };
  const pathOf = (a: string) => new URL(a, 'http://x').pathname;
  await page.goto('/?lang=en');
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  // On a phone the places are the tab bar (Bản đồ reloads the home page, so it is a plain link), prefetched
  // with and without their query; nothing else, not one card.
  await expect.poll(() => prefetched).toContain('/blog?lang=en');
  await settled();
  expect(prefetched.filter((p) => !['/blog', '/saved', '/profile'].includes(pathOf(p)))).toEqual([]);

  // A pointer over a night in a day's sheet (a phone's calendar, on the same home page: reloading it would leave the
  // first load's prefetches unanswered): that one page, once (and its path without the query, as Next does).
  await page.locator('section[aria-labelledby="cal-h"] td:has(a) button').first().tap();
  const first = page.getByRole('dialog').getByRole('link').first();
  const href = (await first.getAttribute('href'))!;
  expect(href).toMatch(/^\/e\/[^?]+\?lang=en$/);
  prefetched.length = 0;
  await first.hover();
  await expect.poll(() => prefetched).toContain(href);
  await settled();
  expect(prefetched.filter((p) => p === href)).toHaveLength(1);
  expect(new Set(prefetched.map(pathOf))).toEqual(new Set([pathOf(href)]));
  const once = prefetched.length;
  await page.mouse.move(0, 0);
  await first.hover();
  await settled();
  expect(prefetched).toHaveLength(once);

  // A tap opens the night's card, and its link the page.
  await first.tap();
  await page.getByRole('dialog').getByRole('link', { name: 'See details' }).tap();
  await expect(page).toHaveURL((u) => u.pathname + u.search === href);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  // Focus (a keyboard) reaches for a page too: an event's organiser (a page of its own kind: Next
  // fetches nothing more for a second event, whose route it already knows).
  // (A full load: what the last page left in flight is not this page's.)
  prefetched.length = 0;
  pending.clear();
  await page.goto('/e/ravo?lang=en');
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  const org = page.locator('a[href="/o/ravoent?lang=en"]').first();
  await expect.poll(() => prefetched).toContain('/blog?lang=en');
  await settled();
  expect(prefetched).not.toContain('/o/ravoent?lang=en');
  await org.focus();
  await expect.poll(() => prefetched).toContain('/o/ravoent?lang=en');
  expect(problems).toEqual([]);
  await ctx.close();
});
