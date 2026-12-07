import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Ctx } from '../../context.ts';
import type { Queryable } from '../../db/index.ts';
import { json, many, one } from '../../db/index.ts';
import { badRequest, conflict, notFound } from '../../lib/errors.ts';
import { fill, GENRES, L, REJECT_REASONS, type Localized } from '../../lib/i18n.ts';
import { cityAt, citySlug, ensureCity, timezoneOf } from '../../lib/places.ts';
import { ARTIST_LINK, ORGANIZER_TYPE, type OrganizerType } from '../../lib/network.ts';
import { cleanOrgLinks } from '../../services/organizers.ts';
import { EVENT_TYPES, isStyle } from '../../lib/styles.ts';
import { isEmail, normalizeEmail } from '../../lib/contact.ts';
import { vnd } from '../../lib/format.ts';
import { atVn, atZone, dateIn, daysBetween, toMinutes, addDays, vnDate } from '../../lib/time.ts';
import { baseOf } from '../../lib/frame.ts';
import { dateStr, imageUrl, localized, parse, timeStr, uuid } from '../../lib/validate.ts';
import { imageChange } from '../../services/remote-images.ts';
import { BANKS } from '../../lib/vietqr.ts';
import { requireOrganizer, requireOwnEvent, teamSession } from '../../http/guards.ts';
import { approveListing, askForReview } from '../admin/moderation.ts';
import { appendAudit } from '../../services/audit.ts';
import { draftFacts, refreshDerived, reviewSnapshot } from '../../services/events.ts';
import { qualityScore, searchScore, type SearchFacts } from '../../services/quality.ts';
import { assessRisk } from '../../services/risk.ts';
import { inBackground } from '../../lib/background.ts';
import { askArtistsToConfirm, isLiveEvent } from '../../services/lineup.ts';
import { notifyUser } from '../../services/notify.ts';
import type { Row } from '../../db/rows.ts';
import { artistKey } from '../../services/artists.ts';
import { freshEventSlug, settleEventSlug } from '../../services/event-slug.ts';

export const STATUS_LABEL: Record<string, Localized> = {
  draft: L('Draft', 'Nháp'),
  in_review: L('In review', 'Đang duyệt'),
  live: L('Live', 'Đang đăng'),
  rejected: L('Sent back', 'Bị trả lại'),
  removed: L('Taken down', 'Đã hạ'),
  cancelled: L('Cancelled', 'Đã huỷ'),
  // A Feest Radar find cleared a day after it ended (services/ingest/expire.ts).
  expired: L('Ended · cleared by Radar', 'Đã qua · Radar dọn'),
};

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function presentDraft(ev: any) {
  return {
    id: ev.id, slug: ev.slug, status: ev.status, statusLabel: STATUS_LABEL[ev.status],
    // A change to a live listing waiting for the team (the listing stays live meanwhile).
    reviewPending: ev.needs_review_at ? { at: ev.needs_review_at, fields: ev.needs_review_fields ?? [] } : null,
    title: ev.title, genre: ev.genre, description: ev.description,
    city: ev.city, currency: ev.currency, styles: ev.styles ?? [], eventType: ev.event_type ?? null,
    logoUrl: ev.logo_url, coverUrl: ev.cover_url,
    startsOn: ev.starts_on, endsOn: ev.ends_on, startTime: ev.start_time, endTime: ev.end_time,
    venue: { id: ev.venue_id, name: ev.venue_name, address: ev.address, area: ev.area, lat: ev.lat, lng: ev.lng, resolved: !!ev.venue_id || ev.lat !== null },
    entryMode: ev.entry_mode, priceFrom: ev.price_from, capacity: ev.capacity, age: ev.age, dressCode: ev.dress_code ?? null, entryNote: ev.entry_note ?? null, lineup: ev.lineup,
    ticketUrl: ev.ticket_url, ticketLinks: ev.ticket_links ?? [], eventUrl: ev.event_url, brandUrl: ev.brand_url, soldOut: !!ev.sold_out,
    submittedAt: ev.submitted_at, publishedAt: ev.published_at,
    quality: qualityScore(draftFacts(ev)),
  };
}

/** Ready to submit: the fields review can't work without, plus the logo and own event page the wizard asks for. */
export function missingForSubmit(ev: any): string[] {
  const missing: string[] = [];
  if (!ev.title?.trim()) missing.push('title');
  if (!ev.starts_on || !ev.start_time || !ev.end_time) missing.push('dates');
  if (!ev.venue_name) missing.push('venue');
  if (ev.entry_mode === 'paid' && (!ev.price_from || !ev.ticket_url)) missing.push('price');
  if (!ev.logo_url) missing.push('logo');
  // A real picture on every listing someone sends in (design v2 phase 8: the art direction asks for a 16:9 cover).
  if (!ev.cover_url) missing.push('cover');
  if (!ev.event_url) missing.push('eventUrl');
  return missing;
}

