import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { many, one, json } from '../db/index.ts';
import { badRequest, conflict, notFound } from '../lib/errors.ts';
import { L } from '../lib/i18n.ts';
import { cityBySlug, cityLabel, citySlug, countryCode, launchedCities } from '../lib/places.ts';
import { isStyle, STYLES } from '../lib/styles.ts';
import { isBranch } from '../lib/branches.ts';
import {
  ARTIST_LINK, ARTIST_ROLE, BOOKING_STATUS, cleanLink, GIG_TYPE, SET_LENGTH, TRAVEL_SCOPE, type ArtistLink,
} from '../lib/network.ts';
import { bool, csv, dateStr, limit, localized, parse, timeStr, uuid } from '../lib/validate.ts';
import { requireAdmin, requireUser } from '../http/guards.ts';
import { decodeCursor, page } from '../http/sql.ts';
import { CARD_COLUMNS, loadViewer, presentCard } from '../presenters/event.ts';
import { artistKey, presentLinks, searchArtists } from '../services/artists.ts';
import { directoryPages } from '../services/seo.ts';
import { reportGig, reportsOf } from '../services/ingest/report.ts';
import { gearOf, presentGear } from '../services/gear.ts';
import { appendAudit } from '../services/audit.ts';
import { imageChange } from '../services/remote-images.ts';
import { personId } from '../services/analytics.ts';
import { artistOrganizers, artistStyles, artistVenues, sharedLineups, similarArtists } from '../services/network.ts';

/*
 * Artists: the directory (/artists), an artist's page (/artists/:slug), and the profile its
 * owner edits (/me/artist). Gigs are never typed into a profile: upcoming and past shows,
 * organisers, venues and shared lineups all come from canonical events.
 */

const keysOf = <K extends string>(l: { keys: K[] }) => l.keys as [K, ...K[]];

const LIVE = `e.status = 'live' and not e.held_for_reports and e.published_at is not null`;
const PUBLIC = `e.status in ('live', 'cancelled') and not e.held_for_reports and e.published_at is not null`;

const DirectoryQuery = z.object({
  q: z.string().trim().max(80).optional(),
  role: csv(z.enum(keysOf(ARTIST_ROLE))).optional(),
  style: csv(z.string().refine(isStyle, 'unknown style')).optional(),
  /** A branch of the EDM tree (lib/branches.ts): any of its styles. */
  branch: z.string().refine(isBranch, 'unknown branch').optional(),
  city: citySlug.optional(),
  country: countryCode.optional(),
  booking: csv(z.enum(keysOf(BOOKING_STATUS))).optional(),
  travel: z.enum(keysOf(TRAVEL_SCOPE)).optional(),
  gig: csv(z.enum(keysOf(GIG_TYPE))).optional(),
  gear: z.string().regex(/^[a-z0-9-]{2,80}$/).optional(),
  brands: bool.optional(),
  verified: bool.optional(),
  upcoming: bool.optional(),
  /** The directory lists the profiles artists run ('owned'); 'unclaimed' lists every other name events show, from lineups or Radar. */
  kind: z.enum(['owned', 'unclaimed']).default('owned'),
  sort: z.enum(['next', 'name', 'active']).default('next'),
  limit: limit(60, 24),
  offset: z.coerce.number().int().min(0).max(10_000).default(0),
});

import { artistKind, label, styleItem } from '../services/artists.ts';
import { badgesOf } from '../services/badges.ts';
import { momentsOf } from './moments.ts';
import { mixesOf } from '../services/mixes.ts';
import { confirmLineup, disputeLineup, isLiveEvent, lineupOf } from '../services/lineup.ts';
import { artistCounts } from '../services/follows.ts';
import { tracksOf } from '../services/audio.ts';




