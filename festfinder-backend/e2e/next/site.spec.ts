import { expect, test } from '@playwright/test';

/*
 * What the Next.js app adds on top of the screens: pages a search engine can read without
 * running JavaScript, the API's Markdown versions through its proxy, the old addresses it
 * redirects, the headers that lock the pages down, and the service worker that keeps
 * tickets on the phone.
 */

test.describe('pages for search engines', () => {
  test('an event page is complete HTML before any script runs', async ({ request }) => {
    const res = await request.get('/e/ravo');
    expect(res.status()).toBe(200);
    const html = await res.text();
    // The head, graph and facts the API builds for it (GET /seo/events/ravo).
    expect(html).toMatch(/<title>Ravolution Music Festival – 19\/9 · SECC[^<]*\| FeestFinder<\/title>/);
    expect(html).toMatch(/<link rel="canonical" href="http:\/\/localhost:\d+\/e\/ravo"/);
    expect(html).toMatch(/<link rel="alternate" hrefLang="en" href="http:\/\/localhost:\d+\/e\/ravo\?lang=en"/);
    expect(html).toMatch(/<meta name="robots" content="index, follow, max-image-preview:large/);
    expect(html).toMatch(/<h1[^>]*>Ravolution Music Festival<\/h1>/);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const nodes = blocks.flatMap((b) => b['@graph'] ?? [b]);
    const event = nodes.find((b) => b['@type'] === 'MusicEvent');
    expect(event, 'MusicEvent structured data').toBeTruthy();
    expect(event.location.address.addressCountry).toBe('VN');
    expect(event.offers['@type']).toBe('Offer');
    // The organiser's answers on the page are its FAQ, for search engines and AI answers.
    const faq = nodes.find((b) => b['@type'] === 'FAQPage');
    expect(faq?.mainEntity.length).toBeGreaterThan(0);
    expect(html).toContain('Câu hỏi thường gặp');
    expect(html).toContain('Ravolution Music Festival là sự kiện EDM');
    const en = await (await request.get('/e/ravo?lang=en')).text();
    expect(en).toMatch(/<link rel="canonical" href="http:\/\/localhost:\d+\/e\/ravo\?lang=en"/);
    expect(en).toContain('Ravolution Music Festival is an EDM event');
  });

  test('robots.txt welcomes AI search crawlers and turns training crawlers away', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/User-Agent: GPTBot[\s\S]*Disallow: \//i);
    expect(robots).not.toMatch(/OAI-SearchBot/);
  });

  test('the old landing pages redirect to the home page’s list with their filters', async ({ request }) => {
    const vi = await request.get('/vi/ho-chi-minh/free/this-weekend', { maxRedirects: 0 });
    expect(vi.status()).toBe(301);
    expect(vi.headers().location).toMatch(/\/\?city=ho-chi-minh&time=weekend&lang=vi$/);
    const en = await request.get('/en/ho-chi-minh/edm', { maxRedirects: 0 });
    expect(en.headers().location).toMatch(/\/\?city=ho-chi-minh&genre=EDM&lang=en$/);
    expect((await request.get('/e/not-a-real-event')).status()).toBe(404);
  });

  test('the Markdown versions and llms.txt come from the API through the proxy', async ({ request }) => {
    const md = await request.get('/e/ravo.md');
    expect(md.headers()['content-type']).toMatch(/^text\/markdown/);
    expect(await md.text()).toMatch(/^# Ravolution Music Festival/);
    expect(await (await request.get('/o/ravoent.md?lang=en')).text()).toMatch(/^# Ravolution Entertainment\n\n> Ravolution Entertainment is an event promoter/);
    expect(await (await request.get('/llms.txt')).text()).toMatch(/^# FeestFinder[\s\S]*\/e\/ravo\.md\)/);
  });

  test('the sitemap lists live events and robots keeps the back offices out', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    // Rendered on request and kept 15 minutes by Vercel's CDN, never a file fixed at build time.
    expect(res.headers()['content-type']).toContain('application/xml');
    expect(res.headers()['vercel-cdn-cache-control']).toBe('max-age=900, stale-while-revalidate=900');
    const sitemap = await res.text();
    expect(sitemap).toMatch(/<loc>[^<]+\/e\/ravo<\/loc>/);
    expect(sitemap).toMatch(/<loc>[^<]+\/o\/ravoent<\/loc>/);
    expect(sitemap).toMatch(/<loc>[^<]+\/e\/ravo\?lang=en<\/loc>/);
    // Every language the event page speaks, each naming the others (the API's list, services/seo/crawlers.ts).
    expect(sitemap).toMatch(/<loc>[^<]+\/e\/ravo\?lang=th<\/loc>/);
    expect(sitemap).toMatch(/hreflang="ja" href="[^"]+\/e\/ravo\?lang=ja"/);
    expect(sitemap).toMatch(/<loc>[^<]+\/about<\/loc>/);
    expect(sitemap).not.toMatch(/<loc>[^<]+\/list<\/loc>/);
    expect(sitemap).not.toMatch(/\/vi\/ho-chi-minh/);
    const robots = await (await request.get('/robots.txt')).text();
    for (const path of ['/app', '/studio', '/console']) expect(robots).toContain(`Disallow: ${path}`);
  });

  test('Google Search Console finds its verification file, served by this app rather than the API', async ({ request }) => {
    const res = await request.get('/google69f1c7d1cf79cd6d.html');
    expect(res.status()).toBe(200);
    expect(await res.text()).toBe('google-site-verification: google69f1c7d1cf79cd6d.html');
  });

  test('the app installs', async ({ request }) => {
    const manifest = await (await request.get('/manifest.webmanifest')).json();
    // The app is the site: it opens on the home page, which asks a new device its city and styles.
    expect(manifest.start_url).toBe('/?source=app');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true);
    // A missing icon, or one whose pixels differ from its declared size, is dropped by the browser.
    for (const icon of manifest.icons as { src: string; sizes: string }[]) {
      const res = await request.get(icon.src);
      expect(res.status(), icon.src).toBe(200);
      const png = await res.body();
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, `${icon.src} is ${icon.sizes}`).toBe(icon.sizes);
    }
  });
});

