/**
 * What open-next.config.ts adds to OpenNext's cache on Cloudflare, so a page nobody opened in the
 * last minute is sent as fast as a busy one. Pure: Cloudflare's parts come in as arguments, and
 * festfinder-backend/test/page-cache.test.ts runs it with stand-ins.
 */

/** How long a data centre keeps its own copy of a page, in seconds. */
export const NEAR_SECONDS = 6 * 3600;

interface Verdict { hasBeenRevalidated: boolean; isStaleFromTag: boolean; isStaleFromTime?: boolean }
interface Entry { value?: unknown; lastModified?: number; shouldBypassTagCache?: boolean; onTagCacheResult?: (v: Verdict) => Promise<void> }
export interface Store {
  name: string;
  get(key: string, type?: string): Promise<Entry | null>;
  set(key: string, value: unknown, type?: string): Promise<void>;
  delete(key: string): Promise<void>;
}
export interface Near { match(url: string): Promise<Response | undefined>; put(url: string, res: Response): Promise<void>; delete(url: string): Promise<boolean> }
export interface Edge {
  /** This data centre's cache. */
  near: () => Promise<Near>;
  /** Work that goes on after the answer has left (ctx.waitUntil). */
  later: (work: Promise<unknown>) => void;
  build: () => string;
}

/**
 * Pages are kept in R2 and, for NEAR_SECONDS, in the data centre that served them. OpenNext's own
 * regional cache keeps them only as long as the page is fresh (a minute), so on a quiet site almost
 * every visit waited for R2. OpenNext still reads the page's age from `lastModified` and has an old
 * one rendered again, and still asks the tag cache on every read, so a page someone saved
 * (`revalidatePath`) is never answered from here. What changes: when another data centre rendered
 * the page since, one visit here may still get this copy (NEAR_SECONDS old at most), the next R2's.
 *
 * Only pages. The answers of `fetch` go on to `rest` (the regional cache as it was): a page rendered
 * from an old answer would be old twice.
 */
export function nearPages(store: Store, rest: Store, edge: Edge): Store {
  const isPage = (type?: string) => type === undefined || type === 'cache';
  const url = (key: string) => `http://pages.local/${encodeURIComponent(edge.build())}/${encodeURIComponent(key)}`;
  const keep = async (key: string, value: unknown, lastModified: number) => {
    // Written out before the first await: OpenNext may change the entry once it has it.
    const copy = new Response(JSON.stringify({ value, lastModified }), { headers: { 'content-type': 'application/json', 'cache-control': `max-age=${NEAR_SECONDS}` } });
    await (await edge.near()).put(url(key), copy);
  };

  return {
    name: 'near-pages',
    async get(key, type) {
      if (!isPage(type)) return rest.get(key, type);
      let copy: { value: unknown; lastModified: number } | undefined;
      try {
        copy = await (await (await edge.near()).match(url(key)))?.json() as typeof copy;
      } catch (e) {
        console.error('a page copy could not be read', e);
      }
      if (copy) {
        const { value, lastModified } = copy;
        return {
          value,
          lastModified,
          onTagCacheResult: async ({ hasBeenRevalidated }) => {
            // Saved since: this request renders it, and R2 is asked from now on.
            if (hasBeenRevalidated) { await (await edge.near()).delete(url(key)); return; }
            // Another data centre may have rendered it again: the next visitor gets R2's copy.
            edge.later(store.get(key, type).then(async (e) => {
              if (e?.value && typeof e.lastModified === 'number' && e.lastModified > lastModified) await keep(key, e.value, e.lastModified);
            }));
          },
        };
      }
      const entry = await store.get(key, type);
      if (!entry?.value || typeof entry.lastModified !== 'number') return null;
      const { value, lastModified } = entry;
      return {
        value,
        lastModified,
        onTagCacheResult: async ({ hasBeenRevalidated }) => {
          if (!hasBeenRevalidated) edge.later(keep(key, value, lastModified));
        },
      };
    },
    async set(key, value, type) {
      if (!isPage(type)) return rest.set(key, value, type);
      await store.set(key, value, type);
      await keep(key, value, Date.now());
    },
    async delete(key) {
      await rest.delete(key);
      await (await edge.near()).delete(url(key));
    },
  };
}

/**
 * The queue that has an old page rendered again. OpenNext waits for it before it sends the page
 * (cacheInterceptor), a round trip to a Durable Object that is often asleep; here the page leaves first.
 */
export function queueLater<M>(queue: { name: string; send(message: M): Promise<void> }, later: Edge['later']) {
  return {
    name: queue.name,
    async send(message: M): Promise<void> {
      later(queue.send(message).catch((e) => console.error('a page could not be queued to render again', e)));
    },
  };
}