export const DraftInput = z.object({
  title: z.string().max(120),
  genre: z.enum(GENRES).nullable(),
  description: localized,
  logoUrl: imageUrl.nullable(),
  coverUrl: imageUrl.nullable(),
  startsOn: dateStr.nullable(),
  endsOn: dateStr.nullable(),
  startTime: timeStr.nullable(),
  endTime: timeStr.nullable(),
  venueId: uuid.nullable(),
  venueName: z.string().max(160).nullable(),
  address: z.string().max(240).nullable(),
  area: z.string().max(60).nullable(),
  entryMode: z.enum(['free', 'paid', 'donation']),
  priceFrom: z.number().int().min(0).max(100_000_000),
  capacity: z.number().int().min(1).max(500_000).nullable(),
  age: z.enum(['All ages', '16+', '18+']),
  /** What the night asks people to wear: one line, 120 characters at most; empty means none is asked. */
  dressCode: z.string().trim().max(120).nullable().transform((v) => v || null),
  /** How to get in: the floor, the gate or the entrance, one line; empty means none is given. */
  entryNote: z.string().trim().max(200).nullable().transform((v) => v || null),
  /** The pin on the map: the venue's, or one the organiser set (a pair: both numbers, or both null). */
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  lineup: z.array(z.string().trim().min(1).max(100)).max(80),
  ticketUrl: z.string().url().nullable(),
  /** More sellers, each for the viewers of some countries (ISO codes); the main link serves everyone else. */
  ticketLinks: z.array(z.object({
    url: z.string().trim().url().max(1000).refine((u) => /^https:\/\//i.test(u), 'https only'),
    countries: z.array(z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/)).min(1).max(30).transform((c) => [...new Set(c)]),
  })).max(5),
  eventUrl: z.string().url().nullable(),
  brandUrl: z.string().url().nullable(),
  /** A city by slug: a built-in or launched one, or one a place created (services/geo.ts); applyDraft checks it exists. */
  city: z.string().trim().min(1).max(40),
  styles: z.array(z.string().refine(isStyle, 'unknown style')).max(5),
  eventType: z.enum(EVENT_TYPES).nullable(),
  /** The seller's page says it is sold out (FeestFinder sells no tickets, so the organiser says so). */
  soldOut: z.boolean(),
}).partial();

/** Edits to these on a live listing wait for the team's review (the listing stays live meanwhile). */
export const REVIEWED_FIELDS = ['title', 'startsOn', 'endsOn', 'startTime', 'endTime', 'venueId', 'venueName', 'entryMode', 'priceFrom', 'coverUrl'];

const FIELD_COLUMN: Record<string, string> = {
  title: 'title', startsOn: 'starts_on', endsOn: 'ends_on', startTime: 'start_time', endTime: 'end_time',
  venueId: 'venue_id', venueName: 'venue_name', entryMode: 'entry_mode', priceFrom: 'price_from', coverUrl: 'cover_url',
};

/** Whether an edit leaves a reviewed field as it was (an unchanged field sent along with the form is not a change). */
function sameValue(ev: any, field: string, value: unknown): boolean {
  const cur = ev[FIELD_COLUMN[field]];
  // A cover framed anew is the same picture: nothing for the team to look at again.
  if (field === 'coverUrl') {
    const base = (v: unknown) => (typeof v === 'string' && v ? baseOf(v) : null);
    return base(cur) === base(value);
  }
  const a = cur instanceof Date ? cur.toISOString().slice(0, 10) : cur == null ? null : String(cur).slice(0, field === 'startTime' || field === 'endTime' ? 5 : undefined);
  const b = value == null || value === '' ? null : String(value);
  return a === b;
}

/**
 * An edit to a listing, from Studio or from the organiser's connected calendar (growth plan
 * card 1): it applies at once; on a live listing a change to a reviewed field also waits in the
 * review queue with what it was before (migration 040), so the page never stops for an edit.
 * What the team changes needs no review. Returns the reviewed fields that changed.
 */
export async function proposeRevision(q: Queryable, ev: Row<'events'>, body: z.infer<typeof DraftInput>, now: Date, o: { team?: boolean } = {}): Promise<string[]> {
  const changed = ev.status === 'live' && !o.team ? REVIEWED_FIELDS.filter((f) => (body as any)[f] !== undefined && !sameValue(ev, f, (body as any)[f])) : [];
  await applyDraft(q, ev.id, body);
  if (!changed.length) return changed;
  // The first pending change keeps its time (the queue's clock) and its "before"; later ones add fields.
  await q.query(
    `update events set needs_review_at = coalesce(needs_review_at, $2),
            needs_review_fields = (select array(select distinct unnest(needs_review_fields || $3::text[]))),
            needs_review_before = coalesce(needs_review_before, $4::jsonb)
      where id = $1`,
    [ev.id, now, changed, json(reviewSnapshot(ev))]);
  const risk = await assessRisk(q, ev.id, now);
  await q.query('update events set risk_score = $2, risk_factors = $3, signals = $4, flag = $5 where id = $1',
    [ev.id, risk.score, json(risk.factors), json(risk.signals), risk.flag]);
  const by = await one<{ name: string }>(q, 'select name from organizers where id = $1', [ev.organizer_id]);
  await askForReview(q, now, ev, by?.name ?? '', true);
  return changed;
}

