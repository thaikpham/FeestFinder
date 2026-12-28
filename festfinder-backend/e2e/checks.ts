import { expect, type Page } from '@playwright/test';

/*
 * What every browser test checks: the route boots, shows what it names, and breaks
 * nothing on the way — no uncaught exception, no Content-Security-Policy violation, no
 * server error.
 */

/** Collects what should never happen while a screen loads. */
export function watch(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(`uncaught: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && /Content Security Policy|Refused to (load|execute|apply)/i.test(m.text())) {
      problems.push(`csp: ${m.text()}`);
    }
  });
  page.on('response', (r) => {
    if (r.status() >= 500) problems.push(`${r.status()} ${r.url()}`);
  });
  return problems;
}

/** What the page sends to analytics from here on (FF.track's beacons), in order: call it before the page opens. */
export async function measured(page: Page) {
  const sent: { name: string; props: Record<string, unknown> }[] = [];
  await page.exposeFunction('ffSent', (body: string) => { sent.push(JSON.parse(body)); });
  await page.addInitScript(() => {
    navigator.sendBeacon = (_url, data) => { void (data as Blob).text().then((t) => (window as unknown as { ffSent: (b: string) => void }).ffSent(t)); return true; };
  });
  /** The events of one name so far, with the properties asked for. */
  return (name: string, ...keys: string[]) => sent.filter((e) => e.name === name).map((e) => Object.fromEntries(keys.map((k) => [k, e.props[k]])));
}

export async function signInWith(page: Page, account: { identifier: string; password: string }) {
  const res = await page.request.post('/auth/login', { data: account });
  expect(res.ok(), `sign in as ${account.identifier}`).toBeTruthy();
}

/** Chooses a language in the bar's menu (web/lang-switch.tsx), which opens this page in it. */
export async function chooseLang(page: Page, name: string) {
  await page.locator('.kd-lang-btn').click();
  await page.getByRole('menuitemradio', { name, exact: true }).click();
}
