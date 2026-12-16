import { expect, test, type Page } from '@playwright/test';
import { watch } from '../checks.ts';

/*
 * The EDM tree (owner, 2026-12-11; festfinder-web/src/kd/web/edm, GET /styles): fourteen branches
 * at the head of the blog (2026-12-16: a landing page, the sound map and the family tree over the
 * posts, /edm leading there), each a page of its own with its sub-genres, and each leading to the home list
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
    const html = await (await request.get('/blog')).text();
    expect(html).toMatch(/<title>Nhạc điện tử: bản đồ âm thanh, [^<]+ \| FeestFinder<\/title>/);
    expect(html).toMatch(/<h1[^>]*>Blog<\/h1>/);
    expect(html).toMatch(/<link rel="alternate" hrefLang="th" href="http:\/\/localhost:\d+\/blog\?lang=th"/);
    expect(html).toContain('"@type":"DefinedTermSet"');
    expect(html).toContain('href="/edm/techno"');
    const en = await (await request.get('/blog?lang=en')).text();
    expect(en).toMatch(/<h2[^>]*>Sound map<\/h2>/);
    expect(en).toContain('href="/edm/techno?lang=en"');
    const ja = await (await request.get('/blog?lang=ja')).text();
    expect(ja).toMatch(/<h2[^>]*>サウンドマップ<\/h2>/);
    expect(ja).toContain('href="/edm/techno?lang=ja"');
    // The tree's own address leads to the blog, its language kept.
    for (const [from, to] of [['/edm', '/blog'], ['/edm?lang=th', '/blog?lang=th'], ['/edm/ja', '/blog?lang=ja']]) {
      const r = await request.get(from, { maxRedirects: 0 });
      expect([r.status(), r.headers().location.replace(/^https?:\/\/[^/]+/, '')], from).toEqual([308, to]);
    }
    expect((await request.get('/edm/polka')).status()).toBe(404);
  });

  test('climbs in tempo, and a branch leads to its page, its nights and back', async ({ page }) => {
    const problems = await open(page, '/blog');
    const branches = page.getByRole('list', { name: 'Các nhánh, từ chậm đến nhanh' });
    const names = await branches.getByRole('heading', { level: 3 }).allTextContents();
    expect(names).toHaveLength(14);
    expect(names[0]).toBe('Downtempo, ambient & IDM');
    expect(names[13]).toBe('Drum & bass');

    await branches.getByRole('link').filter({ has: page.getByRole('heading', { name: 'Techno', exact: true }) }).click();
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

  test('draws the sound map and the family tree on the server, each branch a way in', async ({ page, request }) => {
    const html = await (await request.get('/blog')).text();
    expect(html).toMatch(/<h2[^>]*>Bản đồ âm thanh<\/h2>/);
    expect(html).toMatch(/<h2[^>]*>Phả hệ<\/h2>/);

    await page.route('https://www.youtube-nocookie.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title>' }));
    const problems = await open(page, '/blog');
    const map = page.getByRole('region', { name: 'Bản đồ âm thanh' });
    // The most explosive on top, the calmest at the foot; one tempo, two heights.
    const names = await map.getByRole('listitem').getByRole('link').allTextContents();
    expect(names).toHaveLength(14);
    expect([names[0], names[13]]).toEqual(['Hardcore', 'Downtempo']);
    expect(names.indexOf('Trance')).toBeLessThan(names.indexOf('Techno'));
    await expect(map.getByRole('link', { name: 'Techno', exact: true })).toHaveAttribute('href', '/edm/techno');

    // A point plays its branch's classic, one at a time, and the player covers no name.
    await expect(map.locator('iframe')).toHaveCount(0);
    await map.getByRole('button', { name: 'Nghe thử Techno: The Bells' }).click();
    await expect(map.locator('iframe[src*="/embed/S-BlgAQ7uRQ"]')).toBeVisible();
    await map.getByRole('button', { name: /^Nghe thử Trance:/ }).click();
    await expect(map.locator('iframe')).toHaveCount(1);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const covered = await map.evaluate((el) => {
        const p = el.querySelector('iframe')!.getBoundingClientRect();
        return [...el.querySelectorAll('li a')].filter((a) => {
          const r = a.getBoundingClientRect();
          return r.right > p.left && r.left < p.right && r.bottom > p.top && r.top < p.bottom;
        }).map((a) => a.textContent);
      });
      expect(covered, `${width}px`).toEqual([]);
    }

    const family = page.getByRole('region', { name: 'Phả hệ' });
    expect(await family.getByRole('heading', { level: 3 }).allTextContents()).toEqual(['1970s', '1980s', '1990s', '2000s', '2010s']);
    const jungle = family.getByRole('link', { name: 'Jungle London Drum & bass, sinh ra từ Electro' });
    await expect(jungle).toHaveAttribute('href', '/edm/drum-and-bass');
    await expect(family.getByRole('link')).toHaveCount(14);
    // Every line into a genre is drawn: house and techno into trance.
    await expect(family.getByRole('listitem').filter({ has: page.locator('a[href="/edm/trance"]') }).last().locator('path')).toHaveCount(2);
    expect(problems).toEqual([]);
  });

  test('the blog’s drawings come first, then its posts, and a link to a category opens on the posts', async ({ page }) => {
    const top = (name: string) => page.getByRole('region', { name }).evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const posts = page.locator('#posts');
    const postsTop = () => posts.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await open(page, '/blog');
    expect(await top('Bản đồ âm thanh')).toBe(await top('Phả hệ'));
    expect(await postsTop()).toBeGreaterThan(await top('Phả hệ'));
    expect(await top('Các nhánh, từ chậm đến nhanh')).toBeGreaterThan(await postsTop());
    // A phone reaches the posts right after the map; the family tree follows them.
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await postsTop()).toBeGreaterThan(await top('Bản đồ âm thanh'));
    expect(await postsTop()).toBeLessThan(await top('Phả hệ'));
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
