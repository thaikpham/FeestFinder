import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { AppError, notFound } from '../lib/errors.ts';
import { L } from '../lib/i18n.ts';
import { cityForClient } from '../lib/places.ts';
import { worldCity } from '../lib/world-cities.ts';
import { parse } from '../lib/validate.ts';
import { placeFrom, worldCityFor, worldCitySearch } from '../services/geo.ts';

/*
 * The venue search and the pin (services/geo.ts, migration 074). No sign-in: the organiser's form keeps
 * what it picks (the venue's address, its point, its city). Answers are private and never shared.
 *
 *   GET /geo/autocomplete?q=&kind=address|city&session=&lat=&lng=   { suggestions }
 *   GET /geo/place/:placeId?session=                                 { place }
 *   GET /geo/reverse?lat=&lng=                                       { place }
 *   GET /geo/cities?q=                                               { cities } (the world's places, GeoNames; no Google)
 *   GET /geo/cities/:id                                              { city } (a place of that list made a city)
 */

/** 60 a minute per visitor (the account when signed in, else the IP). */
const RATE = {
  max: 60,
  timeWindow: '1 minute',
  hook: 'preHandler' as const,
  keyGenerator: (req: FastifyRequest) => req.session?.user?.id ?? req.clientIp,
};

/** A session token from the browser. One that does not fit is ignored, never refused. */
const Session = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).optional().catch(undefined);

/** A coordinate in a query string: a number between the bounds, else refused. */
const coord = (min: number, max: number) => z.preprocess(
  (v) => (typeof v === 'string' && v.trim() !== '' ? Number(v) : v),
  z.number().min(min).max(max));

const PlaceId = z.string().regex(/^[A-Za-z0-9_-]{1,300}$/);

export default async function geoRoutes(app: FastifyInstance) {
  const ctx = app.ctx;

  app.get('/geo/autocomplete', { config: { rateLimit: RATE } }, async (req, reply) => {
    reply.header('cache-control', 'private, no-store');
    const b = parse(z.object({
      q: z.string().optional(),
      kind: z.enum(['address', 'city']).catch('address'),
      session: Session,
      lat: coord(-90, 90).optional(),
      lng: coord(-180, 180).optional(),
    }), req.query);
    const q = (b.q ?? '').trim();
    // Two letters at least, and a search Google would refuse at 120 is answered here, without a call.
    if (q.length < 2 || q.length > 120) return { suggestions: [] };
    const bias = b.lat !== undefined && b.lng !== undefined ? { lat: b.lat, lng: b.lng } : null;
    return { suggestions: await ctx.geo.autocomplete({ q, kind: b.kind, lang: req.lang, session: b.session ?? null, bias }) };
  });

  app.get('/geo/place/:placeId', { config: { rateLimit: RATE } }, async (req, reply) => {
    reply.header('cache-control', 'private, no-store');
    const { placeId } = parse(z.object({ placeId: PlaceId }), req.params);
    const { session } = parse(z.object({ session: Session }), req.query);
    const raw = await ctx.geo.details(placeId, { lang: req.lang, session: session ?? null });
    return { place: await placeFrom(ctx.db, raw) };
  });

  app.get('/geo/reverse', { config: { rateLimit: RATE } }, async (req, reply) => {
    reply.header('cache-control', 'private, no-store');
    const { lat, lng } = parse(z.object({ lat: coord(-90, 90), lng: coord(-180, 180) }), req.query);
    const raw = await ctx.geo.reverse(lat, lng, req.lang);
    if (!raw) throw notFound(L('No place at this point', 'Không có địa điểm ở vị trí này'));
    return { place: await placeFrom(ctx.db, raw) };
  });

  // The city picker's list: no key, no call out, so it never answers 503.
  app.get('/geo/cities', { config: { rateLimit: RATE } }, async (req, reply) => {
    reply.header('cache-control', 'private, no-store');
    const { q } = parse(z.object({ q: z.string().max(120).optional() }), req.query);
    const query = (q ?? '').trim();
    if (!query) return { cities: [] };
    return { cities: worldCitySearch(query) };
  });

  app.get('/geo/cities/:id', { config: { rateLimit: RATE } }, async (req, reply) => {
    reply.header('cache-control', 'private, no-store');
    const { id } = parse(z.object({ id: z.coerce.number().int().positive().max(2147483647) }), req.params);
    const row = worldCity(id);
    if (!row) throw notFound(L('No city with this id', 'Không có thành phố với mã này'));
    const city = await worldCityFor(ctx.db, row);
    if (!city) throw new AppError(422, 'city_unavailable', L('This city cannot be added', 'Không thể thêm thành phố này'));
    return { city: cityForClient(city) };
  });
}
