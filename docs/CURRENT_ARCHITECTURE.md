# FeestFinder: current architecture

Audit of 2026-10-05, branch `feat/next` at `11dcd08`. The file map, commands and house rules for coding agents live in the root [`CLAUDE.md`](../CLAUDE.md). This page covers what the Asia event-intelligence brief needs to know: data, sources, map, jobs, deployment.

## Baseline

| Check | Result |
| --- | --- |
| `npm run typecheck` (backend `src`, `test`, `e2e`) | passes (TypeScript 7, `noUnusedLocals`/`noUnusedParameters`) |
| `npm test` (node:test on PGlite) | 198 tests in 31 suites: 197 pass, 0 fail, 1 skipped (Postgres-only) |
| Lint | none configured; the typecheck with the unused-code flags is the lint |
| Build | none for the API (Node 24 runs TypeScript directly); `festfinder-web` builds with `next build` |
| Playwright | `npm run test:screens` (the Next front and its back offices, with the API behind it) |

## Stack

| Layer | What | Version |
| --- | --- | --- |
| Runtime | Node, TypeScript run directly (type stripping) | Node 24.x, TS 7 (backend), TS 5.9 (Next) |
| API | Fastify with helmet (strict CSP), cors, cookie, multipart, rate-limit | Fastify 5 |
| Database | Postgres on Supabase (production + staging projects, each labelled); PGlite in tests | pg 8, PGlite 0.5 |
| Validation | zod through `lib/validate.ts` `parse()`; errors as `AppError` → `{error:{code,message}}` | zod 4 |
| Public front | `festfinder-web`, Next.js; since the Kính đêm redesign (2026-10), hand-written React + Tailwind (see the last section); at feestfinder.com since 2026-10-08 | Next 16, React 19, Tailwind 4 |
| Back offices | the Console, Studio and the artist studio, in the Next front (`/ops` retired 2026-10-14; the API redirects its addresses) | React 19 |
| AI | Anthropic SDK for the submission form fill-in (`claude-opus-5-5`), optional | SDK 0.128 |
| Hosting | Vercel, functions in `hnd1`: project `feestfinder-web` holds feestfinder.com, project `feestfinder` is the API at `feestfinder-api.vercel.app`; GitHub `main` = production on both | |

## Request path

```
browser ──► feestfinder.com: festfinder-web (Next, hnd1) ── pages rendered here
                    │ src/proxy.ts: every other path, fetched with x-ff-* headers signed by WEB_PROXY_SECRET
                    ▼
            feestfinder-api.vercel.app (hnd1) ──► index.ts ──► src/server.ts ──► src/app.ts (Fastify)
                                                 │
            ┌────────────────────────────────────┼─────────────────────────────┐
            ▼                                    ▼                             ▼
  routes/frontend.ts                  routes/*.ts (JSON API)          routes/seo.ts
  /ui, /ops → redirects,              catalog, community, me,          robots, sitemap,
  ?v=<hash> caching                   organizer/*, admin/*, …          llms.txt, OG images, /seo/*
                                                 │
                                       services/* ──► Postgres (Supabase)
```

The API checks the signature in an `onRequest` hook (`webProxy` in `app.ts`) and takes the visitor's address, country and the site's origin from it: rate limits, the sign-in throttle, view and click counts and Google's return address all see the visitor, not the web app. The web app's own server-side reads share one rate-limit bucket at 20 times a visitor's. `/ops` and the files under `/ui` and `/pages` are still the API's.

## Data model (15 migrations, applied on boot)

| Area | Tables | Notes |
| --- | --- | --- |
| Identity | `users`, `social_connections`, `friendships`, `otp_challenges`, `password_tokens`, `oauth_states`, `sessions` | Google first; FB/IG/Zalo/WA when configured. Writing needs a proven Vietnamese phone (Decree 147/2024). |
| Catalogue | `organizers`, `organizer_members`, `venues`, `events`, `ticket_tiers`, `stages`, `sets`, `site_zones`, `shelves`, `shelf_items` | One row per event; `events` is already the canonical table. |
| Commerce | none since 2026-10-20 | FeestFinder sells no tickets (owner): the commerce tables moved to the `archive_ticketing` schema in migration 051; ticket buttons go through `/go` to the seller, counted in `outbound_clicks`. |
| Engagement | `saves`, `hypes`, `going`, `organizer_follows`, `artist_follows`, `smart_alerts`, `notifications`, `outbox`, `collections`, … | `smart_alerts` already matches genres, artists, organisers, areas and price on new listings. |
| Community | `event_posts`, `hype_goals`, `event_shares`, `share_visits`, `event_claims`, `event_updates` | |
| Operations | `moderation_decisions`, `appeals`, `listing_reports`, `audit_log` (hash-chained), `ai_calls`, `indexnow_queue` | |

