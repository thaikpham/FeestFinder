import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setup, type TestEnv } from './helpers.ts';
import { googleGeo } from '../src/services/geo.ts';
import { one } from '../src/db/index.ts';

/*
 * The venue search and the pin (services/geo.ts, routes/geo.ts). Google is a fake fetch: every call is kept, so a test
 * can say what was asked and that nothing was asked twice.
 */

interface Reply { status?: number; body: unknown }
interface Sent { url: string; body: any; headers: Record<string, string> }

function fakeGoogle(answer: (url: string) => Reply) {
  const calls: Sent[] = [];
  const send: typeof globalThis.fetch = async (url, init = {}) => {
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : null;
    calls.push({ url: String(url), body, headers: (init.headers ?? {}) as Record<string, string> });
    const r = answer(String(url));
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch: send, calls };
}

const idOf = (url: string) => decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '');

/** A venue as Places (New) sends it: its name, its locality, an optional district, its country. */
function venue(id: string, name: string, lat: number, lng: number, locality: string, country: string, cc: string, district?: string) {
  return {
    id,
    displayName: { text: name },
    formattedAddress: `1 Test Street, ${locality}, ${country}`,
    location: { latitude: lat, longitude: lng },
    types: ['establishment', 'point_of_interest'],
    viewport: { low: { latitude: lat - 0.001, longitude: lng - 0.001 }, high: { latitude: lat + 0.001, longitude: lng + 0.001 } },
    addressComponents: [
      { longText: locality, shortText: locality, types: ['locality', 'political'] },
      ...(district ? [{ longText: district, shortText: district, types: ['sublocality_level_1', 'sublocality', 'political'] }] : []),
      { longText: country, shortText: cc, types: ['country', 'political'] },
    ],
  };
}

const PLACES: Record<string, unknown> = {
  ChIJhanoi: venue('ChIJhanoi', 'Hanoi Hall', 21.0285, 105.8542, 'Hà Nội', 'Vietnam', 'VN', 'Hoàn Kiếm'),
  ChIJphuket: venue('ChIJphuket', 'Phuket Beach Club', 7.8804, 98.3923, 'Phuket', 'Thailand', 'TH'),
  ChIJberlin: venue('ChIJberlin', 'Berlin Test Hall', 52.52, 13.405, 'Berlin', 'Germany', 'DE'),
};

const SUGGESTIONS = {
  suggestions: [{
    placePrediction: {
      placeId: 'ChIJhanoi',
      text: { text: 'Hanoi Hall, Hà Nội, Vietnam' },
      structuredFormat: { mainText: { text: 'Hanoi Hall' }, secondaryText: { text: 'Hà Nội, Vietnam' } },
    },
  }],
};

// The Geocoding API's answer for the point of Hanoi Hall: a named place first, then its locality and country.
const GEOCODE_HIT = {
  status: 'OK',
  results: [{
    place_id: 'ChIJrev',
    types: ['establishment', 'point_of_interest'],
    formatted_address: '1 Test Street, Hà Nội, Vietnam',
    geometry: {
      location: { lat: 21.0285, lng: 105.8542 },
      viewport: { southwest: { lat: 21.02, lng: 105.85 }, northeast: { lat: 21.03, lng: 105.86 } },
    },
    address_components: [
      { long_name: 'Hanoi Hall', short_name: 'Hanoi Hall', types: ['point_of_interest', 'establishment'] },
      { long_name: 'Hà Nội', short_name: 'Hà Nội', types: ['locality', 'political'] },
      { long_name: 'Vietnam', short_name: 'VN', types: ['country', 'political'] },
    ],
  }],
};

function google(url: string): Reply {
  if (url.includes('places:autocomplete')) return { body: SUGGESTIONS };
  if (url.includes('/maps/api/geocode/')) {
    const latlng = new URL(url).searchParams.get('latlng');
    return latlng === '21.0285,105.8542' ? { body: GEOCODE_HIT } : { body: { status: 'ZERO_RESULTS', results: [] } };
  }
  if (idOf(url) === 'ChIJbroken') return { status: 403, body: { error: { code: 403, status: 'PERMISSION_DENIED', message: 'Places API (New) has not been used in project 1 before or it is disabled.' } } };
  const place = PLACES[idOf(url)];
  return place ? { body: place } : { status: 404, body: {} };
}