export default async function artistRoutes(app: FastifyInstance) {
  const ctx = app.ctx;

  // ---- the directory ------------------------------------------------------------------------

  app.get('/artists', async (req) => {
    const f = parse(DirectoryQuery, req.query);
    const out = await searchArtists(ctx.db, f, ctx.clock.now());
    return {
      ...out,
      filters: {
        roles: ARTIST_ROLE.keys.map((k) => label(ARTIST_ROLE, k)),
        booking: BOOKING_STATUS.keys.map((k) => label(BOOKING_STATUS, k)),
        travel: TRAVEL_SCOPE.keys.map((k) => label(TRAVEL_SCOPE, k)),
        gigs: GIG_TYPE.keys.map((k) => label(GIG_TYPE, k)),
      },
    };
  });

  /**
   * Names for a lineup field: every profile with that name, run or waiting to be
   * claimed, none the team hid. The profiles artists run come first.
   */
  app.get('/artists/suggest', async (req) => {
    const { q } = parse(z.object({ q: z.string().trim().min(1).max(80) }), req.query);
    const key = artistKey(q);
    if (!key) return { items: [] };
    const rows = await many<any>(ctx.db,
      `select slug, name, image_url, (owner_user_id is not null or verified) as claimed from artists
        where hidden_at is null and (normalized_name like $1 or $2 = any(alias_keys))
        order by (owner_user_id is not null or verified) desc, normalized_name <> $2, length(name), name limit 8`, [`%${key}%`, key]);
    return { items: rows.map((a) => ({ slug: a.slug, name: a.name, imageUrl: a.image_url, claimed: a.claimed })) };
  });

  // ---- an artist's page ---------------------------------------------------------------------

  app.get<{ Params: { slug: string } }>('/artists/:slug', async (req) => {
    const a = await one<any>(ctx.db, 'select * from artists where slug = $1 and hidden_at is null', [req.params.slug]);
    if (!a) throw notFound(L('Artist not found', 'Không tìm thấy nghệ sĩ'));
    const now = ctx.clock.now();
    const userId = req.session?.user?.id ?? null;
    const [rows, past, follows, styles, organizers, venues, lineups, similar, claim] = await Promise.all([
      many<any>(ctx.db,
        // A profile an artist runs shows the shows they confirmed (anyone can type a name into a lineup).
        `select ${CARD_COLUMNS} from event_artists ea join events e on e.id = ea.event_id join organizers o on o.id = e.organizer_id
          where ea.artist_id = $1 and e.status = 'live' and not e.held_for_reports and (e.ends_at is null or e.ends_at >= $2)
            and ($3::boolean or ea.confirmed_at is not null) order by e.starts_at limit 60`, [a.id, now, !a.owner_user_id]),
      many<any>(ctx.db,
        `select e.id, e.slug, e.title, e.starts_on::text as starts_on, e.city, e.venue_name from event_artists ea join events e on e.id = ea.event_id
          where ea.artist_id = $1 and e.status = 'live' and not e.held_for_reports and e.ends_at < $2 order by e.starts_at desc limit 20`, [a.id, now]),
      // A follow is of a name; any spelling of this artist counts.
      many<{ user_id: string }>(ctx.db, 'select user_id from artist_follows where artist_id = $1', [a.id]),
      artistStyles(ctx.db, a.id),
      artistOrganizers(ctx.db, a.id),
      artistVenues(ctx.db, a.id),
      sharedLineups(ctx.db, a.id),
      similarArtists(ctx.db, a.id),
      // The viewer's own open claim on this name: the page says it is under review.
      userId ? one<{ id: string }>(ctx.db, `select id from artist_claims where artist_id = $1 and user_id = $2 and status = 'pending'`, [a.id, userId]) : null,
    ]);
    const [gear, badges, moments, kind, mixes, counts, tracks] = await Promise.all([gearOf(ctx.db, a.id, { includePending: false }), badgesOf(ctx.db, 'artist', a.id, now), momentsOf(ctx.db, 'artist', a.id), artistKind(ctx.db, a), mixesOf(ctx.db, a.id), artistCounts(ctx.db, a.id, a.owner_user_id), tracksOf(ctx.db, a.id)]);
    const origin = kind === 'radar' ? 'radar' : 'posted';
    // Free and busy dates still to come, as the artist set them. Their notes are for them alone.
    const windows = await many<any>(ctx.db,
      `select from_on::text, to_on::text, kind, city from artist_availability where artist_id = $1 and to_on >= $2 order by from_on limit 12`,
      [a.id, now.toISOString().slice(0, 10)]);
    const viewer = await loadViewer(ctx.db, userId, rows.map((r) => r.id));
    const cards = rows.map((r) => presentCard(r, { now, viewer }));
    const rank = (xs: string[]) => [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((x, y) => y[1] - x[1]).map(([x]) => x);
    return {
      artist: {
        id: a.id, slug: a.slug, name: a.name, bio: a.bio, imageUrl: a.image_url, coverUrl: a.cover_url, website: a.website,
        styles: styles.slice(0, 6),
        styleLabels: styles.slice(0, 6).map(styleItem),
        roles: a.artist_roles.map((r: keyof typeof ARTIST_ROLE.label) => label(ARTIST_ROLE, r)),
        basedIn: a.based_city ? { city: a.based_city, label: cityLabel(a.based_city), country: a.based_country } : null,
        languages: a.languages, activeSince: a.active_since,
        booking: label(BOOKING_STATUS, a.booking_status), travel: label(TRAVEL_SCOPE, a.travel_scope),
        gigTypes: a.gig_types.map((k: keyof typeof GIG_TYPE.label) => label(GIG_TYPE, k)), setLengths: a.set_lengths.map((k: keyof typeof SET_LENGTH.label) => label(SET_LENGTH, k)),
        links: presentLinks(a), openToBrands: a.open_to_brands, verified: a.verified, claimed: !!a.owner_user_id, origin, kind,
        cities: rank(cards.map((c) => c.city)).map((slug) => ({ slug, label: cityLabel(slug) })),
        followers: counts.followers,
        // What the account that runs this profile follows (services/follows.ts); none when unclaimed.
        followingCount: counts.following,
        following: !!userId && follows.some((f) => f.user_id === userId),
        editable: !!userId && a.owner_user_id === userId,
        claimPending: !!claim,
      },
      upcoming: cards,
      past: past.map((e) => ({ id: e.id, slug: e.slug, title: e.title, startsOn: e.starts_on, city: e.city, cityLabel: cityLabel(e.city), venue: e.venue_name })),
      relationships: { organizers, venues, sharedLineups: lineups, similar },
      gear: gear.map((g) => presentGear(g, ctx.config.publicBaseUrl.replace(/\/$/, ''))),
      availability: windows.map((w) => ({ from: w.from_on, to: w.to_on, kind: w.kind, city: w.city, cityLabel: w.city ? cityLabel(w.city) : null })),
      badges,
      moments,
      mixes,
      // The MP3 playlist, played by the page's waveform player (routes/tracks.ts).
      tracks,
    };
  });

  /** Artists with a show still to come, for sitemaps. */
  app.get('/meta/artists', async () => {
    const rows = await many<{ slug: string; name: string }>(ctx.db,
      `select distinct a.slug, a.name from artists a join event_artists ea on ea.artist_id = a.id join events e on e.id = ea.event_id
        where ${LIVE} and e.ends_at >= $1 and a.hidden_at is null order by a.slug limit 20000`, [ctx.clock.now()]);
    // The directory pages listing enough artists to be indexed.
    return { items: rows, directories: await directoryPages(ctx.db) };
  });

  // ---- the owner's profile ------------------------------------------------------------------

  const owned = async (userId: string) => {
    const a = await one<any>(ctx.db, 'select * from artists where owner_user_id = $1', [userId]);
    if (!a) throw notFound(L('You have no artist profile yet', 'Bạn chưa có hồ sơ nghệ sĩ'));
    return a;
  };

  const editable = (a: any) => ({
    id: a.id, slug: a.slug, name: a.name, aliases: a.aliases, bio: a.bio, imageUrl: a.image_url, coverUrl: a.cover_url, website: a.website,
    roles: a.artist_roles, basedCity: a.based_city, languages: a.languages, activeSince: a.active_since, styles: a.styles,
    bookingStatus: a.booking_status, travelScope: a.travel_scope, gigTypes: a.gig_types, setLengths: a.set_lengths,
    links: a.links, openToBrands: a.open_to_brands, verified: a.verified,
  });

  app.get('/me/artist', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    const [stats] = await Promise.all([
      one<any>(ctx.db,
        `select (select count(*)::int from event_artists ea join events e on e.id = ea.event_id where ea.artist_id = $1 and ${LIVE} and e.ends_at >= $2) as upcoming,
                (select count(*)::int from event_artists ea join events e on e.id = ea.event_id where ea.artist_id = $1 and ${PUBLIC}) as events,
                (select count(distinct user_id)::int from artist_follows where artist_id = $1) as followers,
                (select count(*)::int from outbound_clicks oc join event_artists ea on ea.event_id = oc.event_id
                  where ea.artist_id = $1 and ea.confirmed_at is not null and oc.created_at >= $3) as "ticketClicks"`,
        [a.id, ctx.clock.now(), new Date(ctx.clock.now().getTime() - 30 * 86_400_000)]),
    ]);
    return {
      profile: editable(a), stats,
      options: {
        roles: ARTIST_ROLE.keys.map((k) => label(ARTIST_ROLE, k)), booking: BOOKING_STATUS.keys.map((k) => label(BOOKING_STATUS, k)),
        travel: TRAVEL_SCOPE.keys.map((k) => label(TRAVEL_SCOPE, k)), gigs: GIG_TYPE.keys.map((k) => label(GIG_TYPE, k)),
        setLengths: SET_LENGTH.keys.map((k) => label(SET_LENGTH, k)), links: ARTIST_LINK.keys.map((k) => label(ARTIST_LINK, k)),
        // The styles and cities the form offers, as /meta/form-options lists them: with the profile, so every chip is there at the first paint.
        styles: STYLES.map((x) => ({ value: x.key, label: x.label })),
        cities: launchedCities().map((c) => ({ value: c.slug, label: c.name })),
      },
    };
  });

  // Who follows the owner's profile, newest first (never ranked by how many follow anyone), a page at a time.
  app.get('/me/artist/followers', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    const { cursor, limit: lim } = parse(z.object({ cursor: z.string().optional(), limit: limit(100, 50) }), req.query);
    const offset = decodeCursor(cursor);
    const rows = await many<{ id: string; name: string; photo_url: string | null; followed_at: Date }>(ctx.db,
      `select u.id, u.name, u.photo_url, min(f.created_at) as followed_at
         from artist_follows f join users u on u.id = f.user_id
        where f.artist_id = $1
        group by u.id, u.name, u.photo_url
        order by followed_at desc, u.id
        limit $2 offset $3`, [a.id, lim + 1, offset]);
    const p = page(rows, offset, lim);
    return { items: p.items.map((r) => ({ id: r.id, name: r.name, photoUrl: r.photo_url, followedAt: r.followed_at })), nextCursor: p.nextCursor };
  });

  const ProfilePatch = z.object({
    name: z.string().trim().min(2).max(80),
    bio: localized,
    // Links, checked when they change (services/remote-images.ts): an artist's pictures are never uploaded.
    imageUrl: z.string().max(2048).nullable(),
    coverUrl: z.string().max(2048).nullable(),
    website: z.string().url().max(500).nullable(),
    roles: z.array(z.enum(keysOf(ARTIST_ROLE))).max(5),
    basedCity: citySlug.nullable(),
    languages: z.array(z.string().trim().regex(/^[a-z]{2}$/)).max(8),
    activeSince: z.number().int().min(1950).max(2100).nullable(),
    styles: z.array(z.string().refine(isStyle, 'unknown style')).max(6),
    bookingStatus: z.enum(keysOf(BOOKING_STATUS)).nullable(),
    travelScope: z.enum(keysOf(TRAVEL_SCOPE)).nullable(),
    gigTypes: z.array(z.enum(keysOf(GIG_TYPE))).max(9),
    setLengths: z.array(z.enum(keysOf(SET_LENGTH))).max(5),
    links: z.partialRecord(z.enum(keysOf(ARTIST_LINK)), z.string().max(500).nullable()),
    openToBrands: z.boolean(),
  }).partial();

  app.patch('/me/artist', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    const b = parse(ProfilePatch, req.body);
    const set: Record<string, unknown> = {};
    if (b.name !== undefined && b.name !== a.name) {
      const key = artistKey(b.name);
      const clash = await one<{ name: string }>(ctx.db, 'select name from artists where (normalized_name = $1 or $1 = any(alias_keys)) and id <> $2', [key, a.id]);
      if (clash) throw conflict('name_taken', L(`Another artist is listed as ${clash.name}`, `Đã có nghệ sĩ khác tên ${clash.name}`));
      // The old spelling stays an alias: lineups and follows that use it keep finding this artist.
      set.name = b.name;
      set.normalized_name = key;
      // The written form stays even when only accents changed ("Mây Đêm" to "May Dem"): follows use it.
      set.aliases = [...new Set([...(a.aliases ?? []), a.name])].filter((x) => x !== b.name);
      set.alias_keys = [...new Set((set.aliases as string[]).map(artistKey))].filter((k) => k !== key);
    }
    if (b.links) {
      const links: Record<string, string> = { ...(a.links ?? {}) };
      for (const [k, v] of Object.entries(b.links)) {
        if (!v) { delete links[k]; continue; }
        const clean = cleanLink(k as ArtistLink, v);
        if (!clean) throw badRequest('invalid_link', L(`That is not a ${ARTIST_LINK.label[k as ArtistLink].en} link`, `Đây không phải link ${ARTIST_LINK.label[k as ArtistLink].vi}`), { kind: k });
        links[k] = clean;
      }
      set.links = json(links);
    }
    if (b.basedCity !== undefined) {
      set.based_city = b.basedCity;
      set.based_country = b.basedCity ? cityBySlug(b.basedCity)?.countryCode ?? null : null;
    }
    const image = await imageChange(ctx, a.image_url, b.imageUrl, 'avatar');
    const cover = await imageChange(ctx, a.cover_url, b.coverUrl, 'profile_cover');
    if (image !== undefined) set.image_url = image;
    if (cover !== undefined) set.cover_url = cover;
    const direct: Record<string, string> = {
      website: 'website', roles: 'artist_roles', languages: 'languages', activeSince: 'active_since',
      bookingStatus: 'booking_status', travelScope: 'travel_scope', gigTypes: 'gig_types', setLengths: 'set_lengths', openToBrands: 'open_to_brands',
    };
    for (const [k, col] of Object.entries(direct)) if ((b as Record<string, unknown>)[k] !== undefined) set[col] = (b as Record<string, unknown>)[k];
    if (b.styles) set.styles = [...new Set(b.styles)];
    if (b.bio) set.bio = json(b.bio);
    const keys = Object.keys(set);
    if (!keys.length) return { profile: editable(a) };
    const row = await one<any>(ctx.db,
      `update artists set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')}, updated_at = now() where id = $1 returning *`, [a.id, ...keys.map((k) => set[k])]);
    return { profile: editable(row), message: L('Profile saved', 'Đã lưu hồ sơ') };
  });

  // ---- gigs the artist reports ----------------------------------------------------------------

  const GigReport = z.object({
    title: z.string().trim().min(3).max(160),
    startsOn: dateStr,
    startTime: timeStr.nullable().default(null),
    city: citySlug,
    venueName: z.string().trim().min(2).max(160),
    address: z.string().trim().max(240).nullable().default(null),
    ticketUrl: z.string().url().max(500).nullable().default(null),
    eventUrl: z.string().url().max(500).nullable().default(null),
    with: z.array(z.string().trim().min(1).max(100)).max(30).default([]),
  });

  /** "I'm playing here": matched like an import, never published by itself (services/ingest/report.ts). */
  app.post('/me/artist/gigs', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    const out = await reportGig(ctx, { id: a.id, name: a.name }, s.user.id, parse(GigReport, req.body));
    if (out.outcome === 'rejected') {
      throw badRequest(`gig_${out.reason}`, out.reason === 'past' ? L('That date has passed', 'Ngày này đã qua')
        : out.reason === 'out_of_area' ? L('FeestFinder does not list that city yet', 'FeestFinder chưa có thành phố này')
        : out.reason === 'other_genre' ? L('FeestFinder lists electronic music only', 'FeestFinder chỉ đăng nhạc điện tử')
        : L('That gig could not be read', 'Không đọc được lịch diễn này'));
    }
    void ctx.analytics.capture('gig_reported', personId(s.user.id), { outcome: out.outcome });
    return { ...out, message: out.outcome === 'merged' ? L('Added to the event already listed', 'Đã gắn vào sự kiện đang có') : L('Sent for review', 'Đã gửi để kiểm duyệt') };
  });

  // ---- the lineup handshake (D13): the shows that list this artist, and their answer ----------

  app.get('/me/artist/lineup', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    return { items: await lineupOf(ctx.db, a.id, ctx.clock.now()) };
  });

  app.post<{ Params: { eventId: string } }>('/me/artist/lineup/:eventId/confirm', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    const eventId = parse(uuid, req.params.eventId);
    if (!(await confirmLineup(ctx.db, a.id, eventId, ctx.clock.now()))) throw notFound(L('You are not on this lineup', 'Bạn không có trong lineup này'));
    const live = await isLiveEvent(ctx.db, eventId);
    return { ok: true, message: live
      ? L('Confirmed · it shows on your profile', 'Đã xác nhận · show hiện trên hồ sơ của bạn')
      : L('Confirmed · it shows on your profile once the event is live', 'Đã xác nhận · show hiện trên hồ sơ khi sự kiện lên sóng') };
  });

  app.post<{ Params: { eventId: string } }>('/me/artist/lineup/:eventId/dispute', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    const { note } = parse(z.object({ note: z.string().trim().max(500).optional() }), req.body ?? {});
    const done = await ctx.db.tx((q) => disputeLineup(q, a.id, parse(uuid, req.params.eventId), note || null, ctx.clock.now()));
    if (!done) throw notFound(L('You are not on this lineup', 'Bạn không có trong lineup này'));
    return { ok: true, message: L('Unlinked · the organiser is told', 'Đã gỡ liên kết · nhà tổ chức đã được báo') };
  });

  app.get('/me/artist/gigs', async (req) => {
    const s = requireUser(req);
    const a = await owned(s.user.id);
    return { items: await reportsOf(ctx, a.id) };
  });

  // ---- the team -----------------------------------------------------------------------------

  app.get('/admin/artists', async (req) => {
    requireAdmin(req);
    const { q, limit: max } = parse(z.object({ q: z.string().trim().max(80).optional(), limit: limit(200, 50) }), req.query);
    const key = q ? artistKey(q) : '';
    const rows = await many<any>(ctx.db,
      `select a.id, a.slug, a.name, a.aliases, a.verified, a.hidden_at, a.musicbrainz_id, a.wikidata_id, a.spotify_id, a.owner_user_id, u.email as owner_email,
              (select count(*)::int from event_artists ea where ea.artist_id = a.id) as events
         from artists a left join users u on u.id = a.owner_user_id
        where ($1 = '' or a.normalized_name like '%' || $1 || '%')
        order by a.verified desc, events desc, a.name limit $2`, [key, max]);
    return { items: rows.map((r) => ({ id: r.id, slug: r.slug, name: r.name, aliases: r.aliases, verified: r.verified, hidden: !!r.hidden_at, musicbrainzId: r.musicbrainz_id,
      wikidataId: r.wikidata_id, spotifyId: r.spotify_id, owner: r.owner_user_id ? { id: r.owner_user_id, email: r.owner_email } : null, events: r.events })) };
  });

  /** What only the team sets: the verified tick, the identity anchors that beat a name match, and hiding the profile from the site. */
  app.patch<{ Params: { id: string } }>('/admin/artists/:id', async (req) => {
    const s = requireAdmin(req);
    const id = parse(uuid, req.params.id);
    const b = parse(z.object({
      verified: z.boolean(),
      musicbrainzId: z.string().uuid().nullable(),
      wikidataId: z.string().regex(/^Q\d{1,12}$/).nullable(),
      spotifyId: z.string().regex(/^[A-Za-z0-9]{22}$/).nullable(),
      aliases: z.array(z.string().trim().min(1).max(120)).max(20),
      hidden: z.boolean(),
    }).partial(), req.body);
    const before = await one<any>(ctx.db, 'select * from artists where id = $1', [id]);
    if (!before) throw notFound();
    const map: Record<string, string> = { verified: 'verified', musicbrainzId: 'musicbrainz_id', wikidataId: 'wikidata_id', spotifyId: 'spotify_id' };
    const set: Record<string, unknown> = {};
    for (const [k, col] of Object.entries(map)) if ((b as Record<string, unknown>)[k] !== undefined) set[col] = (b as Record<string, unknown>)[k];
    // Hidden keeps the moment it was first hidden; shown again clears it.
    if (b.hidden !== undefined && b.hidden !== !!before.hidden_at) set.hidden_at = b.hidden ? ctx.clock.now() : null;
    if (b.aliases) {
      set.aliases = [...new Set(b.aliases)].filter((x) => artistKey(x) !== before.normalized_name);
      set.alias_keys = [...new Set((set.aliases as string[]).map(artistKey))];
    }
    const keys = Object.keys(set);
    if (!keys.length) throw badRequest('nothing_to_change', L('Nothing to change', 'Không có gì để thay đổi'));
    try {
      await ctx.db.query(`update artists set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')}, updated_at = now() where id = $1`, [id, ...keys.map((k) => set[k])]);
    } catch (e) {
      if ((e as { code?: string }).code === '23505') throw conflict('anchor_taken', L('Another artist already has that identity', 'Nghệ sĩ khác đã dùng định danh này'));
      throw e;
    }
    await appendAudit(ctx.db, {
      at: ctx.clock.now(), actorType: 'admin', actorId: s.user.id, actorLabel: s.user.name || 'FeestFinder Admin', action: 'artist.edited_by_team',
      targetType: 'artist', targetId: id, targetLabel: before.name, diff: keys.map((k) => ({ f: k, a: JSON.stringify(before[k] ?? null).slice(0, 80), b: JSON.stringify(set[k] ?? null).slice(0, 80) })),
    });
    return { ok: true };
  });

}
