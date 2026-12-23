import { expect, test, type Page } from '@playwright/test';
import { watch } from '../checks.ts';

/*
 * The EDM tree (owner, 2026-12-11; festfinder-web/src/kd/web/edm, GET /styles): fourteen branches
 * in one drawing at the head of the blog (2026-12-23: the sound map and the family tree became one;
 * /edm leads there), each a page of its own with its sub-genres, a lesson of the course beside the
 * tree (learn.spec.ts), and each leading to the home list narrowed to it (?branch=), which names it
 * on a chip whose × takes it off.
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
    const html = await (await request.get('/blog')).text();
    expect(html).toMatch(/<title>Nhạc điện tử: học các dòng nhạc, [^<]+ \| FeestFinder<\/title>/);
    expect(html).toMatch(/<h1[^>]*>Nhạc điện tử: [^<]+<\/h1>/);
    expect(html).toMatch(/<link rel="alternate" hrefLang="th" href="http:\/\/localhost:\d+\/blog\?lang=th"/);
    expect(html).toContain('"@type":"DefinedTermSet"');
    expect(html).toContain('href="/edm/techno"');
    const en = await (await request.get('/blog?lang=en')).text();
    expect(en).toMatch(/<h2[^>]*>The EDM tree<\/h2>/);
    expect(en).toContain('href="/edm/techno?lang=en"');
    const ja = await (await request.get('/blog?lang=ja')).text();
    expect(ja).toMatch(/<h2[^>]*>EDMツリー<\/h2>/);
    expect(ja).toContain('href="/edm/techno?lang=ja"');
    // The tree's own address leads to the blog, its language kept.
    for (const [from, to] of [['/edm', '/blog'], ['/edm?lang=th', '/blog?lang=th'], ['/edm/ja', '/blog?lang=ja']]) {
      const r = await request.get(from, { maxRedirects: 0 });
      expect([r.status(), r.headers().location.replace(/^https?:\/\/[^/]+/, '')], from).toEqual([308, to]);
    }
    expect((await request.get('/edm/polka')).status()).toBe(404);
  });

  test('a branch leads to its page, its nights and back', async ({ page }) => {
    const problems = await open(page, '/blog');
    await page.getByRole('region', { name: 'Cây EDM' }).getByRole('link', { name: /^Techno / }).click();
    await expect(page).toHaveURL(/\/edm\/techno$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Techno');
    await expect(page.getByText('125–150 BPM')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Đường dẫn' }).getByRole('link', { name: 'Cây EDM' })).toHaveAttribute('href', '/blog');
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

  test('draws the tree on the server, one row a branch, its lines from the genres it grew out of', async ({ page, request }) => {
    const html = await (await request.get('/blog')).text();
    expect(html).toMatch(/<h2[^>]*>Cây EDM<\/h2>/);

    const problems = await open(page, '/blog');
    const tree = page.getByRole('region', { name: 'Cây EDM' });
    // The oldest on top, a decade after a decade.
    expect(await tree.getByRole('heading', { level: 3 }).allTextContents()).toEqual(['1970s', '1980s', '1990s', '2000s', '2010s']);
    const links = tree.getByRole('link');
    await expect(links).toHaveCount(14);
    await expect(links.first()).toHaveAttribute('href', '/edm/downtempo');
    await expect(links.last()).toHaveAttribute('href', '/edm/future-bass');
    await expect(tree.getByRole('link', { name: 'Drum & bass Jungle, London sinh ra từ Electro' })).toHaveAttribute('href', '/edm/drum-and-bass');
    // Every line into a genre is drawn: house and techno into trance; it starts nowhere for the oldest.
    const row = (key: string) => tree.locator(`.kd-tree-row:has(a[href="/edm/${key}"])`);
    await expect(row('trance').locator('> svg path')).toHaveCount(2);
    await expect(row('downtempo').locator('> svg')).toHaveCount(0);
    // Reaching a row lights the lines it came by.
    const stroke = () => row('trance').locator('> svg path').first().evaluate((el) => getComputedStyle(el).strokeWidth);
    expect(await stroke()).toBe('1.5px');
    await tree.getByRole('link', { name: /^Trance / }).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect(await stroke()).toBe('2.5px');

    // On a phone all fourteen fit the first screen, between the bars, the browser's own bars open or not (owner, 2026-12-23).
    await expect(page.getByRole('heading', { level: 1, name: /^Nhạc điện tử: / })).toHaveCount(1);
    for (const [width, height] of [[390, 844], [390, 664], [360, 640]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => scrollTo(0, 0));
      const [last, bar] = [await links.last().boundingBox(), await page.locator('.kd-tabbar').boundingBox()];
      expect(last!.y + last!.height, `${width}×${height}`).toBeLessThanOrEqual(bar!.y);
    }
    // How a point plays its branch's classic: anthem.spec.ts.
    expect(problems).toEqual([]);
  });

  test('the tree and the course come first, then the posts, and a link to a category opens on the posts', async ({ page }) => {
    const top = (name: string) => page.getByRole('region', { name, exact: true }).evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const postsTop = () => page.locator('#posts').evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await open(page, '/blog');
    expect(await top('Cây EDM')).toBe(await top('Học các dòng nhạc'));
    expect(await postsTop()).toBeGreaterThan(await top('Học các dòng nhạc'));
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await top('Học các dòng nhạc')).toBeGreaterThan(await top('Cây EDM'));
    expect(await postsTop()).toBeGreaterThan(await top('Học các dòng nhạc'));
    await open(page, '/blog?category=news');
    await expect(page.getByRole('tab', { name: /^Tin tức/ })).toBeInViewport();
    expect(problems).toEqual([]);
  });

  test('a branch page ends with two branches to try next, its kin', async ({ page }) => {
    const problems = await open(page, '/edm/dubstep');
    const next = page.getByRole('region', { name: 'Nếu bạn thích Dubstep, thử' });
    // Its child and the nearer of its parents.
    expect(await next.getByRole('heading', { level: 3 }).allTextContents()).toEqual(['Future bass, trap & pop EDM', 'Drum & bass']);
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
