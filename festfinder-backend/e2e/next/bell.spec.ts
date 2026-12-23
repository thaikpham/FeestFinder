import { expect, test, type Browser, type Page } from '@playwright/test';
import { signInWith, watch } from '../checks.ts';
import { ACCOUNTS } from './routes.ts';

/*
 * The floating notifications bell (ui/bell.tsx, ui/bell-sheet.tsx; owner, 2026-11-30): a round button
 * bottom-right for a signed-in person, its unread count in a badge, a sheet of the recent ones and
 * "Xem tất cả" to the app's inbox. These checks only read: they never open a notification or mark one
 * read, so the seeded account keeps its state for the other specs.
 */

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const bell = (page: Page) => page.locator('.kd-bell');
const bellButton = (page: Page) => page.locator('.kd-bell').getByRole('button').first();

/** A signed-in fan on the home page, the city set as the app's own tests do. */
async function fanOn(browser: Browser, opts: { viewport: { width: number; height: number }; phone?: boolean }) {
  const context = await browser.newContext(
    opts.phone
      ? { viewport: opts.viewport, userAgent: IPHONE, isMobile: true, hasTouch: true, serviceWorkers: 'block' }
      : { viewport: opts.viewport },
  );
  const page = await context.newPage();
  await page.addInitScript(() => { try { localStorage.setItem('ff_city', 'ho-chi-minh'); } catch { /* storage blocked */ } });
  await signInWith(page, ACCOUNTS.fan);
  const problems = watch(page);
  await page.goto('/');
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  await expect(bell(page)).toBeVisible();
  return { context, page, problems };
}

const unreadNow = async (page: Page) => (await (await page.request.get('/me/notifications?limit=1')).json()).unread as number;

test('a visitor who is not signed in has no bell', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(bell(page)).toHaveCount(0);
  await context.close();
});

test('the bell counts the unread notifications, opens the recent ones and returns focus on close', async ({ browser }) => {
  const { context, page, problems } = await fanOn(browser, { viewport: { width: 1280, height: 800 } });
  const unread = await unreadNow(page);
  if (unread > 0) {
    await expect(page.getByRole('button', { name: `Thông báo, ${unread} chưa đọc`, exact: true })).toBeVisible();
    await expect(bell(page).locator('.kd-num')).toHaveText(String(unread > 99 ? '99+' : unread));
  } else {
    await expect(page.getByRole('button', { name: 'Thông báo', exact: true })).toBeVisible();
    await expect(bell(page).locator('.kd-num')).toHaveCount(0);
  }

  await bellButton(page).click();
  const sheet = page.getByRole('dialog', { name: 'Thông báo', exact: true });
  await expect(sheet).toBeVisible();
  const { items } = await (await page.request.get('/me/notifications?limit=50')).json() as { items: unknown[] };
  if (items.length === 0) {
    await expect(sheet.getByText('Chưa có gì mới', { exact: true })).toBeVisible();
  } else {
    await expect(sheet.locator('a.kd-lrow')).toHaveCount(items.length);
  }
  await expect(sheet.getByRole('link', { name: 'Xem tất cả', exact: true })).toHaveAttribute('href', /\/app\/notifications$/);

  await sheet.getByRole('button', { name: 'Đóng', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await expect(bellButton(page)).toBeFocused();
  expect(problems).toEqual([]);
  await context.close();
});

test('on a phone the bell sits above the tab bar', async ({ browser }) => {
  const { context, page, problems } = await fanOn(browser, { viewport: { width: 320, height: 640 }, phone: true });
  const b = await bell(page).boundingBox();
  const tabs = await page.getByRole('navigation', { name: 'Chính', exact: true }).boundingBox();
  expect(b && tabs, 'the bell and the tab bar are on the page').toBeTruthy();
  expect(Math.round(b!.y + b!.height), 'the bell clears the tab bar').toBeLessThanOrEqual(Math.round(tabs!.y) + 1);
  expect(problems).toEqual([]);
  await context.close();
});
