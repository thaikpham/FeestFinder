/**
 * The FeestFinder API on Cloudflare: this Worker answers at api.feestfinder.com and hands every
 * request to the API itself, unchanged Node code (festfinder-backend/src/server.ts) running in a
 * Cloudflare Container built from ../Dockerfile.
 *
 * What the Worker adds, in the place Vercel's edge had:
 * - The visitor's address and the original host and scheme as X-Forwarded-* (Cloudflare's
 *   CF-Connecting-IP, which no client can set), so the API's default TRUST_PROXY reads them.
 *   Requests from the site carry the visitor signed with WEB_PROXY_SECRET anyway (src/app.ts).
 * - The shared cache Vercel's CDN was: a signed-out public read the API marks for the CDN
 *   (`vercel-cdn-cache-control` / `cdn-cache-control`, src/app.ts) and every resized picture
 *   (/img, routes/images.ts) is kept in Cloudflare's cache with the picture's tag as Cache-Tag,
 *   which services/image-cdn.ts purges through Cloudflare's API (CLOUDFLARE_ZONE_ID,
 *   CLOUDFLARE_PURGE_TOKEN). The Cache API only works on a custom domain, not on workers.dev.
 * - Every string variable and secret of this Worker reaches the container as its environment, so
 *   a secret is set once: `npx wrangler secret put DATABASE_URL`.
 */
import { Container } from '@cloudflare/containers';

interface Env {
  API: DurableObjectNamespace<Api>;
  /** How many containers share the traffic (default 2). Each one keeps its own rate limits in memory. */
  API_INSTANCES?: string;
  /**
   * Where the containers start (a Durable Object location hint: apac, wnam, enam, weur…). Default
   * apac, next to the Supabase database in Tokyo: every request makes several queries.
   */
  API_LOCATION?: string;
  /** The Worker's version (wrangler.jsonc `version_metadata`); absent under `wrangler dev` without one. */
  CF_VERSION_METADATA?: WorkerVersionMetadata;
  [name: string]: unknown;
}

/** Only for this Worker; never passed to the container. */
const WORKER_ONLY = new Set(['API_INSTANCES', 'API_LOCATION']);

/**
 * The Worker's version and a short SHA-256 of its variables and secrets. A deploy changes the first and
 * `wrangler secret put` the second (whether or not it makes a version), so either starts containers
 * with the new environment: a running container never re-reads its environment (the library reads it
 * only when a container starts), and the old containers get no traffic and stop after sleepAfter.
 */
