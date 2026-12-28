import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { one } from '../db/index.ts';
import { AppError, badRequest, conflict, notFound, tooMany, unauthorized } from '../lib/errors.ts';
import { L } from '../lib/i18n.ts';
import { hashPassword, randomToken, sha256, sixDigitCode, verifyPassword } from '../lib/crypto.ts';
import { isEmail, normalizeEmail, normalizeVnPhone } from '../lib/contact.ts';
import { parse, uuid } from '../lib/validate.ts';
import { adminMethodOk, createSession, SESSION_COOKIE, setSessionCookie, type SignInMethod } from '../http/session.ts';
import { appendAudit } from '../services/audit.ts';
import { requireUser } from '../http/guards.ts';
import { enqueue } from '../services/notify.ts';
import { deliverDue } from '../services/messaging.ts';
import { inBackground } from '../lib/background.ts';
import { syncFriends } from '../services/friends.ts';
import type { Ctx } from '../context.ts';
import type { Queryable } from '../db/index.ts';
import type { OAuthKind } from '../services/oauth.ts';
import { personasOf } from '../services/roles.ts';
import { optedOut, personId } from '../services/analytics.ts';

const OTP_TTL_MS = 10 * 60_000;
const OTP_RESEND_MS = 30_000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_PER_HOUR = 5;

type OtpChannel = 'email' | 'zalo' | 'wa' | 'sms';

/** Normalises the identifier for a channel, or throws the design's per-channel error. */
export function identifierFor(channel: OtpChannel, raw: string): string {
  if (channel === 'email') {
    if (!isEmail(raw)) throw badRequest('invalid_email', L('That email address does not look right', 'Email chưa đúng định dạng'));
    return normalizeEmail(raw);
  }
  const phone = normalizeVnPhone(raw);
  if (!phone) {
    throw badRequest('invalid_phone', channel === 'wa'
      ? L('Enter the WhatsApp number with its country code', 'Nhập số WhatsApp kèm mã quốc gia')
      : L('Enter a valid Vietnamese phone number', 'Nhập số điện thoại Việt Nam hợp lệ'));
  }
  return phone;
}