export async function applyDraft(q: Queryable, id: string, body: z.infer<typeof DraftInput>) {
  const set: Record<string, unknown> = {};
  const map: Record<string, string> = {
    title: 'title', genre: 'genre', logoUrl: 'logo_url', coverUrl: 'cover_url', startsOn: 'starts_on', endsOn: 'ends_on',
    startTime: 'start_time', endTime: 'end_time', entryMode: 'entry_mode', priceFrom: 'price_from', capacity: 'capacity',
    age: 'age', dressCode: 'dress_code', entryNote: 'entry_note', ticketUrl: 'ticket_url', eventUrl: 'event_url', brandUrl: 'brand_url', address: 'address', area: 'area', venueName: 'venue_name',
    city: 'city', eventType: 'event_type', soldOut: 'sold_out',
  };
  for (const [k, col] of Object.entries(map)) if ((body as any)[k] !== undefined) set[col] = (body as any)[k];
  if (body.description) set.description = json(body.description);
  if (body.ticketLinks) set.ticket_links = json(body.ticketLinks);
  if (body.lineup) { set.lineup = body.lineup; set.artists = body.lineup; }
  if (body.styles) set.styles = [...new Set(body.styles)];
  if (body.entryMode === 'free') set.price_from = 0;
  if (body.startsOn && body.endsOn === undefined) set.ends_on = body.startsOn;
  if (body.endsOn && body.startsOn && body.endsOn < body.startsOn) throw badRequest('dates_order', L('The end date is before the start date', 'Ngày kết thúc trước ngày bắt đầu'));
  // A venue from the registry says where the night is: its pin, and the city that pin is in.
  let venueCity: string | null = null;
  if (body.venueId !== undefined) {
    if (body.venueId) {
      const v = await one<any>(q, 'select * from venues where id = $1', [body.venueId]);
      if (!v) throw badRequest('venue_unknown', L('Pick a venue from the list', 'Chọn địa điểm trong danh sách'));
      venueCity = cityAt(v.lat, v.lng) ?? v.city;
      Object.assign(set, { venue_id: v.id, venue_name: v.name, area: v.area, lat: v.lat, lng: v.lng });
      // The venue's address fills in only when the organiser sent none (an edited address stays).
      if (body.address === undefined) set.address = v.address;
    } else {
      // Free-typed venue: no pin until the organiser places one on the map or a moderator does.
      Object.assign(set, { venue_id: null, lat: null, lng: null });
    }
  }
  // A pin is a pair: both numbers, or both null (cleared), never one alone.
  if ((body.lat === undefined) !== (body.lng === undefined) || (body.lat === null) !== (body.lng === null)) {
    throw badRequest('pin_pair', L('A pin needs both a latitude and a longitude', 'Ghim cần cả vĩ độ và kinh độ'));
  }
  // The pin the organiser set on the map (it replaces a venue's).
  if (body.lat !== undefined && body.lng !== undefined) Object.assign(set, { lat: body.lat, lng: body.lng });
  // The city follows the pin (any city, a place created one included), else the venue's own city. A city sent in the
  // body is the organiser's choice and stays; a city nobody knows is refused.
  if (body.city !== undefined && !(await ensureCity(q, body.city))) {
    throw badRequest('city_unknown', L('Pick the city from the list', 'Chọn thành phố trong danh sách'));
  }
  if (body.venueId || body.lat !== undefined) {
    const city = cityAt(set.lat as number | null, set.lng as number | null) ?? venueCity;
    if (city && body.city === undefined) set.city = city;
  }
  // The night is sold in its city's money, until it is live (a live night keeps the currency its price was set in).
  const picked = typeof set.city === 'string' ? await ensureCity(q, set.city) : null;
  if (body.coverUrl !== undefined) {
    const up = body.coverUrl ? await one<{ sha256: string }>(q, 'select sha256 from uploads where url = $1', [baseOf(body.coverUrl)]) : null;
    set.cover_sha256 = up?.sha256 ?? null;
  }
  if (body.ticketUrl !== undefined) set.ticket_link_status = body.ticketUrl ? 'unchecked' : null;
  const keys = Object.keys(set);
  if (keys.length) await q.query(`update events set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1`, [id, ...keys.map((k) => set[k])]);
  if (picked) await q.query(`update events set currency = $2 where id = $1 and status <> 'live'`, [id, picked.currency]);
  if (body.title !== undefined) await settleEventSlug(q, id);
  await refreshDerived(q, id);
}