### `events`, the canonical record today

- Identity and copy: `slug` (unique), `title`, `description {en, vi}`.
- Classification: `genre`, one of 8 (`EDM, Festival, Indie, Hip-Hop, Pop, Jazz, Food, Culture`) under a CHECK constraint. Genre also picks the card colour (`familyOf` / `g()` in `festfinder-web/src/kd/genre.ts`).
- Place: `city`, text defaulting to `ho-chi-minh` and validated against 4 slugs in `lib/i18n.ts`; `venue_id` (nullable) plus free-text `venue_name`, `address`, `area`, `lat`, `lng`.
- Time: `starts_on`/`ends_on` (local dates) and `start_time`/`end_time` (`HH:MM`). `starts_at`/`ends_at` are derived by `refreshDerived()` with a fixed UTC+7.
- People: `lineup text[]`, `artists text[]` (GIN index).
- Lifecycle: `status` (`draft → in_review → live | rejected | removed | cancelled`), `submitted_by` (community), `previous_edition_id`.
- Scores: `quality_score` (listing completeness, `services/quality.ts`), `risk_score` + `risk_factors` + `signals` + `flag` (moderation advice, `services/risk.ts`). Neither one measures whether the event is real or current.
- Provenance: only `event_url`, the submitter's source link, plus an audit-log diff line. Nothing records several sources.
- Freshness: `updated_at`, bumped only by content changes (migration 013). There is no last-seen or last-verified.

### `venues`

`name`, `address`, `area`, `city`, `lat`, `lng` (both required), `verified`, `permit_on_file`. There is no normalised name, alias, country, website or type. Team members create venues in `/console/venues`, and the event form picks from them.

## Where events come from today

| Path | Code | Lands as |
| --- | --- | --- |
| Organisers | `/studio`, `routes/organizer/events.ts` | draft → `in_review` → moderator → `live` |
| Community | `POST /community/events` (web and app "Gửi sự kiện") | `in_review` under the community organiser `cong-dong` |
| Team | `/console/events` create/duplicate | any status |
| Form fill-in | `POST /community/prefill` → `services/prefill.ts` | fills the form only: JSON-LD for free, otherwise Claude reads the page or poster |

The building blocks an ingestion pipeline can reuse:
- `services/fetchpage.ts`: SSRF-safe page fetch. It checks every redirect hop, blocks private addresses, caps pages at 2 MB with an 8 s timeout and identifies as `FeestFinderBot`.
- `prefillFromJsonLd()`: walks the JSON-LD `@graph` for `Event`/`MusicEvent`/`Festival`. It handles AggregateOffer and performers, but converts times to Vietnam time only.
- `ClaudePrefill`: structured extraction with zod output.
- Duplicate check on submit: same `starts_on` plus the first three normalised title words, written as a `duplicate` flag for the moderator.
- `assessRisk`: venue pin, ticket link, reused cover (sha256), organiser history.
- `checkLink()`: HEAD then GET to test ticket links.

There is no crawler, raw store, provider list or scheduled ingestion. On 2026-10-01 the product chose community- and organiser-driven listings over crawling. Ticketbox (JSON-LD on event pages) was confirmed readable; RA forbids scraping; Meta closed public event search.

## Discovery API

- `GET /events`: time (`tonight|weekend|7days|month|all`) or `from`/`to`, `q` (accent-free `search_text`, trigram index on Postgres), `genre`, `artist`, `price`, `area`, `city`, `organizer`, `friendsOnly`, `sort`, `lat`/`lng` for distance. It pages with `limit` plus an opaque cursor that encodes an offset, and returns time facet counts.
- `GET /events/map`: `bbox=minLng,minLat,maxLng,maxLat`, `genre`, `free`, `time`, at most 100 rows. It survived the map's removal and has no caller.
- `GET /events/:idOrSlug`: full page data, plus `/seo/events/:slug`, `/e/:slug.md` and `/llms.txt`.

## Screens

