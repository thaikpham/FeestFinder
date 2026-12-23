import { timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import type { Ctx } from './context.ts';
import { loadPlaces } from './lib/places.ts';
import { mapOrigins } from './routes/frontend.ts';
import { one } from './db/index.ts';
import { AppError, badRequest, readOnlySession } from './lib/errors.ts';
import { L, langFrom, type Lang } from './lib/i18n.ts';
import { vnDate } from './lib/time.ts';
import { resolveSession, SESSION_COOKIE, type SessionInfo } from './http/session.ts';

import authRoutes from './routes/auth.ts';
import catalogRoutes from './routes/catalog.ts';
import meRoutes from './routes/me.ts';
import socialRoutes from './routes/social.ts';
import eventActionRoutes from './routes/event-actions.ts';
import planRoutes from './routes/plans.ts';
import liveRoutes from './routes/live.ts';
import discoveryRoutes from './routes/discovery.ts';
import uploadRoutes from './routes/uploads.ts';
import imageRoutes from './routes/images.ts';
import organizerEventRoutes from './routes/organizer/events.ts';
import organizerInsightRoutes from './routes/organizer/insights.ts';
import organizerAudienceRoutes from './routes/organizer/audience.ts';
import organizerInboxRoutes from './routes/organizer/inbox.ts';
import organizerAdRoutes from './routes/organizer/ads.ts';
import embedRoutes from './routes/embed.ts';
import calendarRoutes from './routes/calendar.ts';
import adminModerationRoutes from './routes/admin/moderation.ts';
import adminCatalogRoutes from './routes/admin/catalog.ts';
import adminPlatformRoutes from './routes/admin/platform.ts';
import adminOpsRoutes from './routes/admin/ops.ts';
import adminVenueRoutes from './routes/admin/venues.ts';
import adminOrganizerRoutes from './routes/admin/organizers.ts';
import adminUserRoutes from './routes/admin/users.ts';
import adminIngestRoutes from './routes/admin/ingest.ts';
import devConsoleRoutes from './routes/dev-console.ts';
import blogRoutes from './routes/blog.ts';
import newsRoutes from './routes/news.ts';
import styleRoutes from './routes/styles.ts';
import learnRoutes from './routes/learn.ts';
import trackRoutes from './routes/tracks.ts';
import geoRoutes from './routes/geo.ts';
import internalRoutes from './routes/internal.ts';
import discussionRoutes from './routes/discussion.ts';
import chatRoutes from './routes/chat.ts';
import communityRoutes from './routes/community.ts';
import seoRoutes from './routes/seo.ts';
import nightRoutes from './routes/night.ts';
import collectionRoutes from './routes/collections.ts';
import outboundRoutes from './routes/outbound.ts';
import agentRoutes from './routes/agent.ts';
import roleRoutes from './routes/roles.ts';
import artistRoutes from './routes/artists.ts';
import adminPartnerRoutes from './routes/admin/partners.ts';
import adminAffiliateRoutes from './routes/admin/affiliate.ts';
import gearRoutes from './routes/gear.ts';
import gigRoutes from './routes/gigs.ts';
import analyticsRoutes from './routes/analytics.ts';
import clientErrorRoutes from './routes/client-errors.ts';
import brandRoutes from './routes/brands.ts';
import momentRoutes from './routes/moments.ts';
import mixRoutes from './routes/mixes.ts';
import feedbackRoutes from './routes/feedback.ts';
import frontendRoutes from './routes/frontend.ts';
import { kickImageCdn } from './services/image-cdn.ts';

declare module 'fastify' {
  interface FastifyInstance { ctx: Ctx }
  interface FastifyRequest {
    session: SessionInfo | null; lang: Lang; rawBody?: string;
    /** The visitor's address: req.ip, or what the web app's signed proxy says (webProxy below). */
    clientIp: string;
    /** The web app's own origin, when it signed the request and is one of ours (sign-in returns there). */
    webOrigin: string | null;
    /** A server-side render of the web app, with no visitor behind it. */
    fromWebServer: boolean;
  }
}

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** Loopback and private-network addresses (IPv4, IPv6, and IPv4 mapped into IPv6). */
export function isInternal(ip: string): boolean {
  const v4 = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
  if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(v4)) return true;
  return ip === '::1' || /^f[cd][0-9a-f]{2}:/i.test(ip) || /^fe[89ab][0-9a-f]:/i.test(ip);
}