test('the old back-office and map addresses lead to their pages', async ({ request }) => {
  const moved: [string, string][] = [['/organizer', '/studio'], ['/admin', '/console'], ['/map', '/'], ['/map?lang=en', '/?lang=en'], ['/list', '/']];
  for (const [from, to] of moved) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect([307, 308], from).toContain(res.status());
    const at = new URL(res.headers().location, res.url());
    expect(at.pathname + at.search, from).toBe(to);
  }
});

test('the projects addresses (removed 2026-11-30) lead home, permanently', async ({ request }) => {
  for (const from of ['/p', '/p/new', '/p/mine', '/p/some-project']) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect([308], from).toContain(res.status());
    const at = new URL(res.headers().location, res.url());
    expect(at.pathname, from).toBe('/');
  }
});

test('pages carry a strict policy with no eval', async ({ request }) => {
  const res = await request.get('/');
  const csp = res.headers()['content-security-policy'];
  expect(csp).toContain("script-src 'self'");
  expect(csp).not.toContain('unsafe-eval');
  expect(csp).toContain("frame-ancestors 'none'");
  expect(res.headers()['x-content-type-options']).toBe('nosniff');
});

test.describe('the service worker', () => {
test.use({ serviceWorkers: 'allow' });

test('saved nights still open with no signal', async ({ page, context }) => {
  const login = await page.request.post('/auth/login', { data: { identifier: 'minh@example.com', password: 'festfinder123' } });
  expect(login.ok()).toBeTruthy();
  await page.goto('/saved');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // The first visit installed the worker; this one runs through it and fills the cache.
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await expect.poll(() => page.locator('body').innerText()).toMatch(/Ravolution/);

  await context.setOffline(true);
  await page.reload();
  await expect.poll(() => page.locator('body').innerText()).toMatch(/Đã lưu/);
  await context.setOffline(false);
});

test('the worker turns on navigation preload, and the pages it answers arrive once, through it', async ({ page, context }) => {
  await page.goto('/a');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(async () => (await (await navigator.serviceWorker.ready).navigationPreload.getState()).enabled)).toBe(true);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  // A page the worker keeps (/) and one it only passes on (/a): each asked of the server once, never twice.
  for (const path of ['/', '/a']) {
    const asked: string[] = [];
    const count = (r: import('@playwright/test').Request) => { const u = new URL(r.url()); if (u.pathname === path && !u.searchParams.has('_rsc') && r.resourceType() === 'document') asked.push(r.url()); };
    context.on('request', count);
    const res = await page.goto(path);
    expect(res?.ok(), path).toBeTruthy();
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect(await page.evaluate(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).workerStart > 0), path + ' through the worker').toBe(true);
    expect(asked.length, path + ': ' + asked.join(', ')).toBeLessThanOrEqual(1);
    context.off('request', count);
  }
});

