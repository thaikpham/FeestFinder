import tzLookup from '@photostructure/tz-lookup';
import countryToCurrency from 'country-to-currency';
import type { Queryable } from '../db/index.ts';
import { slugify } from '../lib/contact.ts';
import { AppError } from '../lib/errors.ts';
import { L, same, type Lang, type Localized } from '../lib/i18n.ts';
import {
  allCities, allCountries, cityAt, cityBySlug, cityForClient, countryByCode, ensureCountry, plainText, rememberCity, type City,
} from '../lib/places.ts';
import { searchWorldCities, type WorldCity } from '../lib/world-cities.ts';

/*
 * The venue search and the pin (migration 074, 2026-12-07). Google Places (New) answers the autocomplete and a place's
 * details, the Geocoding API the place a point is in. Answers are kept a day in memory. Every call to Google is counted
 * against GEO_DAILY_CAP (a UTC day, in memory), and past it the search answers 503 rather than spend more.
 *
 * A place in a city FeestFinder does not list is not refused: resolveCity finds the registry's city its point is in, or
 * a city of its country with the same name, or creates one (`auto`, never launched, so its events stay off the public
 * lists). The city table grows only here.
 */

export interface Suggestion { placeId: string; main: string; secondary: string }

/** A place as Google sends it, cut to what the venue needs. */
export interface RawPlace {
  placeId: string;
  /** The business's name (Places); the Geocoding API's point of interest component. */
  displayName: string | null;
  types: string[];
  address: string;
  lat: number;
  lng: number;
  components: Array<{ long: string; short: string; types: string[] }>;
  /** minLng, minLat, maxLng, maxLat */
  viewport: City['bbox'] | null;
}

/** What the venue form gets for a place: its name, address, point, area and city. */
export interface GeoPlace {
  placeId: string;
  name: string | null;
  address: string;
  lat: number;
  lng: number;
  /** The district or ward, when it is not the city's own name. */
  area: string | null;
  city: ReturnType<typeof cityForClient> | null;
}

export interface GeoClient {
  autocomplete(input: {
    q: string; kind: 'address' | 'city'; lang: Lang; session: string | null; bias: { lat: number; lng: number } | null;
  }): Promise<Suggestion[]>;
  details(placeId: string, input: { lang: Lang; session: string | null }): Promise<RawPlace>;
  /** The first place the point is in, or null when Google names none. */
  reverse(lat: number, lng: number, lang: Lang): Promise<RawPlace | null>;
}

const TIMEOUT_MS = 5000;
const CACHE_MAX = 500;
const DAY_MS = 24 * 60 * 60 * 1000;
const PLACE_FIELDS = 'id,displayName,formattedAddress,location,addressComponents,types,viewport';
const AREA_TYPES = ['locality', 'postal_town', 'administrative_area_level_1', 'administrative_area_level_2'];
const LOCALITY_CHAIN = ['locality', 'postal_town', 'administrative_area_level_2', 'administrative_area_level_1'];
const NAMED_TYPES = ['establishment', 'point_of_interest'];
const AUTO_TRIES = 9;

const unavailable = () => new AppError(503, 'geo_unavailable', L('The venue search is not available right now', 'Tìm địa điểm lúc này chưa dùng được'));
const failed = () => new AppError(502, 'geo_failed', L('The venue search failed, try again', 'Tìm địa điểm lỗi, hãy thử lại'));

/** Least recently used, each answer kept for `ttl` milliseconds. */
class Lru<V> {
  private items = new Map<string, { value: V; at: number }>();
  private max: number;
  private ttl: number;
  private now: () => number;

  constructor(max: number, ttl: number, now: () => number) {
    this.max = max;
    this.ttl = ttl;
    this.now = now;
  }

  get(key: string): V | undefined {
    const hit = this.items.get(key);
    if (!hit) return undefined;
    this.items.delete(key);
    if (this.now() - hit.at > this.ttl) return undefined;
    this.items.set(key, hit);
    return hit.value;
  }

  set(key: string, value: V): void {
    this.items.delete(key);
    this.items.set(key, { value, at: this.now() });
    if (this.items.size > this.max) this.items.delete(this.items.keys().next().value!);
  }
}

/** Counts the calls to Google by UTC day; false once the day's cap is spent. */
function budget(cap: number, now: () => number): () => boolean {
  let day = '';
  let used = 0;
  return () => {
    const today = new Date(now()).toISOString().slice(0, 10);
    if (today !== day) { day = today; used = 0; }
    if (used >= cap) return false;
    used += 1;
    return true;
  };
}

