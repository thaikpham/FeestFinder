import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { nearPages, queueLater, type Store } from '../../festfinder-web/src/edge/page-cache.ts';

/** The site's page cache on Cloudflare (festfinder-web/open-next.config.ts), with stand-ins for R2 and the data centre. */
function setup() {
  const r2 = new Map<string, { value: unknown; lastModified: number }>();
  const near = new Map<string, Response>();
  const reads: string[] = [];
  const later: Promise<unknown>[] = [];
  const store = (name: string): Store => ({
    name,
    async get(key, type) { reads.push(`${name} ${type ?? 'cache'} ${key}`); return r2.get(key) ?? null; },
    async set(key, value) { r2.set(key, { value, lastModified: Date.now() }); },
    async delete(key) { r2.delete(key); },
  });
  const cache = nearPages(store('r2'), store('rest'), {
    near: async () => ({
      async match(url) { return near.get(url)?.clone(); },
      async put(url, res) { near.set(url, res); },
      async delete(url) { return near.delete(url); },
    }),
    later: (work) => { later.push(work); },
    build: () => 'build-1',
  });
  const settle = async () => { while (later.length) await later.pop(); };
  return { r2, near, reads, cache, settle };
}
const fresh = { hasBeenRevalidated: false, isStaleFromTag: false, isStaleFromTime: false };

describe('page cache', () => {
  it('reads R2 once, then answers an old page from the data centre with its own age', async () => {
    const { r2, reads, cache, settle } = setup();
    r2.set('/index', { value: { type: 'app', html: 'one' }, lastModified: 1000 });
    await (await cache.get('/index'))?.onTagCacheResult?.({ ...fresh, isStaleFromTime: true });
    await settle();
    reads.length = 0;
    const again = await cache.get('/index', 'cache');
    assert.deepEqual(again?.value, { type: 'app', html: 'one' });
    assert.equal(again?.lastModified, 1000, 'OpenNext reads the age and has the page rendered again');
    assert.deepEqual(reads, []);
  });

  it('gives the next visitor the page another data centre rendered', async () => {
    const { r2, cache, settle } = setup();
    await cache.set('/a', { html: 'old' });
    r2.set('/a', { value: { html: 'new' }, lastModified: Date.now() + 5000 });
    const first = await cache.get('/a');
    assert.deepEqual(first?.value, { html: 'old' });
    await first?.onTagCacheResult?.(fresh);
    await settle();
    assert.deepEqual((await cache.get('/a'))?.value, { html: 'new' });
  });

  it('drops its copy of a page someone saved, and never keeps such a page from R2', async () => {
    const { near, reads, cache, settle } = setup();
    await cache.set('/e/x', { html: 'before the save' });
    await (await cache.get('/e/x'))?.onTagCacheResult?.({ ...fresh, hasBeenRevalidated: true });
    assert.equal(near.size, 0);
    await (await cache.get('/e/x'))?.onTagCacheResult?.({ ...fresh, hasBeenRevalidated: true });
    await settle();
    assert.equal(near.size, 0);
    assert.deepEqual(reads, ['r2 cache /e/x']);
  });

  it('keeps no answer of fetch and no missing page', async () => {
    const { near, reads, cache } = setup();
    await cache.set('api', { body: '{}' }, 'fetch');
    await cache.get('api', 'fetch');
    assert.equal(await cache.get('/nothing'), null);
    assert.equal(near.size, 0);
    assert.deepEqual(reads, ['rest fetch api', 'r2 cache /nothing']);
  });

  it('sends the page without waiting for the queue, and survives a queue that fails', async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    let release = () => {};
    const work: Promise<unknown>[] = [];
    const slow = queueLater({ name: 'q', send: () => new Promise<void>((ok) => { release = ok; }) }, (w) => { work.push(w); });
    await slow.send({});
    release();
    const broken = queueLater({ name: 'q', send: () => Promise.reject(new Error('asleep')) }, (w) => { work.push(w); });
    await broken.send({});
    await Promise.all(work);
    assert.equal(log.mock.callCount(), 1);
  });
});