test('signing out drops the cached personal answers from the device', async ({ page }) => {
  await page.request.post('/auth/login', { data: { identifier: 'minh@example.com', password: 'festfinder123' } });
  await page.goto('/saved');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  // Personal answers: the session, and anything under /me (saves, plans…).
  const personal = () => page.evaluate(async () => {
    const found: string[] = [];
    for (const name of await caches.keys()) {
      for (const req of await (await caches.open(name)).keys()) {
        const path = new URL(req.url).pathname;
        if (path === '/auth/session' || path.startsWith('/me')) found.push(path);
      }
    }
    return found;
  });
  await expect.poll(async () => (await personal()).length > 0).toBe(true);
  await page.evaluate(() => fetch('/auth/session', { method: 'DELETE' }));
  // Public reads the app keeps making may cache again; nothing of the person's may.
  await expect.poll(personal).toEqual([]);
});
});

test('browser extensions adding <div>s to <body> do not break hydration', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && /hydrat/i.test(m.text())) errors.push(m.text()); });
  // What a cursor-trail extension did to a real visitor: its own <div>s in <body> while
  // the page was still loading, before React hydrated. One goes first, one goes last.
  await page.addInitScript(() => {
    new MutationObserver((_, obs) => {
      if (!document.body) return;
      obs.disconnect();
      const first = document.createElement('div');
      first.className = 'extension-overlay';
      document.body.prepend(first);
      const last = document.createElement('div');
      last.className = 'extension-widget';
      document.body.append(last);
    }).observe(document, { childList: true, subtree: true });
  });
  for (const path of ['/', '/e/ravo', '/?city=ho-chi-minh', '/app']) {
    await page.goto(path);
    // Once the page has hydrated, the extension's elements are back where it put them.
    await expect.poll(() => page.evaluate(() => ({
      first: document.body.firstElementChild?.className,
      widget: document.querySelector('.extension-widget')?.parentElement?.tagName,
    })), { message: path }).toEqual({ first: 'extension-overlay', widget: 'BODY' });
  }
  expect(errors).toEqual([]);
});

test.describe('full width on desktop', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  for (const path of ['/', '/e/ravo', '/a', '/about']) {
    test(`${path} spans the screen, with the page gutter on both sides`, async ({ page }) => {
      await page.goto(path);
      const width = await page.evaluate(() => document.documentElement.clientWidth);
      const bar = (await page.locator('.kd-nav > .kd-wrap').boundingBox())!;
      expect([bar.x, bar.width]).toEqual([0, width]);
      // clamp(32px, 2.5vw, 64px): 48 at 1920.
      const logo = (await page.locator('.kd-nav > .kd-wrap > a').first().boundingBox())!;
      expect(Math.round(logo.x)).toBe(48);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      // Wide screens get more cards, not wider ones.
      const card = page.locator('.kd-cards > *').first();
      if (await card.count()) expect((await card.boundingBox())!.width).toBeLessThanOrEqual(340);
    });
  }

  test('the app’s screens wear the site’s frame and fill the screen under its nav', async ({ page }) => {
    await page.goto('/app/notifications');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    // The site's own nav on top, so leaving the list for an app screen never loses the way around.
    const site = page.getByRole('navigation', { name: 'Chính' });
    await expect(site.getByRole('link', { name: 'Bản đồ' })).toBeVisible();
    expect((await page.getByRole('banner').first().boundingBox())!.height).toBe(65);
    await expect(page.getByRole('navigation', { name: 'Điều hướng chính' })).toHaveCount(0);
    const app = (await page.locator('.kd-app').boundingBox())!;
    expect(app.x).toBe(0);
    expect(app.width).toBe(await page.evaluate(() => document.documentElement.clientWidth));
  });
});