/** The client over Google's APIs. `key` is GOOGLE_MAPS_API_KEY; `fetch` is replaced in the tests. */
export function googleGeo(opts: { key: string | null; dailyCap: number; fetch?: typeof fetch; now?: () => number; log?: (msg: string) => void }): GeoClient {
  const now = opts.now ?? (() => Date.now());
  /** Why Google said no, with the API's path only: the Geocoding API's query carries the key. */
  const why = (url: string, what: string) => opts.log?.(`geo: ${new URL(url).pathname} ${what}`.slice(0, 400));
  const spend = budget(opts.dailyCap, now);
  const cache = new Lru<RawPlace>(CACHE_MAX, DAY_MS, now);
  const key = (): string => {
    if (!opts.key) throw unavailable();
    return opts.key;
  };

  async function call(url: string, init: { method?: string; headers?: Record<string, string>; body?: string } = {}): Promise<any> {
    if (!spend()) throw unavailable();
    let res: Response;
    try {
      res = await (opts.fetch ?? fetch)(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (e) {
      why(url, `fetch failed: ${e instanceof Error ? e.message : String(e)}`);
      throw failed();
    }
    if (res.status === 404) throw new AppError(404, 'no_place', L('No such place', 'Không có địa điểm này'));
    const json: any = await res.json().catch(() => null);
    if (!res.ok || json === null) {
      why(url, `${res.status} ${json?.error?.status ?? ''} ${json?.error?.message ?? (json === null ? 'not JSON' : '')}`.trim());
      throw failed();
    }
    return json;
  }

  return {
    async autocomplete({ q, kind, lang, session, bias }) {
      const k = key();
      const body: Record<string, unknown> = { input: q, languageCode: lang };
      if (session) body.sessionToken = session;
      if (bias) body.locationBias = { circle: { center: { latitude: bias.lat, longitude: bias.lng }, radius: 50_000 } };
      if (kind === 'city') body.includedPrimaryTypes = ['(cities)'];
      const json = await call('https://places.googleapis.com/v1/places:autocomplete', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-Goog-Api-Key': k },
        body: JSON.stringify(body),
      });
      const out: Suggestion[] = [];
      for (const s of json.suggestions ?? []) {
        const p = s.placePrediction;
        if (!p?.placeId) continue;
        out.push({
          placeId: p.placeId,
          main: p.structuredFormat?.mainText?.text ?? p.text?.text ?? '',
          secondary: p.structuredFormat?.secondaryText?.text ?? '',
        });
      }
      return out.slice(0, 6);
    },

    async details(placeId, { lang, session }) {
      const k = key();
      const cacheKey = `${placeId}:${lang}`;
      const hit = cache.get(cacheKey);
      if (hit) return hit;
      const query = new URLSearchParams({ languageCode: lang, ...(session ? { sessionToken: session } : {}) });
      const json = await call(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?${query}`, {
        headers: { 'X-Goog-Api-Key': k, 'X-Goog-FieldMask': PLACE_FIELDS },
      });
      if (!json?.id || !json.location) throw failed();
      const place = placeFromPlaces(json);
      cache.set(cacheKey, place);
      return place;
    },

    async reverse(lat, lng, lang) {
      const k = key();
      const cacheKey = `@${lat.toFixed(5)},${lng.toFixed(5)}:${lang}`;
      const hit = cache.get(cacheKey);
      if (hit) return hit;
      const query = new URLSearchParams({ latlng: `${lat},${lng}`, language: lang, key: k });
      const json = await call(`https://maps.googleapis.com/maps/api/geocode/json?${query}`);
      if (json.status !== 'OK' && json.status !== 'ZERO_RESULTS') {
        why('https://maps.googleapis.com/maps/api/geocode/json', `${json.status} ${json.error_message ?? ''}`.trim());
        throw failed();
      }
      const first = (json.results ?? []).find((r: any) => !(r.types ?? []).includes('plus_code'));
      if (!first) return null;
      const place = placeFromGeocode(first);
      cache.set(cacheKey, place);
      return place;
    },
  };
}

const box = (a: number, b: number, c: number, d: number): City['bbox'] => [a, b, c, d];

function placeFromPlaces(j: any): RawPlace {
  const v = j.viewport;
  return {
    placeId: j.id,
    displayName: j.displayName?.text ?? null,
    types: j.types ?? [],
    address: j.formattedAddress ?? '',
    lat: j.location.latitude,
    lng: j.location.longitude,
    components: (j.addressComponents ?? []).map((c: any) => ({ long: c.longText ?? '', short: c.shortText ?? '', types: c.types ?? [] })),
    viewport: v?.low && v?.high ? box(v.low.longitude, v.low.latitude, v.high.longitude, v.high.latitude) : null,
  };
}

function placeFromGeocode(r: any): RawPlace {
  const g = r.geometry;
  const comps: any[] = r.address_components ?? [];
  const named = comps.find((c) => (c.types ?? []).some((t: string) => NAMED_TYPES.includes(t)));
  return {
    placeId: r.place_id,
    displayName: named?.long_name ?? null,
    types: r.types ?? [],
    address: r.formatted_address ?? '',
    lat: g.location.lat,
    lng: g.location.lng,
    components: comps.map((c) => ({ long: c.long_name ?? '', short: c.short_name ?? '', types: c.types ?? [] })),
    viewport: g.viewport ? box(g.viewport.southwest.lng, g.viewport.southwest.lat, g.viewport.northeast.lng, g.viewport.northeast.lat) : null,
  };
}

const part = (raw: RawPlace, type: string) => raw.components.find((c) => c.types.includes(type)) ?? null;
const partName = (raw: RawPlace, type: string): string | null => part(raw, type)?.long || null;
const after = (xs: Array<{ sort: number }>) => Math.max(0, ...xs.map((x) => x.sort)) + 10;

function localityName(raw: RawPlace): string | null {
  for (const type of LOCALITY_CHAIN) {
    const name = partName(raw, type);
    if (name) return name;
  }
  return null;
}

/**
 * The city a place is in: the registry's city whose bounds hold its point; else a city of the same country that the
 * locality's name (or an alias) matches; else a new auto city. Null when Google names no country or no locality.
 */
export async function resolveCity(q: Queryable, raw: RawPlace): Promise<City | null> {
  const at = cityAt(raw.lat, raw.lng);
  if (at) return cityBySlug(at);
  const country = part(raw, 'country')?.short.toUpperCase() ?? '';
  const name = localityName(raw);
  if (!/^[A-Z]{2}$/.test(country) || !name) return null;
  const want = plainText(name);
  const known = allCities().find((c) =>
    c.countryCode === country && [plainText(c.name.en), plainText(c.name.vi), ...c.aliases].includes(want));
  return known ?? createCity(q, raw, name, country);
}

async function createCity(q: Queryable, raw: RawPlace, name: string, cc: string): Promise<City | null> {
  // The place is the locality itself: its viewport is the city. Anything else is a point, with a quarter degree around it.
  const isArea = raw.types.some((t) => AREA_TYPES.includes(t));
  const area = isArea && raw.viewport ? raw.viewport : null;
  const bbox = area ?? box(raw.lng - 0.25, raw.lat - 0.25, raw.lng + 0.25, raw.lat + 0.25);
  const lat = area ? (area[1] + area[3]) / 2 : raw.lat;
  const lng = area ? (area[0] + area[2]) / 2 : raw.lng;

  let timezone: string;
  try {
    timezone = tzLookup(lat, lng);
  } catch {
    return null;
  }
  const currency = (countryToCurrency as Record<string, string>)[cc] ?? 'USD';
  return insertAutoCity(q, { name, cc, timezone, currency, lat, lng, bbox, aliases: [plainText(name)] });
}

/**
 * A city the registry does not list, made from a place a search found: auto, never launched. Its country is made first
 * when the registry has none; its slug is the name and its country, then -2, -3… while taken.
 */
async function insertAutoCity(q: Queryable, p: {
  name: string; cc: string; timezone: string; currency: string; lat: number; lng: number; bbox: City['bbox']; aliases: string[];
}): Promise<City | null> {
  if (!(await ensureCountry(q, p.cc))) {
    const label = (locale: string) => new Intl.DisplayNames([locale], { type: 'region' }).of(p.cc) ?? p.cc;
    await q.query(
      `insert into countries (code, name, currency, timezone, sort, auto) values ($1,$2,$3,$4,$5,true) on conflict (code) do nothing`,
      [p.cc, JSON.stringify(L(label('en'), label('vi'))), p.currency, p.timezone, after(allCountries())]);
    if (!(await ensureCountry(q, p.cc))) return null;
  }

  const stem = slugify(p.name);
  if (!stem) return null;
  const sort = after(allCities());
  for (let n = 1; n <= AUTO_TRIES; n++) {
    // The slug is the locality and its country, then -2, -3… while taken; every one stays within the table's 2–40 characters.
    const tail = `-${p.cc.toLowerCase()}${n > 1 ? `-${n}` : ''}`;
    const slug = `${stem.slice(0, 40 - tail.length).replace(/-+$/, '')}${tail}`;
    if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(slug)) return null;
    if (cityBySlug(slug)) continue;
    const { rows } = await q.query<{ slug: string; created_at: Date | string }>(
      `insert into cities (slug, country_code, name, timezone, currency, lat, lng, bbox, aliases, launched, sort, auto)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,false,$10,true) on conflict (slug) do nothing returning slug, created_at`,
      [slug, p.cc, JSON.stringify(same(p.name)), p.timezone, p.currency, p.lat, p.lng, p.bbox, p.aliases, sort]);
    if (!rows[0]) continue;
    const city: City = {
      slug, countryCode: p.cc, name: same(p.name), timezone: p.timezone, currency: p.currency, lat: p.lat, lng: p.lng,
      bbox: p.bbox, aliases: p.aliases, launched: false, sort, auto: true, createdAt: new Date(rows[0].created_at).toISOString(),
    };
    rememberCity(city);
    return city;
  }
  return null;
}

/** The names a place of the world list goes by: its name, its ASCII name and the Vietnamese ones GeoNames has. */
const namesOf = (c: WorldCity) => [c.name, c.asciiname, ...c.alternates];

/** The registry's city a point or a name points at: the one its bounds hold, else one of its country the name or an alias matches. */
export function knownCity(lat: number, lng: number, cc: string, names: string[]): City | null {
  const at = cityAt(lat, lng);
  if (at) return cityBySlug(at);
  const want = names.map(plainText).filter(Boolean);
  return allCities().find((c) =>
    c.countryCode === cc && [plainText(c.name.en), plainText(c.name.vi), ...c.aliases].some((a) => want.includes(a))) ?? null;
}

const countryNames = new Map<string, Localized>();
/** A country's name in English and Vietnamese: the registry's when it has the country, else Intl's (kept after the first read). */
function countryName(cc: string): Localized {
  const known = countryByCode(cc);
  if (known) return known.name;
  let name = countryNames.get(cc);
  if (!name) {
    const label = (locale: string) => new Intl.DisplayNames([locale], { type: 'region' }).of(cc) ?? cc;
    name = L(label('en'), label('vi'));
    countryNames.set(cc, name);
  }
  return name;
}

/** The places the city picker lists for a query, each with the registry's city it already is, when it is one. */
export function worldCitySearch(q: string) {
  return searchWorldCities(q, 20).map((c) => ({
    id: c.geonameid, name: c.name, region: c.region, countryCode: c.countryCode, country: countryName(c.countryCode),
    population: c.population, known: knownCity(c.lat, c.lng, c.countryCode, namesOf(c))?.slug ?? null,
  }));
}

/** The registry's city for a place of the world list, made when the registry does not have it yet (timezone and currency from the row). */
export async function worldCityFor(q: Queryable, row: WorldCity): Promise<City | null> {
  const known = knownCity(row.lat, row.lng, row.countryCode, namesOf(row));
  if (known) return known;
  if (!row.timezone) return null;
  const currency = (countryToCurrency as Record<string, string>)[row.countryCode] ?? 'USD';
  const aliases = [...new Set(namesOf(row).map(plainText).filter(Boolean))];
  return insertAutoCity(q, {
    name: row.name, cc: row.countryCode, timezone: row.timezone, currency, lat: row.lat, lng: row.lng,
    bbox: box(row.lng - 0.25, row.lat - 0.25, row.lng + 0.25, row.lat + 0.25), aliases,
  });
}

/** What the venue form reads for a place. */
export async function placeFrom(q: Queryable, raw: RawPlace): Promise<GeoPlace> {
  const city = await resolveCity(q, raw);
  const areaName = partName(raw, 'sublocality_level_1') ?? partName(raw, 'sublocality') ?? partName(raw, 'administrative_area_level_2');
  const cityNames = city ? [plainText(city.name.en), plainText(city.name.vi)] : [];
  const area = areaName && !cityNames.includes(plainText(areaName)) ? areaName : null;
  return {
    placeId: raw.placeId,
    name: raw.types.some((t) => NAMED_TYPES.includes(t)) ? raw.displayName : null,
    address: raw.address,
    lat: raw.lat,
    lng: raw.lng,
    area,
    city: city ? cityForClient(city) : null,
  };
}