describe('venue search and pin (services/geo.ts)', () => {
  let env: TestEnv;
  let token: string;
  let fake: ReturnType<typeof fakeGoogle>;
  const logged: string[] = [];
  before(async () => {
    fake = fakeGoogle(google);
    env = await setup({ geo: googleGeo({ key: 'test-key', dailyCap: 5000, fetch: fake.fetch, log: (m) => logged.push(m) }) });
    token = await env.organizer();
  });
  after(async () => { await env.close(); });

  it('answers suggestions with the session and the language, and asks Google nothing for a short search', async () => {
    const before = fake.calls.length;
    const r = await env.as().get('/geo/autocomplete?q=Hanoi%20Hall&session=abcdefgh1234&lat=21.03&lng=105.85');
    assert.equal(r.status, 200);
    assert.equal(r.headers['cache-control'], 'private, no-store');
    assert.deepEqual(r.body.suggestions, [{ placeId: 'ChIJhanoi', main: 'Hanoi Hall', secondary: 'Hà Nội, Vietnam' }]);
    const sent = fake.calls[before];
    assert.match(sent.url, /places:autocomplete$/);
    assert.equal(sent.headers['X-Goog-Api-Key'], 'test-key');
    assert.equal(sent.body.input, 'Hanoi Hall');
    assert.equal(sent.body.languageCode, 'en');
    assert.equal(sent.body.sessionToken, 'abcdefgh1234');
    assert.equal(sent.body.locationBias.circle.center.latitude, 21.03);

    assert.deepEqual((await env.as().get('/geo/autocomplete?q=a')).body, { suggestions: [] });
    assert.equal(fake.calls.length, before + 1, 'a one-letter search is answered here, without a call');

    await env.as().get('/geo/autocomplete?q=Hanoi&session=x');
    assert.equal(fake.calls.at(-1)!.body.sessionToken, undefined, 'a session that does not fit is ignored, not refused');

    await env.as().get('/geo/autocomplete?q=Berlin&kind=city');
    assert.deepEqual(fake.calls.at(-1)!.body.includedPrimaryTypes, ['(cities)']);
  });

  it('reads a place in a launched city, with its district as the area', async () => {
    const r = await env.as().get('/geo/place/ChIJhanoi');
    assert.equal(r.status, 200);
    assert.equal(r.body.place.placeId, 'ChIJhanoi');
    assert.equal(r.body.place.name, 'Hanoi Hall');
    assert.equal(r.body.place.address, '1 Test Street, Hà Nội, Vietnam');
    assert.equal(r.body.place.area, 'Hoàn Kiếm');
    assert.equal(r.body.place.city.slug, 'ha-noi');
    assert.equal(r.body.place.city.country, 'VN');
  });

  it('reads a place in a city FeestFinder does not list, and the city stays unlisted', async () => {
    const r = await env.as().get('/geo/place/ChIJphuket');
    assert.equal(r.status, 200);
    assert.equal(r.body.place.city.slug, 'phuket');
    const row = await one<any>(env.ctx.db, 'select launched, auto from cities where slug = $1', ['phuket']);
    assert.deepEqual({ launched: row.launched, auto: row.auto }, { launched: false, auto: false });
  });

  it('creates a city for a place in a country FeestFinder does not list, once, and a night pinned there is saved', async () => {
    const r = await env.as().get('/geo/place/ChIJberlin');
    assert.equal(r.status, 200);
    assert.deepEqual(
      { slug: r.body.place.city.slug, country: r.body.place.city.country, timezone: r.body.place.city.timezone, currency: r.body.place.city.currency },
      { slug: 'berlin-de', country: 'DE', timezone: 'Europe/Berlin', currency: 'EUR' });
    const city = await one<any>(env.ctx.db, 'select launched, auto from cities where slug = $1', ['berlin-de']);
    assert.deepEqual({ launched: city.launched, auto: city.auto }, { launched: false, auto: true });
    const country = await one<any>(env.ctx.db, 'select auto from countries where code = $1', ['DE']);
    assert.equal(country.auto, true);

    // The same point again is the same city: no second row.
    await env.as().get('/geo/place/ChIJberlin');
    const rows = await one<any>(env.ctx.db, "select count(*)::int as n from cities where slug like 'berlin%'", []);
    assert.equal(rows.n, 1);

    const draft = await env.as(token).post('/organizer/events', { title: 'Berlin night', genre: 'EDM' });
    assert.equal(draft.status, 201);
    const pinned = await env.as(token).patch(`/organizer/events/${draft.body.id}`, { lat: 52.52, lng: 13.405 });
    assert.equal(pinned.status, 200);
    assert.equal(pinned.body.city, 'berlin-de');
    assert.equal(pinned.body.currency, 'EUR');
  });

  it("passes Google's own failures on: an unknown place is 404, a failed call 502", async () => {
    const unknown = await env.as().get('/geo/place/ChIJunknown');
    assert.equal(unknown.status, 404);
    assert.equal(unknown.body.error.code, 'no_place');
    const broken = await env.as().get('/geo/place/ChIJbroken');
    assert.equal(broken.status, 502);
    assert.equal(broken.body.error.code, 'geo_failed');
    // The log says why Google refused, and never the key.
    const line = logged.find((m) => m.includes('PERMISSION_DENIED'));
    assert.ok(line?.includes('/v1/places/ChIJbroken') && line.includes('has not been used'), line);
    assert.ok(logged.every((m) => !m.includes('test-key')));
  });

  it('names the place a point is in, and says so when none is', async () => {
    const hit = await env.as().get('/geo/reverse?lat=21.0285&lng=105.8542');
    assert.equal(hit.status, 200);
    assert.equal(hit.body.place.placeId, 'ChIJrev');
    assert.equal(hit.body.place.name, 'Hanoi Hall');
    assert.equal(hit.body.place.city.slug, 'ha-noi');
    const miss = await env.as().get('/geo/reverse?lat=0&lng=0');
    assert.equal(miss.status, 404);
    assert.match(miss.body.error.message, /No place at this point/);
  });
});