/** Creates a challenge and queues the code on its channel. Enforces the resend cooldown and an hourly cap. */
export async function startOtp(
  ctx: Ctx, q: Queryable,
  opts: { purpose: 'auth' | 'reset' | 'connect' | 'staff'; channel: OtpChannel; identifier: string; userId?: string; link?: (challengeId: string, code: string) => string },
) {
  const now = ctx.clock.now();
  const recent = await one<any>(q,
    `select count(*)::int as n, max(resend_at) as resend_at from otp_challenges
      where identifier = $1 and created_at > $2`, [opts.identifier, new Date(now.getTime() - 3600_000)]);
  if (recent.resend_at && new Date(recent.resend_at) > now) {
    const wait = Math.ceil((new Date(recent.resend_at).getTime() - now.getTime()) / 1000);
    throw tooMany('otp_cooldown', L(`Wait ${wait}s before asking for another code`, `Chờ ${wait} giây để gửi lại mã`), { retryIn: wait });
  }
  if (recent.n >= OTP_PER_HOUR) {
    throw tooMany('otp_rate_limited', L('Too many codes requested. Try again in an hour.', 'Bạn đã yêu cầu quá nhiều mã. Thử lại sau một giờ.'));
  }
  const code = sixDigitCode();
  const row = await one<{ id: string }>(q,
    `insert into otp_challenges (purpose, channel, identifier, code_hash, user_id, created_at, expires_at, resend_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [opts.purpose, opts.channel, opts.identifier, sha256(`${opts.identifier}:${code}`), opts.userId ?? null,
      now, new Date(now.getTime() + OTP_TTL_MS), new Date(now.getTime() + OTP_RESEND_MS)]);
  const channel = opts.channel === 'wa' ? 'whatsapp' : opts.channel;
  // An email also carries a link that signs in with one tap (phase 17); the code stays for typing.
  await enqueue(q, opts.userId ?? null, channel, opts.identifier, 'otp', { code, lang: 'vi', ...(opts.link ? { link: opts.link(row!.id, code) } : {}) }, now);
  return {
    challengeId: row!.id,
    resendIn: OTP_RESEND_MS / 1000,
    expiresIn: OTP_TTL_MS / 1000,
    ...(ctx.config.exposeDevCodes ? { devCode: code } : {}),
  };
}

/**
 * Checks a code; burns an attempt on failure and consumes the challenge on success.
 * Deliberately not run inside a transaction: the failed-attempt counter must survive the
 * error that follows it, and consumption is a single conditional update so a code can't
 * be redeemed twice by concurrent requests.
 */
export async function checkOtp(ctx: Ctx, challengeId: string, code: string, purpose: string, channel?: OtpChannel) {
  const now = ctx.clock.now();
  // A code sent on one channel proves only that channel (looked up before anything is consumed).
  const ch = await one<any>(ctx.db, 'select * from otp_challenges where id = $1 and purpose = $2 and ($3::text is null or channel = $3)', [challengeId, purpose, channel ?? null]);
  if (!ch || ch.consumed_at) throw notFound(L('That code has already been used. Request a new one.', 'Mã đã được dùng. Hãy yêu cầu mã mới.'));
  if (new Date(ch.expires_at) <= now) throw badRequest('otp_expired', L('That code has expired. Request a new one.', 'Mã đã hết hạn. Hãy yêu cầu mã mới.'));
  if (ch.attempts >= OTP_MAX_ATTEMPTS) throw tooMany('otp_locked', L('Too many wrong codes. Request a new one.', 'Nhập sai quá nhiều lần. Hãy yêu cầu mã mới.'));
  if (!/^\d{6}$/.test(code) || sha256(`${ch.identifier}:${code}`) !== ch.code_hash) {
    const r = await one<any>(ctx.db, 'update otp_challenges set attempts = attempts + 1 where id = $1 returning attempts', [challengeId]);
    throw badRequest('otp_wrong', L('Enter the 6-digit code we sent', 'Nhập mã 6 số chúng tôi đã gửi'), { attemptsLeft: Math.max(0, OTP_MAX_ATTEMPTS - r.attempts) });
  }
  const consumed = await one(ctx.db,
    'update otp_challenges set consumed_at = $2 where id = $1 and consumed_at is null and attempts < $3 returning id', [challengeId, now, OTP_MAX_ATTEMPTS]);
  if (!consumed) throw notFound(L('That code has already been used. Request a new one.', 'Mã đã được dùng. Hãy yêu cầu mã mới.'));
  return ch as { identifier: string; channel: OtpChannel; user_id: string | null };
}

/** A user as the signed-in person sees themselves. `role` is what this session may do (see adminMethodOk). */
export function publicUser(u: any, method?: string | null, ctx?: Ctx) {
  const adminNeedsGoogle = u.role === 'admin' && !!ctx && !adminMethodOk(ctx, method ?? null);
  return {
    id: u.id, name: u.name, email: u.email, phone: u.phone, phoneVerified: !!u.phone_verified_at, city: u.city, photoUrl: u.photo_url,
    locale: u.locale, role: adminNeedsGoogle ? 'user' : u.role, adminNeedsGoogle, signupMethod: u.signup_method, interests: u.interests,
    hasPassword: !!u.password_hash, onboarded: !!u.onboarded_at,
    // Whether friends see the nights they go to: null until asked (migration 045).
    shareNights: (u.share_nights ?? null) as boolean | null,
  };
}

/** Admin rights for an allowlisted address its owner just proved with Google. */
export async function grantAllowlistedAdmin(ctx: Ctx, userId: string, email: string) {
  const row = await one<{ id: string; name: string }>(ctx.db, `update users set role = 'admin' where id = $1 and role <> 'admin' returning id, name`, [userId]);
  if (!row) return;
  ctx.log(`admin rights granted to ${email} (ADMIN_EMAIL, signed in with Google)`);
  await appendAudit(ctx.db, {
    at: ctx.clock.now(), actorType: 'system', actorId: null, actorLabel: 'ADMIN_EMAIL', action: 'admin.granted',
    targetType: 'user', targetId: userId, targetLabel: email, diff: [{ f: 'role', a: 'user', b: 'admin' }],
  });
}

export default async function authRoutes(app: FastifyInstance) {
  const ctx = app.ctx;

  const issue = async (reply: any, userId: string, created: boolean, method: SignInMethod) => {
    const { token, expiresAt } = await createSession(ctx.db, ctx.clock.now(), { kind: 'user', userId, method });
    setSessionCookie(ctx, reply, token, expiresAt);
    const user = await one<any>(ctx.db, 'select * from users where id = $1', [userId]);
    return { token, expiresAt, created, user: publicUser(user, method, ctx) };
  };

  /** A new account, counted once it exists: how it was made, never who (services/analytics.ts). */
  const signedUp = (req: FastifyRequest, user: { id: string; created: boolean }, kind: string) => {
    if (user.created && !optedOut(req.headers)) void ctx.analytics.capture('signed_up', personId(user.id), { kind });
  };

  const kick = () => inBackground(deliverDue(ctx.db, ctx.clock, ctx.transport), (e) => ctx.log(`otp delivery failed: ${e}`));

  // Password guessing: 10 failures per identifier (or per IP) in 15 minutes, then wait.
  const failures = new Map<string, number[]>();
  const LOGIN_WINDOW_MS = 15 * 60_000;
  const LOGIN_MAX_FAILURES = 10;
  const recentFailures = (key: string) => (failures.get(key) ?? []).filter((t) => ctx.clock.now().getTime() - t < LOGIN_WINDOW_MS);
  const noteFailure = (key: string) => {
    failures.set(key, [...recentFailures(key), ctx.clock.now().getTime()]);
    if (failures.size > 50_000) failures.clear();
  };

  const allowedRedirect = (uri: string) => {
    const origin = new URL(uri).origin;
    return [...ctx.config.corsOrigins, ctx.config.publicBaseUrl].some((o) => { try { return new URL(o).origin === origin; } catch { return false; } });
  };

  /** Step 1 of sign-up or log-in: a 6-digit code by email (with a one-tap link), SMS, Zalo or WhatsApp. */
  app.post('/auth/otp/start', async (req) => {
    const body = parse(z.object({ channel: z.enum(['email', 'sms', 'zalo', 'wa']), identifier: z.string().min(3).max(200), redirectUri: z.string().url().max(2000).optional() }), req.body);
    const identifier = identifierFor(body.channel, body.identifier);
    const site = siteOf(req);
    const redirect = body.redirectUri && allowedRedirect(body.redirectUri) ? body.redirectUri : null;
    const link = body.channel === 'email'
      ? (id: string, code: string) => `${site}/auth/email/${id}/${code}${redirect ? '?redirect=' + encodeURIComponent(redirect) : ''}`
      : undefined;
    const out = await ctx.db.tx((q) => startOtp(ctx, q, { purpose: 'auth', channel: body.channel, identifier, link }));
    kick();
    return out;
  });

  /**
   * A proven email signs in, or makes the account (phase 17: no password step; a password is
   * optional, set from the profile). An address typed into someone's profile proves nothing: the
   * person who just proved it gets it, on an account of their own. A guest's account (a ticket
   * bought with that email, signup_method 'guest') is theirs the moment they prove the address.
   */
  const signInByEmail = async (email: string): Promise<{ id: string; created: boolean }> => {
    const now = ctx.clock.now();
    return ctx.db.tx(async (q) => {
      let existing = await one<{ id: string; email_verified_at: Date | null; signup_method: string }>(q, 'select id, email_verified_at, signup_method from users where email = $1', [email]);
      if (existing && !existing.email_verified_at && existing.signup_method !== 'guest') {
        await q.query('update users set email = null where id = $1', [existing.id]);
        existing = null;
      }
      if (existing) {
        if (!existing.email_verified_at) await q.query('update users set email_verified_at = $2 where id = $1', [existing.id, now]);
        return { id: existing.id as string, created: false };
      }
      const made = await one<{ id: string }>(q, `insert into users (email, email_verified_at, signup_method, created_at) values ($1, $2, 'email', $2) returning id`, [email, now]);
      return { id: made!.id as string, created: true };
    });
  };

  /** Step 2. The code signs in, creating the account on first use: by email, SMS, Zalo or WhatsApp. */
  app.post('/auth/otp/verify', async (req, reply) => {
    const body = parse(z.object({ challengeId: z.string().uuid(), code: z.string() }), req.body);
    const ch = await checkOtp(ctx, body.challengeId, body.code, 'auth');
    const now = ctx.clock.now();
    if (ch.channel === 'email') {
      const user = await signInByEmail(ch.identifier);
      signedUp(req, user, 'email');
      return issue(reply, user.id, user.created, 'email');
    }
    // How the account was made: 'sms' proves the number only; Zalo and WhatsApp also link the app.
    const method = ch.channel === 'wa' ? 'wa' : ch.channel === 'sms' ? 'sms' : 'zalo';
    const user = await ctx.db.tx(async (q) => {
      const found = await one<any>(q, 'select id, phone_verified_at from users where phone = $1', [ch.identifier]);
      if (found?.phone_verified_at) return { id: found.id, created: false };
      // A number typed into someone's profile proves nothing, so it never signs anyone in to
      // that account: the person who just proved it gets the number, on an account of their own.
      if (found) await q.query('update users set phone = null where id = $1', [found.id]);
      const created = await one<any>(q,
        `insert into users (phone, phone_verified_at, signup_method, created_at) values ($1, $3, $2, $3) returning id`, [ch.identifier, method, now]);
      if (method === 'zalo') {
        await q.query(`insert into social_connections (user_id, provider, external_id) values ($1, 'zalo', $2) on conflict do nothing`, [created!.id, ch.identifier]);
      }
      return { id: created!.id, created: true };
    });
    signedUp(req, user, method);
    return issue(reply, user.id, user.created, 'phone');
  });

  /** The one-tap link in the email: the same code, then the page it came from with ?auth=email&via=…. */
  app.get<{ Params: { challenge: string; code: string }; Querystring: { redirect?: string } }>('/auth/email/:challenge/:code', async (req, reply) => {
    const fallback = `${siteOf(req)}/`;
    const target = req.query.redirect && allowedRedirect(req.query.redirect) ? req.query.redirect : fallback;
    const back = (params: Record<string, string>) => {
      const u = new URL(target);
      for (const k of ['auth', 'via', 'auth_error']) u.searchParams.delete(k);
      for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
      return reply.redirect(u.toString(), 302);
    };
    let ch;
    try {
      ch = await checkOtp(ctx, parse(uuid, req.params.challenge), req.params.code, 'auth', 'email');
    } catch (e) {
      return back({ auth_error: e instanceof AppError ? e.code : 'otp_wrong' });
    }
    const user = await signInByEmail(ch.identifier);
    signedUp(req, user, 'email');
    const { token, expiresAt } = await createSession(ctx.db, ctx.clock.now(), { kind: 'user', userId: user.id, method: 'email' });
    setSessionCookie(ctx, reply, token, expiresAt);
    return back({ auth: 'email', via: user.created ? 'signup' : 'signin' });
  });

  /** Set a password (password reset): 8+ characters. */
  app.post('/auth/password', async (req, reply) => {
    const body = parse(z.object({ token: z.string().min(10), password: z.string().max(200), passwordConfirm: z.string().max(200).optional() }), req.body);
    if (body.password.length < 8) throw badRequest('password_too_short', L('Use at least 8 characters', 'Dùng ít nhất 8 ký tự'));
    if (body.passwordConfirm !== undefined && body.passwordConfirm !== body.password) {
      throw badRequest('password_mismatch', L('The two passwords do not match', 'Hai mật khẩu không khớp'));
    }
    const now = ctx.clock.now();
    const hash = await hashPassword(body.password);
    const result = await ctx.db.tx(async (q) => {
      const t = await one<any>(q, 'select * from password_tokens where token_hash = $1 for update', [sha256(body.token)]);
      if (!t || t.used_at || new Date(t.expires_at) <= now) {
        throw badRequest('token_expired', L('This link has expired. Start again.', 'Liên kết đã hết hạn. Hãy làm lại từ đầu.'));
      }
      await q.query('update password_tokens set used_at = $2 where token_hash = $1', [t.token_hash, now]);
      if (t.user_id) {
        await q.query('update users set password_hash = $2, email_verified_at = coalesce(email_verified_at, $3) where id = $1', [t.user_id, hash, now]);
        return { id: t.user_id, created: false };
      }
      const clash = await one(q, 'select 1 from users where email = $1', [t.email]);
      if (clash) throw conflict('email_taken', L('An account with this email already exists', 'Email này đã có tài khoản'));
      const u = await one<any>(q, `insert into users (email, password_hash, signup_method, created_at, email_verified_at) values ($1,$2,'email',$3,$3) returning id`, [t.email, hash, now]);
      return { id: u!.id, created: true };
    });
    signedUp(req, result, 'email');
    return issue(reply, result.id, result.created, 'email');
  });

  /** Log in with an email or phone number and a password. */
  app.post('/auth/login', async (req, reply) => {
    const body = parse(z.object({ identifier: z.string().min(3).max(200), password: z.string().min(1).max(200) }), req.body);
    const id = body.identifier.includes('@') ? normalizeEmail(body.identifier) : normalizeVnPhone(body.identifier);
    if (!id) throw badRequest('invalid_identifier', L('Enter your email or phone number', 'Nhập email hoặc số điện thoại'));
    const keys = [`id:${id}`, `ip:${req.clientIp}`];
    if (keys.some((k) => recentFailures(k).length >= LOGIN_MAX_FAILURES)) {
      throw tooMany('login_rate_limited', L('Too many attempts. Try again in 15 minutes or reset your password.', 'Thử quá nhiều lần. Thử lại sau 15 phút hoặc đặt lại mật khẩu.'));
    }
    const user = await one<any>(ctx.db, 'select id, password_hash from users where email = $1 or phone = $1', [id]);
    const ok = await verifyPassword(body.password, user?.password_hash ?? null);
    if (!user || !ok) {
      keys.forEach(noteFailure);
      throw new AppError(401, 'invalid_credentials', L('Email or password is wrong', 'Email hoặc mật khẩu chưa đúng'));
    }
    failures.delete(`id:${id}`);
    return issue(reply, user.id, false, 'password');
  });

  /** Forgot password: email a code, then exchange it for a reset token used with POST /auth/password. */
  app.post('/auth/password/reset', async (req) => {
    const body = parse(z.object({ email: z.string() }), req.body);
    const email = identifierFor('email', body.email);
    const user = await one<any>(ctx.db, 'select id from users where email = $1', [email]);
    // Same response either way so the endpoint can't be used to probe for accounts.
    if (!user) return { challengeId: null, resendIn: OTP_RESEND_MS / 1000, expiresIn: OTP_TTL_MS / 1000 };
    const out = await ctx.db.tx((q) => startOtp(ctx, q, { purpose: 'reset', channel: 'email', identifier: email, userId: user.id }));
    kick();
    return out;
  });

  app.post('/auth/password/reset/verify', async (req) => {
    const body = parse(z.object({ challengeId: z.string().uuid(), code: z.string() }), req.body);
    const ch = await checkOtp(ctx, body.challengeId, body.code, 'reset');
    const token = randomToken();
    await ctx.db.query(
      `insert into password_tokens (token_hash, purpose, email, user_id, expires_at) values ($1, 'reset', $2, $3, $4)`,
      [sha256(token), ch.identifier, ch.user_id, new Date(ctx.clock.now().getTime() + 30 * 60_000)]);
    return { resetToken: token };
  });

  // ---- Google, Facebook, Instagram ----------------------------------------------------------

  /**
   * Which ways in work here, so a sign-in screen offers only those. Google is the main one;
   * Facebook and Instagram are linked accounts; Zalo and WhatsApp prove a phone number with a
   * code; the password is for accounts that set one (organisers, the team).
   */
  app.get('/auth/providers', async (_req, reply) => {
    const codes = ctx.config.exposeDevCodes;
    return reply.header('cache-control', 'public, max-age=60').send({
      google: !!ctx.oauth.google, fb: !!ctx.oauth.fb, ig: !!ctx.oauth.ig, tiktok: !!ctx.oauth.tiktok,
      // A real SMS or Zalo provider (phase 17), or the operator's webhook, or the dev codes of a preview.
      sms: !!ctx.config.sms || !!ctx.config.messagingWebhook || codes,
      zalo: !!ctx.config.zns || !!ctx.config.messagingWebhook || codes, wa: !!ctx.config.messagingWebhook || codes,
      email: !!ctx.config.smtp || codes, password: true,
    });
  });

  const OAUTH_COOKIE = 'ff_oauth';
  const providerOf = (raw: string) => parse(z.enum(['google', 'fb', 'ig', 'tiktok']), raw);
  /**
   * Where each provider sends the browser back: one fixed address per provider and site, as
   * Google requires. The site is this API's own, or the web app's when its proxy signed the
   * request (each needs its return address registered with the provider).
   */
  const siteOf = (req: FastifyRequest) => req.webOrigin ?? ctx.config.publicBaseUrl;
  const callbackUrl = (provider: OAuthKind, site: string) => `${site}/auth/oauth/${provider}/return`;

  /** Get the provider's sign-in page; it comes back to /auth/oauth/:provider/return, then to `redirectUri`. */
  app.get<{ Params: { provider: string } }>('/auth/oauth/:provider/start', async (req, reply) => {
    const provider = providerOf(req.params.provider);
    const { redirectUri } = parse(z.object({ redirectUri: z.string().url() }), req.query);
    if (!allowedRedirect(redirectUri)) throw badRequest('redirect_not_allowed', L('That return address is not allowed', 'Địa chỉ quay lại không được phép'));
    const impl = ctx.oauth[provider];
    if (!impl) throw badRequest('provider_unavailable', L('This sign-in option is not available right now', 'Cách đăng nhập này tạm thời chưa dùng được'));
    const state = randomToken(18);
    await ctx.db.query(
      'insert into oauth_states (state, provider, user_id, redirect_uri, expires_at) values ($1,$2,$3,$4,$5)',
      [state, provider, req.session?.user?.id ?? null, redirectUri, new Date(ctx.clock.now().getTime() + 10 * 60_000)]);
    // The same browser must finish what it started: the state also rides in a cookie.
    reply.setCookie(OAUTH_COOKIE, state, { httpOnly: true, sameSite: 'lax', secure: ctx.config.cookieSecure, path: '/auth/oauth', maxAge: 600 });
    return { url: impl.authorizeUrl(state, callbackUrl(provider, siteOf(req))), state };
  });

  /**
   * The provider sends the browser back here. Without a session this signs in (creating the
   * account on first use); with the session that started it, it links the account. Either way
   * the browser goes on to the page it came from, with ?auth=<provider>&via=signin|signup|connect,
   * or ?auth_error=<code> when something went wrong.
   */
  app.get<{ Params: { provider: string }; Querystring: Record<string, string> }>('/auth/oauth/:provider/return', async (req, reply) => {
    const provider = providerOf(req.params.provider);
    const q = req.query;
    const fallback = `${siteOf(req)}/`;
    const back = (target: string, params: Record<string, string>) => {
      const u = new URL(allowedRedirect(target) ? target : fallback);
      for (const k of ['auth', 'via', 'auth_error']) u.searchParams.delete(k);
      for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
      reply.clearCookie(OAUTH_COOKIE, { path: '/auth/oauth' });
      return reply.redirect(u.toString(), 302);
    };
    const st = q.state ? await one<any>(ctx.db, 'delete from oauth_states where state = $1 and provider = $2 returning *', [q.state, provider]) : null;
    const target = st?.redirect_uri ?? fallback;
    if (q.error) return back(target, { auth_error: q.error === 'access_denied' ? 'cancelled' : 'oauth_failed' });
    if (!st || new Date(st.expires_at) <= ctx.clock.now() || !q.code) return back(target, { auth_error: 'oauth_state_invalid' });
    if (req.cookies?.[OAUTH_COOKIE] !== q.state) return back(target, { auth_error: 'oauth_state_invalid' });
    try {
      const done = await completeOAuth(provider, q.code, st, siteOf(req));
      if (done.userId) {
        signedUp(req, { id: done.userId, created: done.via === 'signup' }, provider);
        const { token, expiresAt } = await createSession(ctx.db, ctx.clock.now(), { kind: 'user', userId: done.userId, method: provider });
        setSessionCookie(ctx, reply, token, expiresAt);
      }
      return back(target, { auth: provider, via: done.via });
    } catch (e) {
      return back(target, { auth_error: e instanceof AppError ? e.code : 'oauth_failed' });
    }
  });

  /** Exchange the code, then sign in, create the account, or link it to the signed-in one. */
  const completeOAuth = async (provider: OAuthKind, code: string, st: any, site: string): Promise<{ via: 'signin' | 'signup' | 'connect'; userId: string | null }> => {
    const impl = ctx.oauth[provider];
    if (!impl) throw badRequest('provider_unavailable', L('This sign-in option is not available right now', 'Cách đăng nhập này tạm thời chưa dùng được'));
    const now = ctx.clock.now();
    let profile;
    try {
      profile = await impl.exchange(code, callbackUrl(provider, site));
    } catch (e) {
      ctx.log(`oauth exchange failed: ${e}`);
      throw badRequest('oauth_failed', L('We could not confirm that account. Try again.', 'Chưa xác nhận được tài khoản. Hãy thử lại.'));
    }
    // An address the provider has confirmed may find an existing account; Google always confirms Gmail.
    const email = profile.email && (profile.emailVerified || provider === 'fb') ? normalizeEmail(profile.email) : null;
    const holder = await one<any>(ctx.db, 'select user_id from social_connections where provider = $1 and external_id = $2', [provider, profile.externalId]);
    const link = async (q: Queryable, userId: string) => {
      await q.query(
        `insert into social_connections (user_id, provider, external_id, display_name) values ($1,$2,$3,$4)
         on conflict (user_id, provider) do update set external_id = excluded.external_id, display_name = excluded.display_name, connected_at = now()`,
        [userId, provider, profile.externalId, profile.name]);
      await q.query(`update users set name = case when name = '' then $2 else name end, photo_url = coalesce(photo_url, $3) where id = $1`,
        [userId, profile.name, profile.photoUrl ?? null]);
      if (email) {
        await q.query(`update users set email = $2, email_verified_at = $3 where id = $1 and email is null and not exists (select 1 from users where email = $2)`, [userId, email, now]);
        await q.query('update users set email_verified_at = $3 where id = $1 and email = $2 and email_verified_at is null', [userId, email, now]);
      }
    };

    if (st.user_id) {
      if (holder && holder.user_id !== st.user_id) {
        throw conflict('connection_taken', L('That account is already linked to another FeestFinder user', 'Tài khoản này đã liên kết với người dùng khác'));
      }
      await ctx.db.tx((q) => link(q, st.user_id));
      if (provider === 'fb' || provider === 'ig') await syncFriends(ctx, st.user_id, provider, profile.accessToken);
      return { via: 'connect', userId: null };
    }

    const user = await ctx.db.tx(async (q) => {
      if (holder) return { id: holder.user_id as string, created: false };
      // Only a proven address finds an account; one typed into a profile gives way to its owner.
      const byEmail = email ? await one<any>(q, 'select id from users where email = $1 and email_verified_at is not null', [email]) : null;
      if (email && !byEmail) await q.query('update users set email = null where email = $1 and email_verified_at is null', [email]);
      const u = byEmail ?? await one<any>(q,
        `insert into users (name, email, photo_url, signup_method, created_at, email_verified_at) values ($1,$2,$3,$4,$5,$6) returning id`,
        [profile.name, email, profile.photoUrl ?? null, provider, now, email ? now : null]);
      await link(q, u!.id);
      return { id: u!.id as string, created: !byEmail };
    });
    if (provider === 'fb' || provider === 'ig') await syncFriends(ctx, user.id, provider, profile.accessToken);
    // The admin allowlist: an address Google has confirmed, on the list, gets admin rights.
    if (provider === 'google' && email && ctx.config.adminEmails.includes(email)) await grantAllowlistedAdmin(ctx, user.id, email);
    return { via: user.created ? 'signup' : 'signin', userId: user.id };
  };

  /** Log out; for an impersonated session this also ends impersonation. */
  app.delete('/auth/session', async (req, reply) => {
    const s = req.session;
    if (!s) throw unauthorized();
    await ctx.db.query('delete from sessions where token_hash = $1', [s.tokenHash]);
    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    return { ok: true };
  });

  // ?optional=1 answers a visitor who is not signed in with {user: null} instead of a 401,
  // so a page that only wants to know does not log an error on every load. Both answers carry the
  // API's clock (`time`), which the site's countdowns and "today" follow: a page asks nothing else.
  app.get<{ Querystring: { optional?: string } }>('/auth/session', async (req) => {
    if (!req.session && req.query.optional === '1') return { user: null, time: ctx.clock.now() };
    const s = requireUser(req);
    const user = await one<any>(ctx.db, 'select * from users where id = $1', [s.user.id]);
    const orgs = await ctx.db.query<any>(
      `select o.id, o.slug, o.name, m.role from organizer_members m join organizers o on o.id = m.organizer_id where m.user_id = $1`, [s.user.id]);
    return { user: publicUser(user, s.method, ctx), organizers: orgs.rows, readOnly: s.readOnly, impersonatedBy: s.impersonatorId, ...(await personasOf(ctx.db, s.user.id)), time: ctx.clock.now() };
  });
}