/**
 * Reads that answer every visitor without a session alike, which the CDN may keep for a minute.
 * One path segment after the prefix at most, so nothing nested (a ticket, a plan) is ever public.
 */
const PUBLIC_READS = [/^\/events$/, /^\/events\/map$/, /^\/events\/[^/]+$/, /^\/artists$/, /^\/artists\/[^/]+$/, /^\/organizers\/[^/]+$/, /^\/collections\/[^/]+$/, /^\/shelves$/, /^\/embed\/organizers\/[^/]+$/, /^\/posts$/, /^\/posts\/[^/]+$/, /^\/news$/, /^\/styles$/, /^\/styles\/[^/]+$/, /^\/charts$/, /^\/learn$/, /^\/learn\/[^/]+$/, /^\/calendar\.ics$/];
export const isPublicRead = (url: string) => PUBLIC_READS.some((r) => r.test(url.split('?')[0]));
/** Reads the page asks again every few seconds (the event page's chat, owner 2026-12-11): the CDN keeps them two seconds, so a room many people watch costs one read per beat. */
const LIVE_READS = [/^\/chat\/[^/]+\/messages$/];
export const isLiveRead = (url: string) => LIVE_READS.some((r) => r.test(url.split('?')[0]));
/** Whether a value (a string, or one inside an object or array, a few levels deep) holds a NUL. */
function hasNul(v: unknown, depth = 0): boolean {
  if (typeof v === 'string') return v.includes('\u0000');
  if (!v || typeof v !== 'object' || depth > 6 || Buffer.isBuffer(v)) return false;
  return (Array.isArray(v) ? v : Object.values(v)).some((x) => hasNul(x, depth + 1));
}

const hasSessionCookie = (req: FastifyRequest) => (req.headers.cookie ?? '').split(';').some((c) => c.trim().startsWith(SESSION_COOKIE + '='));

/** The rate-limit key of the web app's server renders (no visitor behind them). */
const WEB_RENDER = 'web-render';
const originOf = (u: string) => { try { return new URL(u).origin; } catch { return null; } };
const one1 = (req: FastifyRequest, name: string) => { const v = req.headers[name]; return typeof v === 'string' ? v.trim() : null; };

/**
 * The web app as its own deployment calls this API across the internet, and Vercel overwrites
 * X-Forwarded-For with the web app's own address: every visitor would share one rate limit and
 * one sign-in throttle. With WEB_PROXY_SECRET set on both, the web app's proxy (festfinder-web
 * src/proxy.ts) signs its requests and names the visitor (x-ff-client-ip, x-ff-client-country)
 * and its own origin (x-ff-web-origin); its server-side renders sign without a visitor and share
 * one larger rate-limit bucket. Anyone else's x-ff-* headers are ignored.
 */
function webProxy(ctx: Ctx) {
  const secret = ctx.config.webProxySecret ? Buffer.from(ctx.config.webProxySecret) : null;
  if (!secret && (process.env.WEB_PROXY_SECRET ?? '').trim()) ctx.log('warning: WEB_PROXY_SECRET is shorter than 32 characters, so the web app\'s requests are not trusted.');
  let warnedMismatch = false;
  const ours = new Set([...ctx.config.corsOrigins, ctx.config.publicBaseUrl].map(originOf).filter((o): o is string => !!o));
  return async (req: FastifyRequest) => {
    req.clientIp = req.ip;
    const given = one1(req, 'x-ff-web-secret');
    if (!secret || !given) return;
    const g = Buffer.from(given);
    if (g.length !== secret.length || !timingSafeEqual(g, secret)) {
      if (!warnedMismatch) { warnedMismatch = true; ctx.log('warning: a request carried a WEB_PROXY_SECRET that does not match this API\'s; check both projects have the same value.'); }
      return;
    }
    const ip = one1(req, 'x-ff-client-ip');
    if (ip === null) req.fromWebServer = true;
    else if (isIP(ip)) {
      req.clientIp = ip;
      const country = one1(req, 'x-ff-client-country');
      if (country) req.headers['x-vercel-ip-country'] = country;
      else delete req.headers['x-vercel-ip-country'];
    }
    const origin = originOf(one1(req, 'x-ff-web-origin') ?? '');
    if (origin && ours.has(origin)) req.webOrigin = origin;
  };
}

