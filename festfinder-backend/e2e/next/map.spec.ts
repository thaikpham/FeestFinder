import { expect, test, type Page } from '@playwright/test';
import { closest } from '../../../festfinder-web/src/kd/map/closest.ts';
import { measured, watch } from '../checks.ts';

/*
 * The home page (festfinder-web/src/kd/web/list HomePage, owner 2026-12-11: the map is the home page;
 * /list and /map redirect here): the map of every coming night, as tall as the first screen, the
 * week strip on its bottom edge, the timeline of the same nights (#nights) and the month's calendar.
 * ?q= and ?style= narrow what they show (read on the client). The demo clock is 2026-09-14 10:00.
 */

async function open(page: Page, path: string) {
  const problems = watch(page);
  await page.goto(path);
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  return problems;
}

test.describe('the home page: the map, the timeline and the calendar', () => {
  const cal = (page: Page) => page.locator('section[aria-labelledby="cal-h"]');
  const chips = (page: Page) => cal(page).locator('table a[href^="/e/"]');
  /** A night's stamps in the month, by the name they are read by (its time and title). */
  const night = (page: Page, name: string) => cal(page).locator('table').getByRole('link', { name: new RegExp(name) });
  /** The timeline; the chips over the map choose what it shows. */
  const list = (page: Page) => page.locator('section#nights');
  /** Its nights' links, one a night. */
  const rows = (page: Page) => list(page).locator('a.kd-tl-link');
  const chip = (page: Page, name: RegExp) => page.getByRole('region', { name: 'Bản đồ sự kiện' }).getByRole('button', { name });

  test('the map holds its place before it loads, then frames the pins; the calendar arrives in the HTML', async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    // The calendar's chips are the events' links before any script runs (the demo clock is 2026-09-14).
    expect(html).toContain('href="/e/ravo-warmup"');
    expect(html).toContain('href="/e/hozo"');
    const problems = await open(page, '/');
    const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
    expect((await map.boundingBox())!.height).toBeGreaterThan(300);
    await expect(map.locator('.maplibregl-marker').first()).toBeAttached({ timeout: 15_000 });
    await expect(page.getByRole('group', { name: 'Chế độ xem' })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('the title is read, not shown, and the nav names the map for the home page, no "Sự kiện" left', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const problems = await open(page, '/a');
    const nav = page.getByRole('navigation', { name: 'Chính' });
    await expect(nav.getByRole('link', { name: 'Sự kiện' })).toHaveCount(0);
    await nav.getByRole('link', { name: 'Bản đồ' }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
    const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
    // The room is the map's (owner, 2026-12-16); a city's page shows its own name.
    const title = map.getByRole('heading', { level: 1, name: 'Mọi đêm EDM, trên một bản đồ' });
    expect((await title.boundingBox())!.width).toBeLessThanOrEqual(1);
    await expect(nav.getByRole('link', { name: 'Bản đồ' })).toHaveAttribute('aria-current', 'page');
    expect(problems).toEqual([]);
  });

  test('the map’s old address leads here with its query, in its language', async ({ page }) => {
    for (const [from, to] of [['/map', '/'], ['/map?lang=en', '/?lang=en'], ['/map/en', '/?lang=en'], ['/map?q=hozo', '/?q=hozo'], ['/app/map', '/']]) {
      const moved = await page.request.get(from, { maxRedirects: 0 });
      expect(moved.status(), from).toBe(308);
      expect(moved.headers().location, from).toBe(to);
    }
  });

  test('a city’s page is its nights with no highlight, and its title names the city', async ({ page }) => {
    const problems = await open(page, '/?city=ho-chi-minh');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Đêm EDM ở TP\.HCM$/);
    await expect(page.locator('[data-surface]')).toHaveCount(0);
    await expect(rows(page).first()).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('the banner slot holds an ad, or the way to book one', async ({ page }) => {
    const problems = await open(page, '/');
    await expect(page.getByRole('complementary').or(page.getByText('Quảng cáo ở đây')).first()).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('a festival fills every day it spans; prev, next and Today move the month', async ({ page }) => {
    const problems = await open(page, '/');
    const title = cal(page).locator('#cal-h');
    const september = await title.textContent();
    // HOZO Super Fest runs 18–20 September: one chip a day.
    await expect(night(page, 'HOZO Super Fest')).toHaveCount(3);
    await cal(page).getByRole('button', { name: 'Tháng sau' }).click();
    await expect(title).not.toHaveText(september!);
    await expect(night(page, 'HOZO Super Fest')).toHaveCount(0);
    await cal(page).getByRole('button', { name: 'Tháng trước' }).click();
    await cal(page).getByRole('button', { name: 'Tháng trước' }).click();
    await cal(page).getByRole('button', { name: 'Hôm nay' }).click();
    await expect(title).toHaveText(september!);
    expect(problems).toEqual([]);
  });

  test('a chip opens the night beside it, with its page and Google Calendar', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await open(page, '/');
    await night(page, 'Ravolution Warm-up').click();
    const card = page.getByRole('dialog', { name: /Ravolution Warm-up/ });
    await expect(card).toBeVisible();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(card.getByRole('link', { name: 'Xem chi tiết' })).toHaveAttribute('href', '/e/ravo-warmup');
    await expect(card.getByRole('link', { name: 'Thêm lịch' })).toHaveAttribute('href', /^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE/);
    await page.keyboard.press('Escape');
    await expect(card).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('a night opened from the home page is counted by where it was opened: the first step of the funnel', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const sent = await measured(page);
    const opened: { slug: string; surface: string }[] = [];
    /** One more opening, and only one, since the last check. */
    const counted = async (slug: string, surface: string) => {
      opened.push({ slug, surface });
      await expect.poll(() => sent('card_open', 'slug', 'surface')).toEqual(opened);
    };
    const here = () => decodeURIComponent(new URL(page.url()).pathname.slice(3));

    await open(page, '/');
    await rows(page).first().click();
    await expect(page).toHaveURL(/\/e\//);
    await counted(here(), 'timeline');

    // A stamp opens its card, which is not the page yet; the card's button is.
    await open(page, '/');
    await night(page, 'Ravolution Warm-up').click();
    await page.getByRole('dialog', { name: /Ravolution Warm-up/ }).getByRole('link', { name: 'Xem chi tiết' }).click();
    await expect(page).toHaveURL(/\/e\/ravo-warmup$/);
    await counted('ravo-warmup', 'calendar');

    await open(page, '/');
    await list(page).getByRole('button', { name: /HOZO Super Fest/ }).first().click();
    await page.getByRole('region', { name: 'Bản đồ sự kiện' }).getByRole('link', { name: 'Xem chi tiết' }).click({ timeout: 15_000 });
    await expect(page).toHaveURL(/\/e\/hozo$/);
    await counted('hozo', 'map');
  });

  test('the card’s "Thêm lịch" takes all the listing says to Google Calendar', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await open(page, '/');
    const ev = await (await page.request.get('/events/ravo-warmup')).json();
    await night(page, 'Ravolution Warm-up').click();
    const link = page.getByRole('dialog', { name: /Ravolution Warm-up/ }).getByRole('link', { name: 'Thêm lịch' });
    const field = async (key: string) => new URL((await link.getAttribute('href'))!).searchParams.get(key) ?? '';
    // The event's own answer brings what a stamp does not carry.
    await expect.poll(() => field('details')).toContain('DJ Mie, Trần Duy, SlimV');
    expect(await field('text')).toBe(ev.title);
    expect(await field('location')).toContain(ev.venue.address);
    for (const said of ['350.000', '18+', '/go/ravo-warmup', '/e/ravo-warmup']) expect(await field('details')).toContain(said);
    expect(problems).toEqual([]);
  });

  test('a perpetual calendar: every day its lunar date and holiday, its almanac, and any month from 1900 to 2100', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await open(page, '/');
    // September 2026: lunar months 7 and 8 of Bính Ngọ; Trung thu is the 25th.
    await expect(cal(page).getByText('Âm lịch tháng 7–8 · Bính Ngọ')).toBeVisible();
    await cal(page).getByRole('button', { name: /25\.09, âm lịch 15\/8, Tết Trung thu/ }).click();
    const day = page.getByRole('dialog');
    await expect(day.getByText('Tết Trung thu')).toBeVisible();
    await expect(day.locator('dl')).toContainText('Bính Ngọ');
    await expect(day.locator('dl')).toContainText('Thu phân');
    await expect(day.locator('dl')).toContainText('Giờ hoàng đạo');
    await page.keyboard.press('Escape');
    await expect(day).toHaveCount(0);

    // A night chosen from a day's list opens where the day did, and the card stays in the calendar.
    const saturday = cal(page).getByRole('button', { name: /19\.09, 3 sự kiện/ });
    await saturday.click();
    await day.getByRole('link', { name: /Ravolution Music Festival/ }).click();
    const card = page.getByRole('dialog', { name: /Ravolution Music Festival/ });
    await expect(card.getByRole('link', { name: 'Thêm lịch' })).toBeVisible();
    const [box, on, whole] = [(await card.boundingBox())!, (await saturday.boundingBox())!, (await cal(page).boundingBox())!];
    expect(Math.min(Math.abs(box.x - on.x - on.width), Math.abs(box.x + box.width - on.x))).toBeLessThan(12);
    expect(box.y + box.height).toBeLessThanOrEqual(whole.y + whole.height + 1);
    await page.keyboard.press('Escape');
    await expect(saturday).toBeFocused();

    // The month's name goes to any month: Tết Mậu Thân fell on 29 January 1968 in Vietnam.
    await cal(page).locator('#cal-h').getByRole('button').click();
    await page.getByRole('dialog').getByLabel('Năm', { exact: true }).fill('1968');
    await page.getByRole('dialog').getByRole('button', { name: 'Th1', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(cal(page).locator('#cal-h')).toContainText('1968');
    await expect(cal(page).getByRole('button', { name: /29\.01, âm lịch 1\/1, Tết Nguyên Đán/ })).toBeVisible();
    await cal(page).getByRole('button', { name: 'Hôm nay' }).click();
    await expect(cal(page).getByText('Âm lịch tháng 7–8 · Bính Ngọ')).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('on a phone a day is one tap, listing its nights', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const problems = await open(page, '/');
    await cal(page).getByRole('button', { name: /18.*2 sự kiện/ }).click();
    const sheet = page.getByRole('dialog');
    await expect(sheet.getByRole('link', { name: /HOZO Super Fest/ })).toBeVisible();
    await expect(sheet.getByRole('link', { name: /Ravolution Warm-up/ })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('the chips over the map choose the timeline’s nights; a chosen chip again goes back to every coming night', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const problems = await open(page, '/');
    const week = list(page).getByRole('heading', { name: 'Sắp diễn ra' });
    await expect(week).toBeVisible();
    // The demo clock is 2026-09-14 10:00: tonight's nights have not started.
    for (const [name, heading] of [
      [/^Tối nay · \d+ sự kiện$/, 'Tối nay'],
      [/^Cuối tuần · \d+ sự kiện$/, 'Cuối tuần'],
      [/^Miễn phí · \d+ sự kiện$/, 'Miễn phí'],
    ] as const) {
      const button = chip(page, name);
      const count = Number(/(\d+) sự kiện/.exec(await button.textContent() ?? '')![1]);
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(list(page)).toBeInViewport();
      await expect(list(page).getByRole('heading', { name: heading })).toBeVisible();
      await expect(rows(page)).toHaveCount(count);
      await expect(week).toHaveCount(0);
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'false');
      await expect(week).toBeVisible();
    }
    expect(problems).toEqual([]);
  });

  test('the timeline holds every coming night by day, each once, in the server’s HTML, on every width', async ({ page, request }) => {
    // The server draws the timeline before any script runs.
    const html = await (await request.get('/')).text();
    expect(html).toContain('id="nights"');
    expect(html).toContain('id="d-2026-09-18"');
    const problems = await open(page, '/');
    await expect(list(page).getByRole('heading', { name: 'Sắp diễn ra' })).toBeVisible();
    const hrefs = await rows(page).evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(8);
    expect(hrefs.length).toBeLessThanOrEqual(24);
    // Each night once, however many days it spans; HOZO Super Fest (18–20 September) on its first.
    expect(new Set(hrefs).size).toBe(hrefs.length);
    await expect(page.locator('#d-2026-09-18 a[href="/e/hozo"]')).toHaveCount(1);
    // Today's node is lit, and every night says when it starts.
    await expect(page.locator('#d-2026-09-14')).toHaveClass(/kd-tl-today/);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(list(page)).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('the map fills the first screen, the week strip on its bottom edge, on a phone and a computer', async ({ page }) => {
    for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(size);
      const problems = await open(page, '/');
      const map = (await page.getByRole('region', { name: 'Bản đồ sự kiện' }).boundingBox())!;
      const strip = (await page.getByRole('navigation', { name: '7 ngày tới' }).boundingBox())!;
      // What shows the first screen's end: the tab bar on a phone, the window on a computer.
      const tabs = size.width < 900 ? (await page.locator('.kd-tabbar-edge').boundingBox())!.y : size.height;
      expect(Math.abs(map.y + map.height - tabs), `${size.width}px: the map's foot`).toBeLessThanOrEqual(1);
      expect(Math.abs(strip.y + strip.height - tabs), `${size.width}px: the strip's foot`).toBeLessThanOrEqual(1);
      expect(strip.width).toBe(size.width);
      expect(strip.height).toBeLessThan(80);
      expect(problems).toEqual([]);
    }
  });

  test('the week strip shows the next seven days; a day with nights leads to its place in the timeline', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await open(page, '/');
    const strip = page.getByRole('navigation', { name: '7 ngày tới' });
    await expect(strip.getByRole('listitem')).toHaveCount(7);
    // Only a day with nights is a link.
    const links = await strip.getByRole('link').count();
    expect(links).toBeGreaterThan(0);
    expect(links).toBeLessThan(7);
    await strip.getByRole('link', { name: /18.*2 sự kiện/ }).click();
    await expect(page.locator('#d-2026-09-18')).toBeInViewport();
    expect(problems).toEqual([]);
  });

  test('a night’s pin button in the timeline flies the map to it and opens its card', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const problems = await open(page, '/');
    await list(page).getByRole('button', { name: 'Xem HOZO Super Fest trên bản đồ' }).click();
    const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
    await expect(map).toBeInViewport();
    await expect(map.getByRole('link', { name: 'Xem chi tiết' })).toHaveAttribute('href', '/e/hozo', { timeout: 15_000 });
    expect(problems).toEqual([]);
  });

  test('the timeline leaves out a night the API clock has already ended', async ({ page }) => {
    // The demo clock is 2026-09-14 10:00: one night ended at 08:00 that morning, the other runs until 23:00.
    const today = '2026-09-14';
    await page.route(/\/events\/map\?.*q=ravolution/, async (route) => {
      const body = await (await route.fetch()).json();
      const ravo = (body.items as { slug: string }[]).find((e) => e.slug === 'ravo');
      body.items = [
        ...body.items,
        { ...ravo, id: 'ended-check', slug: 'ended-check', title: 'Đã kết thúc', startsOn: today, endsOn: today, endsAt: '2026-09-14T08:00:00+07:00' },
        { ...ravo, id: 'open-check', slug: 'open-check', title: 'Còn mở', startsOn: today, endsOn: today, endsAt: '2026-09-14T23:00:00+07:00' },
      ];
      await route.fulfill({ json: body });
    });
    const problems = await open(page, '/?q=ravolution');
    // The open night proves the answer is the one the timeline shows; the ended one is left out of it.
    await expect(rows(page).filter({ hasText: 'Còn mở' })).toBeVisible();
    await expect(rows(page).filter({ hasText: 'Đã kết thúc' })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('a search names up to three of its artists under the chips, each a link to the artist page', async ({ page }) => {
    await page.route(/\/artists\/suggest\?/, (route) => route.fulfill({ json: { items: [
      { slug: 'dtap', name: 'DTAP', imageUrl: null, claimed: true },
      { slug: 'dj-mie', name: 'DJ Mie', imageUrl: null, claimed: true },
      { slug: 'slimv', name: 'SlimV', imageUrl: null, claimed: true },
      { slug: 'triple-d', name: 'Triple D', imageUrl: null, claimed: true },
      { slug: 'radar-only', name: 'Radar Only', imageUrl: null, claimed: false },
    ] } }));
    const problems = await open(page, '/?q=ravolution');
    const names = page.getByRole('region', { name: 'Bản đồ sự kiện' }).getByRole('navigation', { name: 'Nghệ sĩ' });
    await expect(names).toBeVisible();
    await expect(names.getByRole('link')).toHaveCount(3);
    await expect(names.getByRole('link', { name: 'DTAP' })).toHaveAttribute('href', '/a/dtap');
    await expect(names.getByRole('link', { name: 'Triple D' })).toHaveCount(0);
    await expect(names.getByRole('link', { name: 'Radar Only' })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('nights at one place stay one cluster at any zoom: a tap on it lists them', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    // Every night of the search at one venue, as a club's coming nights are.
    await page.route(/\/events\/map\?.*q=ravolution/, async (route) => {
      const body = await (await route.fetch()).json();
      const [a] = body.items as { lat: number; lng: number }[];
      body.items = body.items.map((e: object) => ({ ...e, lat: a.lat, lng: a.lng, approx: false }));
      await route.fulfill({ json: body });
    });
    const problems = await open(page, '/?q=ravolution');
    const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
    await map.hover();
    const count = map.locator('.maplibregl-marker.kd-mb').first();
    await expect(count).toBeAttached({ timeout: 15_000 });
    const n = Number(await count.innerText());
    expect(n).toBeGreaterThan(1);
    const b = (await count.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    const card = map.getByRole('dialog');
    await expect(card.getByRole('link')).toHaveCount(n);
    await expect(card.getByRole('link', { name: /Ravolution Music Festival/ })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('the map goes down to the streets only inside a listed city: past one it stops where the world is still drawn', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    // Two nights about 5 km apart: two pins once the map is at a city's streets, one cluster of two on the world's map.
    let at: [number, number] = [10.775, 106.7];
    await page.route(/\/events\/map\?.*q=ravolution/, async (route) => {
      const body = await (await route.fetch()).json();
      expect(body.items.length).toBeGreaterThan(1);
      body.items = body.items.slice(0, 2).map((e: object, i: number) => ({ ...e, lat: at[0], lng: at[1] + i * 0.05, approx: false }));
      await route.fulfill({ json: body });
    });
    const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
    const pins = map.locator('.maplibregl-marker .kd-ppin'), clusters = map.locator('.maplibregl-marker.kd-mb');
    const problems = await open(page, '/?q=ravolution');
    await map.hover();
    await expect(pins).toHaveCount(2, { timeout: 15_000 });
    await expect(clusters).toHaveCount(0);
    // Phuket is not a listed city: no street is drawn there (2026-12-16, the home page was a black ground).
    at = [7.88, 98.34];
    await page.reload();
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    await map.hover();
    await expect(clusters).toHaveText('2', { timeout: 15_000 });
    await expect(pins).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('OpenStreetMap’s credit stays in sight, over the week strip, on a phone and a computer', async ({ page }) => {
    // The checks run without tiles, so a ground of one shape carries the credit.
    const world = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-170, -80], [170, -80], [170, 80], [-170, 80], [-170, -80]]] } };
    await page.route('**/map/style.json', (route) => route.fulfill({ json: {
      version: 8, sources: { ground: { type: 'geojson', data: world, attribution: '© OpenStreetMap' } },
      layers: [{ id: 'ground', type: 'fill', source: 'ground', paint: { 'fill-opacity': 0.1 } }],
    } }));
    for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(size);
      const problems = await open(page, '/');
      const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
      await map.hover();
      const credit = map.locator('.maplibregl-ctrl-attrib');
      await expect(credit.getByText('OpenStreetMap')).toBeVisible({ timeout: 15_000 });
      // Nothing lies over it, from its first letter to its button.
      const covered = await credit.evaluate((el) => {
        const b = el.getBoundingClientRect();
        return [[b.left + 8, b.top + 4], [b.left + b.width / 2, b.top + b.height / 2], [b.right - 8, b.bottom - 4]]
          .map(([x, y]) => document.elementFromPoint(x, y)).filter((hit) => !el.contains(hit)).map((hit) => hit?.className ?? 'nothing');
      });
      expect(covered, `${size.width}px`).toEqual([]);
      expect(problems).toEqual([]);
    }
  });

  test('an event’s venue map asks the same rule: streets inside a listed city, the world’s map elsewhere', () => {
    const cities: [number, number, number, number][] = [[106.33, 10.3, 107.6, 11.52], [100.3, 13.45, 100.95, 14.1]];
    expect(closest([106.7, 10.78, 106.7, 10.78], cities, 14.5)).toBe(14.5);
    expect(closest([98.34, 7.88, 98.34, 7.88], cities, 14.5)).toBe(6);
    // Two nights in two cities are in neither; without the list of cities nothing is known, so nothing changes.
    expect(closest([100.5, 10.78, 106.7, 13.75], cities, 12)).toBe(6);
    expect(closest([98.34, 7.88, 98.34, 7.88], [], 14.5)).toBe(14.5);
  });

  test('a search from the address narrows the map and the calendar, and its chip clears it', async ({ page }) => {
    const problems = await open(page, '/?q=hozo');
    await expect(night(page, 'Ravolution')).toHaveCount(0);
    await expect(night(page, 'HOZO Super Fest')).toHaveCount(3);
    await expect(page.locator('[data-surface]')).toHaveCount(0);
    await page.getByRole('button', { name: /“hozo”/ }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(night(page, 'Ravolution').first()).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('a search with no answer says so and offers the way back; one that fails offers to try again', async ({ page }) => {
    const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
    let fail = true;
    await page.route(/\/events\/map\?.*q=ravolution/, (route) => (fail ? (fail = false, route.fulfill({ status: 500, json: { error: { code: 'internal', message: 'x' } } })) : route.continue()));
    const problems = await open(page, '/?q=ravolution');
    await expect(map.getByText('Không tải được sự kiện')).toBeVisible();
    await map.getByRole('button', { name: 'Thử lại' }).click();
    await expect(night(page, 'Ravolution Music Festival')).toHaveCount(1);
    await expect(map.getByText('Không tải được sự kiện')).toHaveCount(0);
    expect(problems.filter((p) => !/500/.test(p))).toEqual([]);

    await open(page, '/?q=khongcosukiennao');
    await expect(map.getByText('Không có sự kiện nào khớp')).toBeVisible();
    await map.getByRole('button', { name: 'Bỏ lọc' }).first().click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(night(page, 'HOZO Super Fest')).toHaveCount(3);
  });

  test('each night is a stamp: a day’s stamps share its box, and a night under way bounces on the calendar and the map', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    // Ravolution Music Festival under way whatever the clock says.
    await page.route(/\/events\/map\?.*q=ravolution/, async (route) => {
      const body = await (await route.fetch()).json();
      body.items = body.items.map((e: { slug: string }) => (e.slug === 'ravo' ? { ...e, startsAt: '2000-01-01T00:00:00Z', endsAt: '2100-01-01T00:00:00Z' } : e));
      await route.fulfill({ json: body });
    });
    const problems = await open(page, '/');
    // 19 September holds three nights: three stamps side by side, inside the day.
    const day = cal(page).locator('td').filter({ has: page.locator('a[href="/e/ravo"]') }).first();
    const box = (await day.boundingBox())!;
    const stamps = day.locator('a[href^="/e/"]');
    await expect(stamps).toHaveCount(3);
    for (const st of await stamps.all()) {
      const b = (await st.boundingBox())!;
      expect(b.width).toBeLessThanOrEqual(box.width / 3);
      expect(b.x).toBeGreaterThanOrEqual(box.x - 4);
      expect(b.y + b.height).toBeLessThanOrEqual(box.y + box.height + 4);
    }
    await expect(cal(page).locator('.kd-bounce')).toHaveCount(0);

    await open(page, '/?q=ravolution');
    await expect(night(page, 'Ravolution Music Festival').locator('.kd-bounce')).toHaveCount(1);
    const map = page.getByRole('region', { name: 'Bản đồ sự kiện' });
    // A pointer on the map wakes MapLibre, which then draws the pins it keeps.
    await map.hover();
    await expect(map.locator('.kd-ppin-live .kd-bounce')).toHaveCount(1);
    expect(problems).toEqual([]);
  });

  test('a style’s link narrows to its nights', async ({ page }) => {
    const problems = await open(page, '/?style=techno');
    await expect(night(page, 'Ravolution Music Festival')).toHaveCount(1);
    await expect(night(page, 'HOZO Super Fest')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Techno/ })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('the calendar subscribes Google Calendar to the feed of every night', async ({ page }) => {
    const problems = await open(page, '/');
    const href = await cal(page).getByRole('link', { name: 'Thêm vào Google Calendar' }).getAttribute('href');
    expect(href).toMatch(/^https:\/\/calendar\.google\.com\/calendar\/r\?cid=webcal%3A%2F%2F/);
    expect(decodeURIComponent(href!)).toMatch(/\/calendar\.ics$/);
    expect(problems).toEqual([]);
  });

  test('in English at ?lang=en, and its links stay in English', async ({ page }) => {
    const problems = await open(page, '/?lang=en');
    await expect(cal(page).getByRole('button', { name: 'Today' })).toBeVisible();
    await expect(chips(page).first()).toHaveAttribute('href', /\?lang=en$/);
    expect(decodeURIComponent((await cal(page).getByRole('link', { name: 'Add to Google Calendar' }).getAttribute('href'))!)).toMatch(/\/calendar\.ics\?lang=en$/);
    expect(problems).toEqual([]);
  });
});