test('a cover that does not load leaves the art, not a broken image', async ({ page }) => {
  // One event's cover lives on a site that has lost it.
  await page.route('https://covers.example/**', (route) => route.fulfill({ status: 404, body: '' }));
  // A search asks the API in the browser; the pin's card over the map shows the night's cover.
  await page.route(/\/events\/map\?.*q=ravolution/, async (route) => {
    const body = await (await route.fetch()).json();
    body.items = body.items.map((e: object) => ({ ...e, coverUrl: 'https://covers.example/gone.jpg' }));
    await route.fulfill({ json: body });
  });
  await page.goto('/?q=ravolution');
  await page.locator('.maplibregl-marker button').first().click();
  const cover = page.getByRole('region', { name: 'Bản đồ sự kiện' }).locator('img.kd-cover').first();
  await expect(cover).toHaveAttribute('data-broken', '');
  await expect(cover).toBeHidden();
});

test.describe('scrollbars', () => {
  test('take no room: a hairline over the page while it scrolls, which fades and can be dragged', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.goto('/');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    expect(await page.evaluate(() => innerWidth - document.documentElement.clientWidth)).toBe(0);
    const thumb = page.locator('ff-scrollbars .ff-sb-y.on');
    await expect(thumb).toHaveCount(0);
    await page.mouse.move(600, 300);
    await page.mouse.wheel(0, 200);
    await expect(thumb).toHaveCount(1);
    const at = (await thumb.boundingBox())!;
    expect(Math.round(at.x + at.width)).toBe(1280);
    await expect(thumb).toHaveCount(0, { timeout: 3000 });
    // Near the edge it comes back, and it drags the page.
    await page.mouse.move(1275, at.y + at.height / 2);
    await expect(thumb).toHaveCount(1);
    const y0 = await page.evaluate(() => scrollY);
    await page.mouse.down();
    await page.mouse.move(1275, at.y + at.height / 2 + 120, { steps: 6 });
    await page.mouse.up();
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(y0);
  });

  test('a box that scrolls inside gets its own, above an open sheet too', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    await page.getByRole('banner').getByRole('button', { name: 'Tìm kiếm' }).click();
    const sheet = page.getByRole('dialog', { name: 'Tìm kiếm' });
    await expect(sheet).toBeVisible();
    // A long box in the sheet, scrolled: its thumb sits on its right edge and is what is on top there.
    const edge = await sheet.evaluate((d) => {
      const box = document.createElement('section');
      box.style.cssText = 'height:120px;overflow:auto';
      box.innerHTML = '<p style="height:600px">x</p>';
      // At the top: the sheet is longer than a phone since it lists the site's other places.
      d.prepend(box);
      box.scrollTop = 100;
      const r = box.getBoundingClientRect();
      return { right: r.right, top: r.top };
    });
    const thumb = page.locator('ff-scrollbars .ff-sb-y.on');
    await expect(thumb).toHaveCount(1);
    const at = (await thumb.boundingBox())!;
    expect(Math.round(at.x + at.width)).toBe(Math.round(edge.right));
    expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('ff-scrollbars'), { x: at.x + at.width - 3, y: at.y + 5 })).toBe(true);
  });
});

test.describe('sheets', () => {
  test('a sheet that asks for text puts the cursor in its field, so typing goes there at once', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    await page.getByRole('banner').getByRole('button', { name: 'Tìm kiếm' }).click();
    const dialog = page.getByRole('dialog', { name: 'Tìm kiếm' });
    await expect(dialog).toBeVisible();
    await page.keyboard.type('ravo');
    await expect(dialog.getByRole('searchbox')).toHaveValue('ravo');
  });
});