export default async function organizerEventRoutes(app: FastifyInstance) {
  const ctx = app.ctx;

  // ---- business profile --------------------------------------------------------

  app.get('/organizer/profile', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const o = await one<any>(ctx.db, 'select * from organizers where id = $1', [org.organizerId]);
    const members = await many<any>(ctx.db, 'select u.id, u.name, u.email, m.role from organizer_members m join users u on u.id = m.user_id where m.organizer_id = $1', [o.id]);
    return {
      id: o.id, slug: o.slug, name: o.name, initials: o.initials, type: o.type, bio: o.bio, logoUrl: o.logo_url, website: o.website,
      legalName: o.legal_name, taxCode: o.tax_code, address: o.address, email: o.email, hotline: o.hotline, zalo: o.zalo,
      contactName: o.contact_name, contactRole: o.contact_role, verified: o.verification_state === 'verified', verificationState: o.verification_state,
      markets: o.markets, styles: o.styles, openForSubmissions: o.open_for_submissions, coverUrl: o.cover_url, links: o.links,
      bank: o.bank_account_no ? { bankName: o.bank_name, accountMasked: `•••• ${o.bank_account_no.slice(-4)}`, accountName: o.bank_account_name, verified: o.bank_verified } : null,
      members, myRole: org.role,
    };
  });

  app.patch('/organizer/profile', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const body = parse(z.object({
      name: z.string().max(80), type: z.enum(ORGANIZER_TYPE.keys as [OrganizerType, ...OrganizerType[]]), bio: localized,
      markets: z.array(citySlug).max(12), styles: z.array(z.string().refine(isStyle, 'unknown style')).max(8), openForSubmissions: z.boolean(),
      // An organiser's logo and cover are links, checked when they change; only event media is uploaded.
      coverUrl: z.string().max(2048).nullable(), links: z.record(z.string(), z.string().max(500).nullable()),
      logoUrl: z.string().max(2048).nullable(), website: z.string().url().nullable().or(z.literal('')), legalName: z.string().max(160),
      taxCode: z.string().max(20), address: z.string().max(240), email: z.string().max(200), hotline: z.string().max(30),
      zalo: z.string().max(80), contactName: z.string().max(80), contactRole: z.string().max(80),
    }).partial(), req.body);
    if (body.name !== undefined && !body.name.trim()) throw badRequest('name_required', L('Add the organiser name', 'Nhập tên nhà tổ chức'));
    if (body.email && !isEmail(body.email)) throw badRequest('invalid_email', L('That email address does not look right', 'Email chưa đúng định dạng'));
    if (body.taxCode && !/^\d{10,14}$/.test(body.taxCode.replace(/[\s-]/g, ''))) {
      throw badRequest('invalid_tax_code', L('Tax codes are 10 to 14 digits', 'Mã số thuế gồm 10 đến 14 chữ số'));
    }
    const map: Record<string, string> = {
      name: 'name', type: 'type', website: 'website', legalName: 'legal_name', taxCode: 'tax_code', address: 'address',
      email: 'email', hotline: 'hotline', zalo: 'zalo', contactName: 'contact_name', contactRole: 'contact_role',
    };
    const set: Record<string, unknown> = {};
    for (const [k, col] of Object.entries(map)) if ((body as any)[k] !== undefined) set[col] = typeof (body as any)[k] === 'string' ? (body as any)[k].trim() || null : (body as any)[k];
    if (body.logoUrl !== undefined || body.coverUrl !== undefined) {
      const was = await one<{ logo_url: string | null; cover_url: string | null }>(ctx.db, 'select logo_url, cover_url from organizers where id = $1', [org.organizerId]);
      const logo = await imageChange(ctx, was?.logo_url, body.logoUrl, 'logo');
      const cover = await imageChange(ctx, was?.cover_url, body.coverUrl, 'profile_cover');
      if (logo !== undefined) set.logo_url = logo;
      if (cover !== undefined) set.cover_url = cover;
    }
    if (body.name) { set.name = body.name.trim(); set.initials = body.name.replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'FF'; }
    if (body.email) set.email = normalizeEmail(body.email);
    if (body.taxCode) set.tax_code = body.taxCode.replace(/[\s-]/g, '');
    if (body.bio) set.bio = json(body.bio);
    if (body.markets) set.markets = [...new Set(body.markets)];
    if (body.styles) set.styles = [...new Set(body.styles)];
    if (body.openForSubmissions !== undefined) set.open_for_submissions = body.openForSubmissions;
    if (body.links) {
      const current = await one<{ links: Record<string, string> }>(ctx.db, 'select links from organizers where id = $1', [org.organizerId]);
      const out = cleanOrgLinks(current?.links ?? {}, body.links);
      if ('bad' in out) throw badRequest('invalid_link', L(`That is not a ${ARTIST_LINK.label[out.bad].en} link`, `Đây không phải link ${ARTIST_LINK.label[out.bad].vi}`), { kind: out.bad });
      set.links = json(out.links);
    }
    const keys = Object.keys(set);
    if (keys.length) await ctx.db.query(`update organizers set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1`, [org.organizerId, ...keys.map((k) => set[k])]);
    return { ok: true, message: L('Business profile saved', 'Đã lưu hồ sơ doanh nghiệp') };
  });

  app.put('/organizer/bank', async (req) => {
    const org = await requireOrganizer(ctx, req);
    if (org.role !== 'owner') throw badRequest('owner_only', L('Only the account owner can change the payout account', 'Chỉ chủ tài khoản đổi được tài khoản nhận tiền'));
    const body = parse(z.object({ bankBin: z.string().regex(/^\d{6}$/), accountNo: z.string().regex(/^\d{6,19}$/), accountName: z.string().min(2).max(80) }), req.body);
    await ctx.db.query(
      `update organizers set bank_bin = $2, bank_name = $3, bank_account_no = $4, bank_account_name = $5, bank_verified = false, bank_added_at = $6 where id = $1`,
      [org.organizerId, body.bankBin, BANKS[body.bankBin] ?? body.bankBin, body.accountNo, body.accountName.toUpperCase(), ctx.clock.now()]);
    return { ok: true, verified: false, message: L('Saved. We verify new accounts with a 1,000₫ test transfer.', 'Đã lưu. Chúng tôi xác minh tài khoản mới bằng giao dịch thử 1.000₫.') };
  });

  // ---- events table & wizard ---------------------------------------------------

  app.get('/organizer/events', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const { status } = parse(z.object({ status: z.enum(['all', 'live', 'review']).default('all') }), req.query);
    const filter = status === 'live' ? `and e.status = 'live'` : status === 'review' ? `and e.status <> 'live'` : '';
    const rows = await many<any>(ctx.db,
      `select e.*, coalesce(m.views, 0)::int as views, coalesce(m.clicks, 0)::int as clicks,
              (select json_build_object('decision', d.decision, 'code', d.reason_code, 'message', d.message, 'at', d.decided_at)
                 from moderation_decisions d where d.event_id = e.id order by d.decided_at desc limit 1) as last_decision
         from events e
         left join (select event_id, sum(views) as views, sum(ticket_clicks) as clicks from event_metrics_daily group by event_id) m on m.event_id = e.id
        where e.organizer_id = $1 ${filter}
        -- What is coming up first, soonest at the top; then past editions, newest first.
        order by (e.starts_on is null), (e.starts_on < $2),
                 case when e.starts_on >= $2 then e.starts_on end,
                 e.starts_on desc, e.created_at`, [org.organizerId, vnDate(ctx.clock.now())]);
    return {
      items: rows.map((e) => {
        const hasData = e.status === 'live' || e.published_at;
        const price = e.entry_mode === 'free' ? L('Free', 'Miễn phí') : e.price_from ? { en: vnd(e.price_from, 'en'), vi: vnd(e.price_from, 'vi') } : null;
        const where = e.venue_name ? (e.venue_id || e.lat !== null ? e.venue_name : null) : null;
        const meta: Localized = e.status === 'in_review' && !where
          ? L('Venue awaiting verification', 'Địa điểm chờ xác minh')
          : !price && e.entry_mode === 'paid' ? L('No ticket price yet', 'Chưa có giá vé')
          : L([where, e.start_time && `${e.start_time} – ${e.end_time}`, price?.en].filter(Boolean).join(' · '),
            [where, e.start_time && `${e.start_time} – ${e.end_time}`, price?.vi].filter(Boolean).join(' · '));
        return {
          id: e.id, slug: e.slug, title: e.title, art: e.art, coverUrl: e.cover_url,
          mon: e.starts_on ? MON[Number(e.starts_on.slice(5, 7)) - 1] : null, day: e.starts_on ? e.starts_on.slice(8, 10) : null,
          status: e.status, statusLabel: STATUS_LABEL[e.status], meta,
          views: hasData ? e.views : null, saves: hasData ? e.save_count : null, clicks: hasData ? e.clicks : null,
          hasPerformance: e.status === 'live',
          // Raw fields for list views that filter and sort on their own.
          startsOn: e.starts_on, endsOn: e.ends_on, startTime: e.start_time, endTime: e.end_time, genre: e.genre, area: e.area,
          venueName: e.venue_name, venueResolved: !!e.venue_id || e.lat !== null, entryMode: e.entry_mode, priceFrom: e.price_from,
          qualityScore: e.quality_score, missing: ['draft', 'rejected'].includes(e.status) ? missingForSubmit(e) : [],
          submittedAt: e.submitted_at, publishedAt: e.published_at, updatedAt: e.updated_at,
          lastDecision: e.last_decision ? {
            decision: e.last_decision.decision, code: e.last_decision.code, message: e.last_decision.message, at: e.last_decision.at,
            reason: e.last_decision.code ? REJECT_REASONS[e.last_decision.code]?.label ?? null : null,
          } : null,
        };
      }),
    };
  });

  app.post('/organizer/events', async (req, reply) => {
    const org = await requireOrganizer(ctx, req);
    const body = parse(DraftInput, req.body ?? {});
    const title = body.title?.trim() || 'Untitled event';
    const id = await ctx.db.tx(async (q) => {
      const slug = await freshEventSlug(q, title);
      const ev = await one<any>(q,
        `insert into events (slug, organizer_id, title, status, art) values ($1,$2,$3,'draft',$4) returning id`,
        [slug, org.organizerId, title, 'linear-gradient(135deg,#8C6BFF,#2AC4E8)']);
      await applyDraft(q, ev.id, body);
      return ev.id as string;
    });
    const ev = await one<any>(ctx.db, 'select * from events where id = $1', [id]);
    return reply.code(201).send(presentDraft(ev));
  });

  app.get<{ Params: { id: string } }>('/organizer/events/:id', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    const [decision, appeal] = await Promise.all([
      one<any>(ctx.db, 'select decision, reason_code, message, allow_appeal, decided_at from moderation_decisions where event_id = $1 order by decided_at desc limit 1', [ev.id]),
      one<any>(ctx.db, 'select id, state, reply, closes_at from appeals where event_id = $1 order by created_at desc limit 1', [ev.id]),
    ]);
    return {
      ...presentDraft(ev),
      moderation: decision ? {
        decision: decision.decision, reasonCode: decision.reason_code,
        reason: decision.reason_code ? REJECT_REASONS[decision.reason_code]?.label : null,
        message: decision.message, decidedAt: decision.decided_at,
        appeal: appeal ? { id: appeal.id, state: appeal.state, reply: appeal.reply, closesAt: appeal.closes_at } : null,
      } : null,
      moderationNote: L('Every listing is checked by a person. Most are live within two hours.', 'Mọi tin đăng đều được người kiểm duyệt. Phần lớn lên sóng trong hai giờ.'),
    };
  });

  app.patch<{ Params: { id: string } }>('/organizer/events/:id', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    const body = parse(DraftInput, req.body);
    if (['removed', 'cancelled'].includes(ev.status)) throw conflict('not_editable', L('This listing can no longer be edited', 'Tin này không còn sửa được'));
    // What the team changes needs no review. Someone else's change to a reviewed field applies at
    // once and the listing stays live; it waits in the review queue with what it was before
    // (migration 040), so the event page and ticket sales never stop for an edit.
    let sendsBack = false;
    await ctx.db.tx(async (q) => {
      sendsBack = (await proposeRevision(q, ev, body, ctx.clock.now(), { team: !!teamSession(req) })).length > 0;
      if (body.lineup && ['in_review', 'live'].includes(ev.status)) await askArtistsToConfirm(q, ev.id, ctx.clock.now());
    });
    const updated = await one<any>(ctx.db, 'select * from events where id = $1', [ev.id]);
    return {
      ...presentDraft(updated),
      ...(sendsBack ? { message: L('Saved · the page stays up while the team reviews the change', 'Đã lưu · trang vẫn hiện trong lúc đội FeestFinder duyệt thay đổi') } : {}),
    };
  });

  // ---- artists who say they play one of these nights (the lineup handshake, D13) -----------

  app.get('/organizer/lineup-claims', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const rows = await many<any>(ctx.db,
      `select g.id, g.created_at, a.id as artist_id, a.slug, a.name, a.image_url, e.id as event_id, e.slug as event_slug, e.title, e.starts_on::text as starts_on
         from artist_gig_reports g join artists a on a.id = g.artist_id join events e on e.id = g.event_id
        where e.organizer_id = $1 and g.outcome = 'merged'
          and not exists (select 1 from event_artists ea where ea.event_id = e.id and ea.artist_id = g.artist_id)
        order by g.created_at desc limit 50`, [org.organizerId]);
    return { items: rows.map((r) => ({
      id: r.id, at: r.created_at, artist: { id: r.artist_id, slug: r.slug, name: r.name, imageUrl: r.image_url },
      event: { id: r.event_id, slug: r.event_slug, title: r.title, startsOn: r.starts_on },
    })) };
  });

  const lineupClaim = async (orgId: string, reportId: string) => {
    const r = await one<any>(ctx.db,
      `select g.id, g.artist_id, g.user_id, a.name, a.owner_user_id, e.id as event_id, e.title, e.artists, e.lineup
         from artist_gig_reports g join artists a on a.id = g.artist_id join events e on e.id = g.event_id
        where g.id = $1 and e.organizer_id = $2 and g.outcome = 'merged'`, [parse(uuid, reportId), orgId]);
    if (!r) throw notFound(L('Nothing to answer here', 'Không có gì cần trả lời'));
    return r;
  };

  app.post<{ Params: { id: string } }>('/organizer/lineup-claims/:id/accept', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const r = await lineupClaim(org.organizerId, req.params.id);
    const now = ctx.clock.now();
    await ctx.db.tx(async (q) => {
      const lineup: string[] = r.lineup ?? [];
      if (!lineup.some((n) => artistKey(n) === artistKey(r.name))) {
        await applyDraft(q, r.event_id, { lineup: [...lineup, r.name] });
      }
      // Both sides said so: the artist by reporting it, the organiser now.
      await q.query(`update event_artists set confirmed_at = $3, confirmed_by = 'both' where event_id = $1 and artist_id = $2`, [r.event_id, r.artist_id, now]);
      const to = r.owner_user_id ?? r.user_id;
      const live = await isLiveEvent(q, r.event_id);
      if (to) await notifyUser(q, now, {
        userId: to, topic: 'artists', kind: 'lineup_accepted', dedupeKey: `lineup-accepted:${r.id}`,
        title: L(`You are on the lineup of ${r.title}`, `Bạn đã có tên trong lineup ${r.title}`),
        body: live
          ? L('The organiser added you; it shows on your profile.', 'Nhà tổ chức đã thêm bạn; show hiện trên hồ sơ của bạn.')
          : L('The organiser added you; it shows on your profile once the event is live.', 'Nhà tổ chức đã thêm bạn; show hiện trên hồ sơ khi sự kiện lên sóng.'),
        link: { url: '/studio/artist/gigs' },
      });
    });
    return { ok: true, message: fill(L('{n} is on the lineup', 'Đã thêm {n} vào lineup'), { n: r.name }) };
  });

  app.post<{ Params: { id: string } }>('/organizer/lineup-claims/:id/decline', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const r = await lineupClaim(org.organizerId, req.params.id);
    const { reason } = parse(z.object({ reason: z.string().trim().max(500).optional() }), req.body ?? {});
    const now = ctx.clock.now();
    await ctx.db.tx(async (q) => {
      await q.query(`update artist_gig_reports set outcome = 'rejected', error = $2 where id = $1`, [r.id, reason || 'declined_by_organizer']);
      const to = r.owner_user_id ?? r.user_id;
      if (to) await notifyUser(q, now, {
        userId: to, topic: 'artists', kind: 'lineup_declined', dedupeKey: `lineup-declined:${r.id}`,
        title: L(`${r.title}: the organiser says you are not on it`, `${r.title}: nhà tổ chức báo bạn không có trong lineup`),
        body: reason ? { en: reason, vi: reason } : L('Reply to them if this is a mistake.', 'Hãy liên hệ họ nếu có nhầm lẫn.'),
        link: { url: '/studio/artist/gigs' },
      });
    });
    return { ok: true, message: L('Declined · the artist is told', 'Đã từ chối · nghệ sĩ đã được báo') };
  });

  app.delete<{ Params: { id: string } }>('/organizer/events/:id', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    if (ev.status !== 'draft') throw conflict('not_a_draft', L('Only drafts can be deleted', 'Chỉ xoá được bản nháp'));
    await ctx.db.query('delete from events where id = $1', [ev.id]);
    return { ok: true };
  });

  /** "Duplicate": a new draft with the same details on the next occurrence of a dated night (its weekdays and clock times). */
  app.post<{ Params: { id: string } }>('/organizer/events/:id/duplicate', async (req, reply) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    const copy = await duplicateEvent(ctx, ev, ev.organizer_id, { nextOccurrence: true });
    const message = copy.starts_on
      ? L('Copied into a new draft for the next night. Check it and submit.', 'Đã sao chép thành bản nháp cho đêm kế tiếp. Kiểm tra rồi gửi duyệt.')
      : L('Copied into a new draft. Set the dates and submit.', 'Đã sao chép thành bản nháp mới. Chọn ngày rồi gửi duyệt.');
    return reply.code(201).send({ ...presentDraft(copy), message });
  });

  /** What Google and AI assistants get from the organiser's listings (services/quality.ts searchChecks). */
  const searchFacts = async (orgId: string, evs: any[]): Promise<Map<string, SearchFacts>> => {
    const org = await one<{ logo_url: string | null; website: string | null; links: Record<string, string> | null }>(ctx.db, 'select logo_url, website, links from organizers where id = $1', [orgId]);
    const orgLinks = (org?.website ? 1 : 0) + Object.values(org?.links ?? {}).filter(Boolean).length;
    return new Map(evs.map((e) => [e.id, {
      coverUrl: e.cover_url, description: e.description ?? { en: '', vi: '' }, endTime: e.end_time, pinned: e.lat !== null && e.lng !== null,
      entryMode: e.entry_mode, priceFrom: e.price_from ?? 0, ticketUrl: e.ticket_url,
      lineup: e.lineup ?? [], styles: e.styles ?? [], eventType: e.event_type, eventUrl: e.event_url, orgLogo: !!org?.logo_url, orgLinks,
    }]));
  };

  app.get<{ Params: { id: string } }>('/organizer/events/:id/search', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    return searchScore((await searchFacts(org.organizerId, [ev])).get(ev.id)!);
  });

  /** The listings still to come, weakest in search first: what to fix next. */
  app.get('/organizer/search', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const evs = await many<any>(ctx.db,
      `select * from events where organizer_id = $1 and status in ('live', 'in_review', 'draft', 'rejected') and (ends_at is null or ends_at >= $2)
        order by starts_at nulls last limit 100`, [org.organizerId, ctx.clock.now()]);
    const facts = await searchFacts(org.organizerId, evs);
    const items = evs.map((e) => {
      const s = searchScore(facts.get(e.id)!);
      return { id: e.id, slug: e.slug, title: e.title, status: e.status, score: s.score, missing: s.checks.filter((c) => !c.ok).map((c) => c.label) };
    }).sort((a, b) => a.score - b.score);
    return { items, average: items.length ? Math.round(items.reduce((n, x) => n + x.score, 0) / items.length) : null };
  });

  app.get<{ Params: { id: string } }>('/organizer/events/:id/quality', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    return qualityScore(draftFacts(ev));
  });

  app.post<{ Params: { id: string } }>('/organizer/events/:id/submit', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    if (!['draft', 'rejected'].includes(ev.status)) throw conflict('already_submitted', L('This listing is already submitted', 'Tin này đã được gửi'));
    const standing = await one<any>(ctx.db, 'select suspended_at from organizers where id = $1', [org.organizerId]);
    if (standing?.suspended_at) {
      throw conflict('organizer_suspended', L('This account is suspended. Contact FeestFinder support to lift it.', 'Tài khoản đang bị tạm dừng. Liên hệ FeestFinder để được mở lại.'));
    }
    const missing = missingForSubmit(ev);
    if (missing.length) {
      throw badRequest('not_ready', L('Add the logo and your event page before submitting', 'Thêm logo và trang sự kiện trước khi gửi'), { missing });
    }
    const now = ctx.clock.now();
    const team = teamSession(req);
    await ctx.db.tx(async (q) => {
      await settleEventSlug(q, ev.id);
      await q.query(`update events set status = 'in_review', submitted_at = $2 where id = $1`, [ev.id, now]);
      const risk = await assessRisk(q, ev.id, now);
      await q.query('update events set risk_score = $2, risk_factors = $3, signals = $4, flag = $5 where id = $1',
        [ev.id, risk.score, json(risk.factors), json(risk.signals), risk.flag]);
      const actor = await one<any>(q, 'select name from organizers where id = $1', [org.organizerId]);
      await appendAudit(q, {
        at: now, actorType: 'organizer', actorId: org.userId, actorLabel: actor.name, action: 'listing.submitted',
        targetType: 'event', targetId: ev.id, targetLabel: ev.title,
        diff: [{ f: 'status', a: ev.status, b: 'in_review' }, { f: 'risk_score', a: String(ev.risk_score ?? 0), b: String(risk.score) }],
      });
      // The team's own listing goes live at once; anyone else's waits for an admin, who is told.
      if (team) await approveListing(ctx, q, team, ev.id, 'listing.approved');
      else await askForReview(q, now, ev, actor.name);
      // Artists on the lineup who run their profile are asked to confirm (D13).
      await askArtistsToConfirm(q, ev.id, now);
    });
    if (ev.ticket_url && ev.entry_mode === 'paid' && ctx.config.linkChecksEnabled) {
      inBackground(checkTicketLink(ctx, ev.id, ev.ticket_url), (e) => ctx.log(`link check failed: ${e}`));
    }
    const updated = await one<any>(ctx.db, 'select * from events where id = $1', [ev.id]);
    return {
      ...presentDraft(updated),
      message: team ? L('Published', 'Đã đăng') : L('Submitted for review · usually live within 2 hours', 'Đã gửi kiểm duyệt · thường xong trong 2 giờ'),
    };
  });

  // ---- timetable and site map ----------------------------------------------

  app.put<{ Params: { id: string } }>('/organizer/events/:id/timetable', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    const { stages } = parse(z.object({
      stages: z.array(z.object({
        name: localized,
        sets: z.array(z.object({ day: dateStr, artist: z.string().min(1).max(100), start: timeStr, end: timeStr })).max(100),
      })).max(12),
    }), req.body);
    const first = ev.starts_on;
    const last = ev.ends_on ?? ev.starts_on;
    await ctx.db.tx(async (q) => {
      await q.query('delete from stages where event_id = $1', [ev.id]);
      for (const [i, st] of stages.entries()) {
        const row = await one<any>(q, 'insert into stages (event_id, name, sort) values ($1,$2,$3) returning id', [ev.id, json(st.name), i]);
        for (const set of st.sets) {
          if (first && (set.day < first || set.day > last)) {
            throw badRequest('set_outside_event', L(`${set.artist} is scheduled outside the event dates`, `${set.artist} nằm ngoài ngày diễn ra sự kiện`));
          }
          // Times before doors belong to the early hours after midnight.
          const doors = ev.start_time ? toMinutes(ev.start_time) : 0;
          const startDay = toMinutes(set.start) < doors - 60 ? addDays(set.day, 1) : set.day;
          const startsAt = atVn(startDay, set.start);
          let endsAt = atVn(startDay, set.end);
          if (endsAt <= startsAt) endsAt = atVn(addDays(startDay, 1), set.end);
          await q.query('insert into sets (event_id, stage_id, day, artist, starts_at, ends_at) values ($1,$2,$3,$4,$5,$6)',
            [ev.id, row.id, set.day, set.artist.trim(), startsAt, endsAt]);
        }
      }
    });
    return { ok: true };
  });

  app.put<{ Params: { id: string } }>('/organizer/events/:id/zones', async (req) => {
    const org = await requireOrganizer(ctx, req);
    const ev = await requireOwnEvent(ctx, org, req.params.id);
    const { zones } = parse(z.object({
      zones: z.array(z.object({
        label: z.string().min(1).max(40), kind: z.enum(['stage', 'food', 'entry', 'medical', 'toilets', 'water', 'bar']),
        x: z.number().min(0).max(100), y: z.number().min(0).max(100), w: z.number().min(5).max(100),
      })).max(30),
    }), req.body);
    await ctx.db.tx(async (q) => {
      await q.query('delete from site_zones where event_id = $1', [ev.id]);
      for (const z0 of zones) await q.query('insert into site_zones (event_id, label, kind, x, y, w) values ($1,$2,$3,$4,$5,$6)', [ev.id, z0.label, z0.kind, z0.x, z0.y, z0.w]);
    });
    return { ok: true };
  });
}

