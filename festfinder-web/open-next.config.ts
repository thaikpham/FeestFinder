/**
 * How the site runs on Cloudflare Workers (OpenNext, `npm run cf:build`).
 *
 * - ISR pages (`revalidate`) are kept in R2, and six hours in each data centre that served them
 *   (src/edge/page-cache.ts), so a page is not read from R2 on a visit.
 * - `revalidatePath` (app/kd-fresh/route.ts, after a save) writes to the D1 tag cache, so a
 *   changed page renders again on its next visit everywhere.
 * - Background regeneration goes through a Durable Object queue, one per page at a time; the page
 *   is sent without waiting for it.
 */
import { defineCloudflareConfig, getCloudflareContext } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache';
import doQueue from '@opennextjs/cloudflare/overrides/queue/do-queue';
import d1NextTagCache from '@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache';
import { nearPages, queueLater, type Store } from './src/edge/page-cache';

const later = (work: Promise<unknown>) => getCloudflareContext().ctx.waitUntil(work);
const pages = nearPages(r2IncrementalCache as Store, withRegionalCache(r2IncrementalCache, { mode: 'long-lived' }) as Store, {
  near: () => caches.open('pages'),
  later,
  build: () => process.env.OPEN_NEXT_BUILD_ID ?? 'no-build-id',
});

export default defineCloudflareConfig({
  incrementalCache: pages as typeof r2IncrementalCache,
  queue: queueLater(doQueue, later),
  tagCache: d1NextTagCache,
  enableCacheInterception: true,
});
