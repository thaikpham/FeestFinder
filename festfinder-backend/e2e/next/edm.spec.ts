import { expect, test, type Page } from '@playwright/test';
import { watch } from '../checks.ts';

/*
 * The EDM tree (owner, 2026-12-11; festfinder-web/src/kd/web/edm, GET /styles): fourteen branches
 * slowest first, each a page of its own with its sub-genres, and each leading to the home list
 * narrowed to it (?branch=), which names it on a chip whose × takes it off.
 */

async function open(page: Page, path: string) {
  const problems = watch(page);
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  return problems;
}

test.describe('the EDM tree', () => {
  test('arrives as HTML in every language, with its head, its branches and their JSON-LD', async ({ request }) => {
    const html = await (await request.get('/edm')).text();
    expect(html).toMatch(/<title>Cây EDM: 14 nhánh nhạc điện tử \| FeestFinder<\/title>/);
    expect(html).toMatch(/<h1[^>]*>Cây EDM<\/h1>/);
    expect(html).toMatch(/<link rel="alternate" hrefLang="th" href="http:\/\/localhost:\d+\/edm\?lang=th"/);
    expect(html).toContain('"@type":"DefinedTermSet"');
    expect(html).toContain('href="/edm/techno"');
    const en = await (await request.get('/edm?lang=en')).text();
    expect(en).toMatch(/<h1[^>]*>The EDM tree<\/h1>/);
    expect(en).toContain('href="/edm/techno?lang=en"');
    const ja = await (await request.get('/edm?lang=ja')).text();
    expect(ja).toMatch(/<h1[^>]*>EDMツリー<\/h1>/);
    expect((await request.get('/edm/polka')).status()).toBe(404);
  });

  test('climbs in tempo, and a branch leads to its page, its nights and back', async ({ page }) => {
    const problems = await open(page, '/edm');
    const branches = page.getByRole('list', { name: 'Các nhánh, từ chậm đến nhanh' });
    const names = await branches.getByRole('heading', { level: 2 }).allTextContents();
    expect(names).toHaveLength(14);
    expect(names[0]).toBe('Downtempo, ambient & IDM');
    expect(names[13]).toBe('Drum & bass');

    // The row's link (its heading inside), not the style chip of the same name under it.
    await branches.getByRole('link').filter({ has: page.getByRole('heading', { name: 'Techno', exact: true }) }).click();
    await expect(page).toHaveURL(/\/edm\/techno$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Techno');
    await expect(page.getByText('125–150 BPM')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Đường dẫn' }).getByRole('link', { name: 'Cây EDM' })).toHaveAttribute('href', '/edm');
    const subs = page.getByRole('region', { name: 'Sub-genre' });
    await expect(subs.getByRole('heading', { name: 'Schranz' })).toBeVisible();
    // A sub-genre that is a style of its own leads to that style's nights; one that is not is no link.
    await expect(subs.getByRole('link', { name: /^Hard Techno/ })).toHaveAttribute('href', '/?style=hard-techno');
    await expect(subs.getByRole('link', { name: /^Detroit Techno/ })).toHaveCount(0);

    const see = page.getByRole('link', { name: /^Xem \d+ đêm$/ });
    await expect(see).toHaveAttribute('href', '/?branch=techno');
    await see.click();
    await expect(page).toHaveURL(/\/\?branch=techno$/);
    // The chip over the map names the branch; its × takes it off in place (the home page as a map, 2026-12-11).
    const chip = page.getByRole('button', { name: 'Techno Bỏ lọc' });
    await chip.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: 'Techno Bỏ lọc' })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('a branch with no style of its own lists nothing and says so', async ({ page }) => {
    const problems = await open(page, '/edm/downtempo');
    await expect(page.getByText('Chưa có đêm sắp tới')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Xem \d+ đêm$/ })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Sub-genre' }).getByRole('heading', { name: 'Trip Hop' })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