export async function buildApp(ctx: Ctx): Promise<FastifyInstance> {
  const app = Fastify({
    logger: ctx.config.env === 'development' ? { level: 'info' } : ctx.config.env === 'production' ? { level: 'warn' } : false,
    // A hop count trusts that many proxies nearest to us.
    trustProxy: typeof ctx.config.trustProxy === 'number'
      ? ((hops: number) => (_addr: string, i: number) => i < hops)(ctx.config.trustProxy)
      : ctx.config.trustProxy,
    bodyLimit: 1024 * 1024,
  });

  // Cities, their timezones and currencies, read once from the database.
  await loadPlaces(ctx.db);
  app.decorate('ctx', ctx);
  app.decorateRequest('session', null);
  app.decorateRequest('lang', 'vi');
  app.decorateRequest('clientIp', '');
  app.decorateRequest('webOrigin', null);
  app.decorateRequest('fromWebServer', false);
  // Before the rate limit, which keys on the visitor this names.
  app.addHook('onRequest', webProxy(ctx));

  await app.register(cors, { origin: ctx.config.corsOrigins, credentials: true });
  await app.register(cookie);
  await app.register(multipart, { limits: { fileSize: 8 * 1024 * 1024, files: 1 } });

  /*
   * The API answers JSON (and a few files: /ui, the development explorer), so the policy
   * can be strict. The Next front sets its own.
   */
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'font-src': ["'self'", 'data:'],
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        // The map's tiles come from wherever the PMTiles archive is kept.
        'connect-src': ["'self'", ...mapOrigins(ctx.config.map)],
        'frame-ancestors': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'object-src': ["'none'"],
        'upgrade-insecure-requests': ctx.config.env === 'production' ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
    // Uploaded images, OG images and /ui files may be loaded from another origin.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });

  /*
   * A ceiling per IP so one client cannot flood the API. Sign-in, OTP and the door
   * scanner have their own tighter limits in their routes; webhooks and the static
   * files under /ui, /pages (Ops) and /files are not counted, nor the resized pictures
   * under /img: like /files they reach the API through the web app's unsigned rewrite,
   * where every visitor would share one bucket, and the CDN keeps them (/img counts only the
   * keys no row shows, routes/images.ts IMG_MISSES).
   *
   * Nor are calls from our own network with no client behind them: the Next.js app
   * rendering pages on the server, so a crawler burst cannot turn those pages into errors.
   * Such a call carries no forwarding headers. A browser's call through the Next.js proxy
   * always does (at least X-Forwarded-Host), so it is counted even when it arrives from
   * our network — otherwise a browser could claim a private address in X-Forwarded-For,
   * or send none at all, and never be limited.
   */
  let warnedNoClientAddress = false;
  await app.register(rateLimit, {
    global: true,
    // The web app's server renders share one bucket of their own, far above a visitor's: a
    // page with a query (/a?q=…) is rendered on request, so a visitor can make it read.
    max: (_req, key) => (key === WEB_RENDER ? ctx.config.rateLimitPerMinute * 20 : ctx.config.rateLimitPerMinute),
    timeWindow: '1 minute',
    allowList: (req) => req.url.startsWith('/ui/') || req.url.startsWith('/files/') || req.url.startsWith('/img/')
      || (isInternal(req.ip) && !req.headers['x-forwarded-for'] && !req.headers['x-forwarded-host']),
    keyGenerator: (req) => {
      // Next.js forwards the client's X-Forwarded-For but never adds the client's address
      // itself: without a load balancer in front that does, every browser shares one key.
      if (!warnedNoClientAddress && ctx.config.env === 'production' && req.headers['x-forwarded-host'] && !req.headers['x-forwarded-for']) {
        warnedNoClientAddress = true;
        ctx.log('warning: proxied requests arrive without X-Forwarded-For, so every client shares one rate limit. Put a proxy that sets it in front of the web app.');
      }
      return req.fromWebServer ? WEB_RENDER : req.clientIp || req.ip;
    },
    errorResponseBuilder: (req, ctx2) => ({
      statusCode: 429,
      error: {
        code: 'rate_limited',
        message: req.lang === 'en'
          ? `Too many requests. Try again in ${Math.ceil(ctx2.ttl / 1000)}s.`
          : `Quá nhiều yêu cầu. Thử lại sau ${Math.ceil(ctx2.ttl / 1000)} giây.`,
      },
    }),
  });

  // Keep the raw JSON so payment webhooks can verify their signature over exact bytes.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (req, body, done) => {
    const text = body as string;
    req.rawBody = text;
    if (!text) return done(null, {});
    try {
      done(null, JSON.parse(text));
    } catch {
      done(new AppError(400, 'invalid_json', { en: 'Body is not valid JSON', vi: 'Nội dung không phải JSON hợp lệ' }), undefined);
    }
  });

  const activeToday = new Set<string>();
  app.addHook('onRequest', async (req) => {
    req.lang = langFrom(req.query, req.headers);
    // A resized picture is the same for everyone and kept by the CDN: it never reads the session.
    if (req.url.startsWith('/img/')) return;
    req.session = await resolveSession(ctx, req);
    const user = req.session?.user;
    if (user && !req.session!.impersonatorId) {
      const key = `${user.id}:${vnDate(ctx.clock.now())}`;
      if (!activeToday.has(key)) {
        activeToday.add(key);
        if (activeToday.size > 100_000) activeToday.clear();
        await ctx.db.query(`insert into user_activity_days (user_id, day) values ($1, $2) on conflict do nothing`, [user.id, vnDate(ctx.clock.now())]);
        await ctx.db.query('update users set last_active_at = $2 where id = $1', [user.id, ctx.clock.now()]);
      }
    }
  });

  // Whatever answers a signed-in person, or signs one in, is theirs alone: no shared cache keeps it.
  // The public reads a visitor without a session makes (the lists, an event, an artist, an
  // organiser, a collection) are the same for everyone, so the CDN keeps them for a minute and
  // serves a stale copy while it refreshes. Vercel's CDN refuses to cache a response that varies
  // on Cookie, so the web proxy says whether the visitor has a session (X-FF-Session: 1) and the
  // copy varies on that: a signed-in request never meets the shared one. The web app's own server
  // renders send X-FF-Session: render (they keep their own page cache, refreshed on every save). A
  // request that carries the header gets no shared copy at all, so nobody can store an anonymous
  // answer under it.
  // A serverless function may be frozen once it has answered: the waiting log lines leave first.
  if (ctx.flushLogs) app.addHook('onResponse', async () => { await ctx.flushLogs!(); });
  // A signed-in write may have taken a picture down or put a cover live: the CDN hears of it now,
  // not at the next minute's job (services/image-cdn.ts; never in the tests).
  if (ctx.imageCdn?.purge || ctx.imageCdn?.warm) {
    app.addHook('onResponse', async (req, reply) => {
      if (WRITE_METHODS.has(req.method) && req.session && reply.statusCode < 400) kickImageCdn(ctx);
    });
  }

  app.addHook('onSend', async (req, reply, payload) => {
    if (reply.hasHeader('cache-control')) return payload;
    if (req.session || reply.hasHeader('set-cookie')) reply.header('cache-control', 'private, no-store');
    else if ((req.method === 'GET' || req.method === 'HEAD') && reply.statusCode === 200 && !hasSessionCookie(req) && !req.headers['x-ff-session'] && (isPublicRead(req.url) || isLiveRead(req.url))) {
      // Only Vercel's CDN keeps the copy (it reads this header and passes it on to nobody); the
      // browser asks again every time, so signing in never shows a stale anonymous answer.
      reply.header('cache-control', 'public, max-age=0, must-revalidate');
      reply.header('vercel-cdn-cache-control', isLiveRead(req.url) ? 'max-age=2' : 'max-age=60, stale-while-revalidate=60');
      reply.header('vary', 'x-ff-session, x-lang, accept-language');
    }
    return payload;
  });

  // A NUL character is never text anyone typed, and Postgres refuses it (a 500 deep in a query):
  // an address, a query or a body that carries one is turned away first, as bad input.
  app.addHook('preValidation', async (req) => {
    if (req.url.includes('%00') || req.url.includes('\u0000') || hasNul(req.params) || hasNul(req.query) || hasNul(req.body)) {
      throw badRequest('invalid_input', L('That request has a character it cannot have', 'Yêu cầu có ký tự không hợp lệ'));
    }
  });

  // Impersonated sessions are read-only, and so is the admin who opened one until they end it.
  app.addHook('preHandler', async (req) => {
    if (!WRITE_METHODS.has(req.method) || !req.session) return;
    const path = req.routeOptions.url ?? '';
    if (req.session.readOnly && path !== '/auth/session') throw readOnlySession();
    if (req.session.user?.role === 'admin' && path.startsWith('/admin') && path !== '/admin/impersonation') {
      const active = await one(ctx.db, 'select 1 from sessions where impersonator_id = $1 and expires_at > $2', [req.session.user.id, ctx.clock.now()]);
      if (active) throw readOnlySession();
    }
  });

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof AppError) {
      return reply.code(err.status).send({ error: { code: err.code, message: err.text[req.lang], details: err.details } });
    }
    const e = err as { statusCode?: number; code?: string; message: string; error?: { code: string; message: string } };
    // The rate limiter throws its own response body.
    if (e.statusCode === 429 && e.error) return reply.code(429).send({ error: e.error });
    if (e.statusCode && e.statusCode < 500) {
      const code = e.code === 'FST_REQ_FILE_TOO_LARGE' ? 'file_too_large' : 'bad_request';
      return reply.code(e.statusCode).send({ error: { code, message: e.message } });
    }
    req.log.error(err);
    ctx.log(`unhandled error on ${req.method} ${req.url}: ${(err as Error).stack ?? err}`);
    ctx.errors.capture(err, { method: req.method, url: req.url, userId: req.session?.user?.id ?? null, requestId: req.id });
    return reply.code(500).send({ error: { code: 'internal', message: req.lang === 'en' ? 'Something went wrong' : 'Đã có lỗi xảy ra' } });
  });

  app.setNotFoundHandler((req, reply) => {
    reply.code(404).send({ error: { code: 'route_not_found', message: `${req.method} ${req.url}` } });
  });

  // Says where reads and writes go, so a deployment can be checked from outside.
  app.get('/health', async (req) => {
    await ctx.db.query('select 1');
    return {
      ok: true, time: ctx.clock.now(), environment: ctx.config.environment, database: ctx.db.provider, uploads: ctx.storage.kind,
      // Whether the web app's proxy signed this request: the check after deploying it on its own.
      webProxy: req.fromWebServer ? 'render' : req.clientIp !== req.ip ? 'visitor' : false,
    };
  });

  await app.register(authRoutes);
  await app.register(catalogRoutes);
  await app.register(discoveryRoutes);
  await app.register(meRoutes);
  await app.register(socialRoutes);
  await app.register(eventActionRoutes);
  await app.register(planRoutes);
  await app.register(liveRoutes);
  await app.register(uploadRoutes);
  await app.register(imageRoutes);
  await app.register(organizerEventRoutes);
  await app.register(organizerInsightRoutes);
  await app.register(organizerAudienceRoutes);
  await app.register(organizerInboxRoutes);
  await app.register(organizerAdRoutes);
  await app.register(embedRoutes);
  await app.register(calendarRoutes);
  await app.register(adminModerationRoutes);
  await app.register(adminCatalogRoutes);
  await app.register(adminPlatformRoutes);
  await app.register(adminOpsRoutes);
  await app.register(adminVenueRoutes);
  await app.register(adminOrganizerRoutes);
  await app.register(adminUserRoutes);
  await app.register(adminIngestRoutes);
  await app.register(adminPartnerRoutes);
  await app.register(adminAffiliateRoutes);
  await app.register(gearRoutes);
  await app.register(gigRoutes);
  await app.register(analyticsRoutes);
  await app.register(clientErrorRoutes);
  await app.register(brandRoutes);
  await app.register(blogRoutes);
  await app.register(newsRoutes);
  await app.register(styleRoutes);
  await app.register(learnRoutes);
  await app.register(trackRoutes);
  await app.register(geoRoutes);
  await app.register(momentRoutes);
  await app.register(mixRoutes);
  await app.register(feedbackRoutes);
  await app.register(devConsoleRoutes);
  await app.register(internalRoutes);
  await app.register(discussionRoutes);
  await app.register(chatRoutes);
  await app.register(communityRoutes);
  await app.register(seoRoutes);
  await app.register(nightRoutes);
  await app.register(collectionRoutes);
  await app.register(outboundRoutes);
  await app.register(agentRoutes);
  await app.register(roleRoutes);
  await app.register(artistRoutes);
  if (ctx.config.serveFrontend) await app.register(frontendRoutes);

  return app;
}