describe('venue search past the day cap (GEO_DAILY_CAP)', () => {
  let env: TestEnv;
  let fake: ReturnType<typeof fakeGoogle>;
  before(async () => {
    fake = fakeGoogle(google);
    env = await setup({ geo: googleGeo({ key: 'test-key', dailyCap: 1, fetch: fake.fetch }) });
  });
  after(async () => { await env.close(); });

  it('answers from memory without spending, and refuses with 503 once the day is spent', async () => {
    assert.equal((await env.as().get('/geo/place/ChIJhanoi')).status, 200);
    assert.equal((await env.as().get('/geo/place/ChIJhanoi')).status, 200, 'the second read is kept, so it costs nothing');
    assert.equal(fake.calls.length, 1);
    const spent = await env.as().get('/geo/place/ChIJphuket');
    assert.equal(spent.status, 503);
    assert.equal(spent.body.error.code, 'geo_unavailable');
    assert.equal(fake.calls.length, 1, 'past the cap, nothing is sent to Google');
  });
});

describe('venue search without a key (GOOGLE_MAPS_API_KEY unset)', () => {
  let env: TestEnv;
  before(async () => { env = await setup(); });
  after(async () => { await env.close(); });

  it('answers 503 for every search and read', async () => {
    const search = await env.as().get('/geo/autocomplete?q=Hanoi');
    assert.equal(search.status, 503);
    assert.equal(search.body.error.code, 'geo_unavailable');
    const read = await env.as().get('/geo/place/ChIJhanoi');
    assert.equal(read.status, 503);
    assert.equal(read.body.error.code, 'geo_unavailable');
  });
});

describe('venue search rate limit (60 a minute per visitor)', () => {
  let env: TestEnv;
  before(async () => {
    const fake = fakeGoogle(google);
    env = await setup({ geo: googleGeo({ key: 'test-key', dailyCap: 5000, fetch: fake.fetch }) });
  });
  after(async () => { await env.close(); });

  it('refuses the 61st search in a minute with 429', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 61; i++) {
      statuses.push((await env.as().get('/geo/autocomplete?q=Hanoi', { 'x-forwarded-for': '198.51.100.7' })).status);
    }
    assert.ok(statuses.slice(0, 60).every((s) => s === 200), `the first 60 pass: ${statuses.slice(0, 60)}`);
    assert.equal(statuses[60], 429);
  });
});
