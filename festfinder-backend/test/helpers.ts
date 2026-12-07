import { buildApp } from '../src/app.ts';
import { loadConfig, type Config } from '../src/config.ts';
import type { Ctx } from '../src/context.ts';
import { openDb } from '../src/db/index.ts';
import { migrate } from '../src/db/migrate.ts';
import { seed } from './fixtures/seed.ts';
import { fixedClock } from '../src/lib/time.ts';
import { NoopReporter, type ErrorReporter } from '../src/services/errors.ts';
import { NoopAnalytics, type Analytics } from '../src/services/analytics.ts';
import { ConsoleTransport } from '../src/services/messaging.ts';
import { MemoryStorage } from '../src/services/storage.ts';
import { fakeImageFetcher, type ImageFetcher } from '../src/services/remote-images.ts';
import { fakeOembed, type OembedFetcher } from '../src/services/mixes.ts';
import { fakeAudio } from '../src/services/audio.ts';
import { DisabledGuide, type GuideGenerator } from '../src/services/guide.ts';
import { DisabledTranslator, type Translator } from '../src/services/translate.ts';
import { DisabledDigester, type NewsDigester } from '../src/services/news.ts';
import type { ChartFetch } from '../src/services/charts.ts';
import { MockOAuth } from '../src/services/oauth.ts';
import { DisabledPrefill, type PrefillGenerator } from '../src/services/prefill.ts';
import { googleGeo, type GeoClient } from '../src/services/geo.ts';
import type { PageFetcher } from '../src/services/fetchpage.ts';
import type { IngestIO } from '../src/services/ingest/types.ts';
import { fakeGraph, type GraphFetcher } from '../src/services/meta.ts';

/** Monday 14 September 2026, 10:00 in Ho Chi Minh City — "today" in the design prototypes. */
export const PROTOTYPE_NOW = '2026-09-14T10:00:00+07:00';

export interface Res<T = any> { status: number; body: T; headers: Record<string, any> }

/**
 * Tests run on in-memory PGlite. Set TEST_DATABASE_URL to a Postgres server you can create
 * databases on, and each test file gets its own fresh database there instead.
 */