| Surface | URL | Notes |
| --- | --- | --- |
| Web | `/`, `/list`, `/e/:slug`, `/o/:slug`, `/c/:slug`, `/saved` | The browser loads `GET /events?time=all&limit=60` once and filters on the client. `/list` has Table and Grid views with city/time/genre chips; `/map` redirects to `/list`. |
| App | `/app/*` | Plans, live mode, the guide, recaps, notifications, settings |
| Studio / Console | `/studio`, `/studio/artist`, `/console` | the back offices: organisers, artists, and the team (review queue with bulk and keys, catalogue, venues, claims, organisers, accounts, orders, audit) |

The map was removed on 2026-10-02 (commit `138fa3a`) because it cost more than it gave. No map library is vendored. The CSP allows `connect-src 'self'` only, in both fronts.

## Jobs

`src/jobs.ts` holds one table of jobs and intervals: outbox, announcements, order expiry, reminders, low-ticket alerts, appeal expiry, ticket-link checks and IndexNow. On Supabase, pg_cron calls `POST /internal/jobs` every minute (pg_net, 55 s timeout, Bearer `CRON_SECRET`). `runDueJobs` runs whatever is due, and each job takes a Postgres advisory lock. Locally, `JOBS_ENABLED` runs the same table on timers.

## Geography and time assumptions

- Cities: `CITIES`/`CITY_SLUGS` constant (4 Vietnamese cities) in `lib/i18n.ts`, mirrored as `CITY_LIST` in `pages/web/logic.js` and the app; `cityFrom()` regexes in `prefill.ts`; `HCMC_CENTRE` as the distance origin. The city picker's world list is GeoNames' places of 15,000 people or more (`lib/world-cities.ts`, CC BY 4.0, no Google): a place chosen is made a city of its own, never launched.
- Time: `lib/time.ts` fixes UTC+7 (`atVn`, `vnDate`, `eventBounds`, windows, quiet hours). About 70 call sites in routes and services, and the SEO builder writes `+07:00`.
- Money: integer VND everywhere (`price_from`, tiers, orders, payouts), formatted with `₫`.

## Configuration

Read in `src/config.ts`. Secrets are entered by the user in Vercel. Groups:

- Database and environment: `DATABASE_URL` / `DATABASE_URL_FROM`, `FF_ENV`, `PGLITE_DIR` (tests), `FF_NOW` (tests).
- Site: `PUBLIC_BASE_URL`, `CORS_ORIGINS`, `COOKIE_SECURE`, `TRUST_PROXY`, `RATE_LIMIT_PER_MINUTE`, `RELEASE`, `SENTRY_DSN`.
- Jobs: `CRON_SECRET`, `JOBS_ENABLED`, `LINK_CHECKS_ENABLED`.
- Sign-in: `ADMIN_EMAIL`, `GOOGLE_CLIENT_ID`/`SECRET`, FB/IG credentials, `SMS_PROVIDER` (Twilio or eSMS keys), `ZALO_OA_*` (ZNS), `MESSAGING_WEBHOOK_URL`/`SECRET`, `EXPOSE_DEV_CODES`.
- Money: `PAYMENT_PROVIDER`, `PAYMENT_WEBHOOK_SECRET`, `TICKET_SIGNING_SECRET`, `PLATFORM_BANK_*`.
- Files, mail, push: `S3_*`, `UPLOAD_DIR`, `SMTP_*`, `VAPID_*`. Uploads are event media only (cover, logo, fans' photos at an event); every other picture is a checked link (`remote_images`, `services/remote-images.ts`). `FAKE_REMOTE_MEDIA` (never in production) reads linked images and music oEmbed from a fake network for the screen tests.
- Feedback: `FEEDBACK_GITHUB_REPO` with `GITHUB_TOKEN` (the Console files an issue), `FEEDBACK_WEBHOOK_URL` (a chat told of each report).
- AI and search: `AI_GUIDE_ENABLED`, `ANTHROPIC_MODEL`, `ANTHROPIC_API_KEY`, `ALLOW_AI_TRAINING`, `INDEXNOW_KEY`.

## What the brief can build on

1. `events` is already a rich canonical table with moderation, SEO and commerce attached. Extend it; do not replace it.
2. The review queue in `/console` (bulk approve, keyboard) is the natural landing place for imported candidates.
3. JSON-LD parsing, safe fetching and AI extraction exist and need generalising, not rewriting.
4. Scheduling (pg_cron → `/internal/jobs` → advisory locks) can carry ingestion without new infrastructure.
5. `smart_alerts` and `artist_follows` already cover part of "alerts".

## Since the audit: the artist and organiser network

Everything above describes the code at Phase 0. Phase 10 (migrations 019–026) added a layer on top of the canonical events, without a graph database:

| Area | Tables | Code |
| --- | --- | --- |
| Personas | `user_roles`, `artist_claims`, `organizer_claims`; `users.onboarded_at`, `users.email_verified_at`; `sessions.method` | `services/roles.ts`, `routes/roles.ts`, `bootstrap.ts` (`syncAdmins`) |
| Artists | columns on `artists` (roles, base, styles, booking, travel, links, anchors, `owner_user_id`, `alias_keys`) | `routes/artists.ts`, `services/artists.ts` |
| Network | none: read from `event_artists` and `events` | `services/network.ts` |
| Gig reports | `artist_gig_reports`; an `event_sources` row with provider `artist` | `services/ingest/report.ts` |
| Affiliate | `affiliate_links`, `affiliate_payouts`; `outbound_clicks` gains `link_id`, `device`, `country`, `referrer_host` | `routes/outbound.ts`, `routes/admin/affiliate.ts` |
| Gear | `gear_items`, `artist_gear` | `services/gear.ts`, `routes/gear.ts` |
| Gigs | `gig_opportunities`, `gig_applications`, `booking_inquiries`, `artist_availability` | `services/gigs.ts`, `routes/gigs.ts` |
| Analytics | none stored | `services/analytics.ts`, `routes/analytics.ts`, `FF.track` |
| Brand campaigns | `brand_campaigns`, `brand_campaign_interests` | `routes/brands.ts` |

Rules that hold across it: admin comes only from `ADMIN_EMAIL`; follower counts never rank an artist or a gig applicant; nothing an artist reports publishes an event or edits an organiser's lineup; fees in the marketplace are not payments.

## Since the audit: the Kính đêm front

The Next front (`festfinder-web`) was rebuilt in the Kính đêm design, route by route, in six phases. It has served feestfinder.com since 2026-10-08 (above). The API-served Bảng phấn screens were removed on 2026-10-09; the API keeps `/ops`.

| Area | Where | Notes |
| --- | --- | --- |
| Pages | `festfinder-web/src/app/(kd)/` | Every route: `/`, `/list`, `/e`, `/o`, `/a` (+ directory), `/c`, `/saved`, `/about`, `/advertise`, `/stats`, `/profile`, `/app/*`, `/studio/*`, `/console/*`. Public pages render on the server with the API's SEO data. |
| Screens and parts | `festfinder-web/src/kd/` | `ui/` parts, `web/`, `app/`, `studio/`, `console/`; strings as `{en, vi}` pairs per screen; tokens in `theme.css`; `/kit` shows the parts. |
| Runtime | `festfinder-web/src/runtime/ff.ts`, `src/kd/runtime.tsx` | `FF`: API calls, session, clock, loaders; `KdProvider` holds the session, sign-in card, toasts, saves and follows. |
| Copy step | `festfinder-web/scripts/copy-ui.ts` | Copies `vendor`, `assets` and `map` from `festfinder-frontend/ui` to `public/ui/` before dev and build. |
| Phase 7 | migrations `035`–`038` | Linked images (`035`, `services/remote-images.ts`, `POST /images/check`), mixes on artist pages with likes and comments (`036`, `lib/mixes.ts`, `routes/mixes.ts`, `frame-src` for SoundCloud, Mixcloud, Spotify), ride clicks for "Đặt xe" (`037`, `lib/rides.ts`), feedback reports and their screenshots (`038`, `routes/feedback.ts`, the widget in `kd/feedback/`, `/console/feedback`). |
| New API (Phase 4–5) | migrations `027`–`030` | Boost requests (`027`), badges (`028`, `services/badges.ts`), Moments (`029`, `routes/moments.ts`), row level security on them (`030`); per-day Studio performance, the Console's numbers board. |
| Tests | `festfinder-backend/e2e/next/` | One spec per area of the site and of each back office. |

## Since 2026-10-20: no ticket sales

The owner decided FeestFinder sells no tickets and runs no door. Removed: checkout (`routes/commerce.ts`), resale, the door scanner and gate-crew sessions, revenue and payouts (`services/payouts.ts`), promo codes, refunds, the Console's order desk, the guest checkout (`POST /auth/guest`), and the screens `/app/tickets`, `/app/checkout`, `/studio/attendees|door|revenue|promos`, `/console/orders` (they redirect to their nearest place). Migration 051 moves the twelve commerce tables and `event_staff` to `archive_ticketing`. What a night draws is its views, saves and ticket clicks; who went to it is `services/attendance.ts`.
