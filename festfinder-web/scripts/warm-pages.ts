/**
 * Opens every page of the live sitemap once, after a deploy (.github/workflows/cloudflare.yml):
 * a new build starts with only the pages built ahead, and each of the others would make its first
 * visitor wait while it renders. Never fails a deploy: what it could not open renders on its first
 * visit, as before.
 *
 *   node scripts/warm-pages.ts [https://feestfinder.com]
 */
const site = (process.argv[2] ?? 'https://feestfinder.com').replace(/\/$/, '');
const AT_ONCE = 4;
const LIMIT_MS = 5 * 60_000;
// A crawler's name: such a visitor is never moved to another language (src/kd/lang-pref.ts).
const headers = { 'user-agent': 'FeestFinder-warm-bot/1.0', accept: 'text/html' };
const start = Date.now();

const open = (url: string) => fetch(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(30_000) });

try {
  const res = await open(`${site}/sitemap.xml`);
  if (!res.ok) throw new Error(`the sitemap answered ${res.status}`);
  const pages = [...new Set([...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replaceAll('&amp;', '&')))].filter((u) => u.startsWith(site));
  let next = 0, rendered = 0, ready = 0;
  const failed: string[] = [];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    while (next < pages.length && Date.now() - start < LIMIT_MS) {
      const url = pages[next++];
      try {
        const page = await open(url);
        await page.arrayBuffer();
        if (page.status !== 200) failed.push(`${url} ${page.status}`);
        else if (page.headers.has('x-opennext-cache')) ready++;
        else rendered++;
      } catch (e) {
        failed.push(`${url} ${(e as Error).message}`);
      }
    }
  }));
  console.log(`${pages.length} pages: ${rendered} rendered, ${ready} ready before, ${failed.length} failed, ${pages.length - rendered - ready - failed.length} left, ${Math.round((Date.now() - start) / 1000)} s`);
  for (const f of failed.slice(0, 20)) console.log(`::warning title=A page did not open::${f}`);
} catch (e) {
  console.log(`::warning title=Pages were not opened ahead::${(e as Error).message}`);
}

export {};