async function generation(env: Env): Promise<string> {
  const vars = Object.entries(env)
    .filter(([k, v]) => typeof v === 'string' && !WORKER_ONLY.has(k))
    .sort(([a], [b]) => a.localeCompare(b));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(vars)));
  const short = [...new Uint8Array(hash).subarray(0, 6)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${env.CF_VERSION_METADATA?.id ?? 'local'}-${short}`;
}

/** One of the containers, at random (getRandom in @cloudflare/containers, with a location hint). */
async function anyContainer(env: Env) {
  const n = Math.max(1, Number(env.API_INSTANCES ?? 2) || 2);
  const id = env.API.idFromName(`${await generation(env)}-instance-${Math.floor(Math.random() * n)}`);
  return env.API.get(id, { locationHint: (env.API_LOCATION || 'apac') as DurableObjectLocationHint });
}

export class Api extends Container<Env> {
  // The port the Dockerfile's server listens on.
  defaultPort = 8080;
  // pg_cron calls /internal/jobs every minute, so a container only sleeps if that stops.
  sleepAfter = '15m';

  constructor(ctx: DurableObjectState<{}>, env: Env) {
    super(ctx, env);
    const vars: Record<string, string> = {};
    for (const [k, v] of Object.entries(env)) if (typeof v === 'string' && !WORKER_ONLY.has(k)) vars[k] = v;
    this.envVars = vars;
  }

  override onError(error: unknown): never {
    console.error('the API container failed', error);
    throw error;
  }
}

/** The API's session cookie (SESSION_COOKIE in src/http/session.ts). */
const SESSION = /(?:^|;\s*)ff_session=/;

/** The language the API answers in when the address does not say (langFrom in src/lib/i18n.ts). */
function langOf(headers: Headers): 'en' | 'vi' {
  const x = headers.get('x-lang');
  if (x === 'en' || x === 'vi') return x;
  return (headers.get('accept-language') ?? '').toLowerCase().startsWith('en') ? 'en' : 'vi';
}

/** Seconds a shared cache may keep this answer, or 0. */
function sharedTtl(res: Response): number {
  if (res.headers.has('set-cookie')) return 0;
  const cc = (res.headers.get('cache-control') ?? '').toLowerCase();
  if (/\b(private|no-store)\b/.test(cc)) return 0;
  const cdn = res.headers.get('cloudflare-cdn-cache-control') ?? res.headers.get('cdn-cache-control') ?? res.headers.get('vercel-cdn-cache-control');
  const from = (v: string | null, key: string) => {
    const m = v && new RegExp(`\\b${key}=(\\d+)`).exec(v.toLowerCase());
    return m ? Number(m[1]) : 0;
  };
  return from(cdn, 'max-age') || from(cc, 's-maxage');
}

/** The browser's Cache-Control the API sent, kept beside a cached copy (whose own says how long the cache keeps it). */
const BROWSER_CC = 'x-ff-browser-cache-control';

/** What a client gets: the API's answer without the headers meant for a CDN. */
function forClient(res: Response): Response {
  const out = new Response(res.body, res);
  const browser = out.headers.get(BROWSER_CC);
  if (browser) out.headers.set('cache-control', browser);
  else if (browser === '') out.headers.delete('cache-control');
  for (const h of [...out.headers.keys()]) if (h.startsWith('vercel-') || h === 'cache-tag' || h === BROWSER_CC) out.headers.delete(h);
  return out;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    const ip = request.headers.get('cf-connecting-ip');
    if (ip) headers.set('x-forwarded-for', ip);
    else headers.delete('x-forwarded-for');
    headers.set('x-forwarded-proto', url.protocol.replace(':', ''));
    headers.set('x-forwarded-host', url.host);

    // A shared copy only for someone signed out, and never for the site's own server renders
    // (x-ff-session: render) or a request with credentials.
    const shareable = (request.method === 'GET' || request.method === 'HEAD')
      && !SESSION.test(request.headers.get('cookie') ?? '')
      && !request.headers.has('x-ff-session')
      && !request.headers.has('authorization');
    const cache = (caches as unknown as { default: Cache }).default;
    let key: Request | null = null;
    if (shareable) {
      const k = new URL(url);
      // The API varies on the language as well as the address (Cloudflare's cache ignores Vary).
      if (!url.pathname.startsWith('/img/')) k.searchParams.set('__ff_lang', langOf(request.headers));
      key = new Request(k.toString(), { method: 'GET' });
      const hit = await cache.match(key);
      if (hit) return forClient(request.method === 'HEAD' ? new Response(null, hit) : hit);
    }

    let res: Response;
    try {
      const container = await anyContainer(env);
      res = await container.fetch(new Request(request, { headers }));
    } catch (e) {
      console.error('the API container did not answer', e);
      const en = langOf(request.headers) === 'en';
      return Response.json({ error: { code: 'unavailable', message: en ? 'FeestFinder is not answering. Try again in a moment.' : 'FeestFinder chưa phản hồi. Thử lại sau giây lát.' } }, { status: 503 });
    }

    const ttl = key && request.method === 'GET' && [200, 301, 302, 404].includes(res.status) ? sharedTtl(res) : 0;
    if (!key || ttl <= 0) return forClient(res);
    const copy = new Response(res.clone().body, res);
    // The cache keeps it ttl seconds; a browser still gets what the API told it (often max-age=0,
    // so signing in never shows the signed-out copy).
    copy.headers.set(BROWSER_CC, res.headers.get('cache-control') ?? '');
    copy.headers.set('cache-control', `public, max-age=${ttl}`);
    const tag = res.headers.get('vercel-cache-tag') ?? res.headers.get('cache-tag');
    if (tag) copy.headers.set('cache-tag', tag);
    for (const h of [...copy.headers.keys()]) if (h.startsWith('vercel-')) copy.headers.delete(h);
    ctx.waitUntil(cache.put(key, copy));
    return forClient(res);
  },
} satisfies ExportedHandler<Env>;