async function freshDatabaseUrl(): Promise<string | null> {
  const admin = process.env.TEST_DATABASE_URL;
  if (!admin) return null;
  const { default: pg } = await import('pg');
  const name = `ff_test_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
  const client = new pg.Client({ connectionString: admin });
  await client.connect();
  await client.query(`create database ${name}`);
  await client.end();
  const url = new URL(admin);
  url.pathname = `/${name}`;
  return url.toString();
}

/**
 * A test API on a fresh database. With `seed: false` the database has the migrations only,
 * the way production starts; otherwise it holds the demo data from fixtures/seed.ts.
 */
export async function setup(opts: { now?: string; guide?: GuideGenerator; translator?: Translator; digester?: NewsDigester; chartFetch?: ChartFetch; prefill?: PrefillGenerator; fetchPage?: PageFetcher; fetchImage?: ImageFetcher; fetchImageFull?: ImageFetcher; oembed?: OembedFetcher; checkLink?: Ctx['checkLink']; geo?: GeoClient; ingestIO?: () => IngestIO; fetchGraph?: GraphFetcher; analytics?: Analytics; errors?: ErrorReporter; config?: Partial<Config>; seed?: boolean } = {}) {
  const clock = fixedClock(opts.now ?? PROTOTYPE_NOW);
  const config = loadConfig({
    env: 'test', databaseUrl: await freshDatabaseUrl(), pgliteDir: 'memory://', jobsEnabled: false, exposeDevCodes: true, linkChecksEnabled: false,
    publicBaseUrl: 'http://test.local', corsOrigins: ['http://localhost:3000'], cookieSecure: false,
    ticketSigningSecret: 'test-ticket-secret', aiGuideEnabled: true, fixedNow: null,
    ...opts.config,
  });
  const db = await openDb(config);
  await migrate(db);
  // The suggested publications and charts migrations 065 and 066 switch on: the tests never read a feed or a chart.
  await db.query('delete from news_sources');
  await db.query('delete from chart_sources');
  const seeded: any = opts.seed === false ? { ids: { event: {}, org: {}, friend: {} } } : await seed(db, clock.now(), { volume: 'small' });
  const transport = new ConsoleTransport(() => {});
  const ctx: Ctx = {
    config, db, clock, transport, storage: new MemoryStorage(),
    errors: opts.errors ?? new NoopReporter(),
    analytics: opts.analytics ?? new NoopAnalytics(),
    guide: opts.guide ?? new DisabledGuide(),
    translator: opts.translator ?? new DisabledTranslator(),
    digester: opts.digester ?? new DisabledDigester(),
    prefill: opts.prefill ?? new DisabledPrefill(),
    // The tests never reach the internet.
    fetchPage: opts.fetchPage ?? (async () => { throw new Error('no network in tests'); }),
    fetchImage: opts.fetchImage ?? fakeImageFetcher,
    fetchImageFull: opts.fetchImageFull ?? (async () => { throw new Error('no network in tests'); }),
    oembed: opts.oembed ?? fakeOembed,
    fetchAudio: fakeAudio,
    fetchGraph: opts.fetchGraph ?? fakeGraph,
    captions: null,
    oauth: { google: new MockOAuth('google'), fb: new MockOAuth('fb'), ig: new MockOAuth('ig'), tiktok: new MockOAuth('tiktok') },
    checkLink: opts.checkLink ?? (async () => 'ok'),
    // No Google key in the tests unless a test brings its own client over a fake fetch.
    geo: opts.geo ?? googleGeo({ key: null, dailyCap: 5000 }),
    // The tests never reach the internet: without fixtures, ingestion has nothing to read.
    ingestIO: opts.ingestIO ?? (() => ({ now: clock.now(), secrets: {}, fetchPage: async () => { throw new Error('no network in tests'); }, fetchText: async () => { throw new Error('no network in tests'); } })),
    chartFetch: opts.chartFetch ?? { token: async () => { throw new Error('no network in tests'); }, get: async () => { throw new Error('no network in tests'); } },
    log: () => {},
  };
  const app = await buildApp(ctx);

  const call = async (method: string, url: string, init: { token?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<Res> => {
    const res = await app.inject({
      method: method as any, url,
      payload: init.body as any,
      headers: { 'x-lang': 'en', ...(init.token ? { authorization: `Bearer ${init.token}` } : {}), ...init.headers },
    });
    let body: any = res.body;
    if (String(res.headers['content-type'] ?? '').includes('application/json')) body = res.json();
    return { status: res.statusCode, body, headers: res.headers };
  };

  const as = (token?: string) => ({
    get: (url: string, headers?: Record<string, string>) => call('GET', url, { token, headers }),
    post: (url: string, body?: unknown, init?: { headers?: Record<string, string> }) => call('POST', url, { token, body: body ?? {}, headers: init?.headers }),
    put: (url: string, body?: unknown) => call('PUT', url, { token, body: body ?? {} }),
    patch: (url: string, body?: unknown) => call('PATCH', url, { token, body: body ?? {} }),
    delete: (url: string, body?: unknown) => call('DELETE', url, { token, body }),
  });

  const login = async (identifier: string, password: string): Promise<string> => {
    const r = await call('POST', '/auth/login', { body: { identifier, password } });
    if (r.status !== 200) throw new Error(`login failed for ${identifier}: ${JSON.stringify(r.body)}`);
    return r.body.token;
  };

  return {
    app, ctx, clock, transport, ids: seeded.ids as { event: Record<string, string>; org: Record<string, string>; friend: Record<string, string> },
    call, as, login,
    attendee: () => login('minh@example.com', 'festfinder123'),
    organizer: () => login('team@ravolution.vn', 'ravolution2026'),
    admin: () => login('admin@feestfinder.com', 'festfinder-admin'),
    close: async () => { await app.close(); await db.close(); },
  };
}

export type TestEnv = Awaited<ReturnType<typeof setup>>;