/** The next occurrence of a dated night: the same weekdays and clock times in the city's timezone, moved by whole weeks until it starts after `now`. A multi-day night keeps its length. */
function nextOccurrence(ev: any, now: Date): { starts_on: string; ends_on: string | null } | null {
  if (!ev.starts_on) return null;
  const tz = timezoneOf(ev.city);
  const time = ev.start_time ?? '00:00';
  const startAt = (weeks: number) => atZone(addDays(ev.starts_on, 7 * weeks), time, tz);
  let weeks = Math.max(1, Math.floor(daysBetween(ev.starts_on, dateIn(now, tz)) / 7));
  while (weeks > 1 && startAt(weeks - 1) > now) weeks--;
  while (startAt(weeks) <= now) weeks++;
  const starts_on = addDays(ev.starts_on, 7 * weeks);
  return { starts_on, ends_on: ev.ends_on ? addDays(starts_on, daysBetween(ev.starts_on, ev.ends_on)) : null };
}

/** Copies a listing into a fresh draft for the same organiser: details, lineup and images, but no history. With `nextOccurrence` the draft takes the next night's dates. */
export async function duplicateEvent(ctx: Ctx, ev: any, organizerId: string, opts: { nextOccurrence?: boolean } = {}): Promise<any> {
  const dates = opts.nextOccurrence ? nextOccurrence(ev, ctx.clock.now()) : null;
  return ctx.db.tx(async (q) => {
    const title = `${ev.title}`.slice(0, 112);
    const slug = await freshEventSlug(q, title);
    const row = await one<any>(q,
      `insert into events (slug, organizer_id, title, genre, description, city, venue_id, venue_name, address, area, lat, lng, start_time, end_time,
                           entry_mode, price_from, capacity, age, lineup, artists, art, cover_url, cover_sha256, logo_url, ticket_url, event_url, brand_url,
                           status, previous_edition_id, dress_code, starts_on, ends_on)
       select $2, $3, $4, genre, description, city, venue_id, venue_name, address, area, lat, lng, start_time, end_time,
              entry_mode, price_from, capacity, age, lineup, artists, art, cover_url, cover_sha256, logo_url, ticket_url, event_url, brand_url,
              'draft', id, dress_code, $5::date, $6::date
         from events where id = $1 returning id`,
      [ev.id, slug, organizerId, title, dates?.starts_on ?? null, dates?.ends_on ?? null]);
    await refreshDerived(q, row.id);
    return one<any>(q, 'select * from events where id = $1', [row.id]);
  });
}

/** Resolves the ticket link in the background and re-scores the listing if it is broken. */
export async function checkTicketLink(ctx: Ctx, eventId: string, url: string) {
  const status = await ctx.checkLink(url);
  await ctx.db.tx(async (q) => {
    await q.query('update events set ticket_link_status = $2 where id = $1 and ticket_url = $3', [eventId, status, url]);
    const ev = await one<any>(q, 'select status from events where id = $1', [eventId]);
    if (ev?.status !== 'in_review') return;
    const risk = await assessRisk(q, eventId, ctx.clock.now());
    await q.query('update events set risk_score = $2, risk_factors = $3, signals = $4, flag = $5 where id = $1',
      [eventId, risk.score, json(risk.factors), json(risk.signals), risk.flag]);
  });
}
