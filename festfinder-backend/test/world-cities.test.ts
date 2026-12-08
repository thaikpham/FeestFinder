import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setup, type TestEnv } from './helpers.ts';
import { searchWorldCities, worldCity } from '../src/lib/world-cities.ts';
import { one } from '../src/db/index.ts';

/*
 * The city picker's list (lib/world-cities.ts, services/geo.ts, routes/geo.ts): every place of 15,000 people or more
 * from GeoNames, searched without Google. A place chosen is made a city of its own, never launched.
 */

describe('the world list (lib/world-cities.ts)', () => {
  it('finds a Vietnamese name, with or without its marks, to the city FeestFinder lists', () => {
    const [top] = searchWorldCities('Đà Nẵng', 5);
    assert.equal(top.geonameid, 1583992);
    assert.equal(top.countryCode, 'VN');
    assert.equal(searchWorldCities('da nang', 5)[0].geonameid, 1583992);
    assert.equal(searchWorldCities('', 5).length, 0);
  });

  it('puts the biggest Berlin first', () => {
    const [top] = searchWorldCities('berlin', 5);
    assert.equal(top.geonameid, 2950159);
    assert.equal(top.countryCode, 'DE');
    assert.equal(top.timezone, 'Europe/Berlin');
  });

  it('lists several San Joses, each with its region', () => {
    const hits = searchWorldCities('san jose', 8);
    assert.ok(hits.length >= 3);
    assert.ok(hits.every((c) => c.region), 'every San Jose names its region');
    assert.equal(worldCity(hits[0].geonameid)?.name, hits[0].name);
  });

  it('knows a place by its GeoNames id, and no id it does not list', () => {
    assert.equal(worldCity(2950159)?.name, 'Berlin');
    assert.equal(worldCity(1), null);
  });
});

describe('the city picker (routes/geo.ts)', () => {
  let env: TestEnv;
  before(async () => { env = await setup(); });
  after(async () => { await env.close(); });

  it('answers the world list with no Google key, private and never 503', async () => {
    const r = await env.as().get(`/geo/cities?q=${encodeURIComponent('Đà Nẵng')}`);
    assert.equal(r.status, 200);
    assert.equal(r.headers['cache-control'], 'private, no-store');
    const [top] = r.body.cities;
    assert.equal(top.id, 1583992);
    assert.equal(top.name, 'Da Nang');
    assert.equal(top.region, 'Da Nang City');
    assert.equal(top.countryCode, 'VN');
    assert.deepEqual(top.country, { en: 'Vietnam', vi: 'Việt Nam' });
    assert.equal(top.known, 'da-nang', 'a place inside a launched city is that city');

    const berlin = await env.as().get('/geo/cities?q=berlin');
    assert.equal(berlin.status, 200);
    assert.equal(berlin.body.cities[0].countryCode, 'DE');
    assert.equal(berlin.body.cities[0].known, null);

    assert.deepEqual((await env.as().get('/geo/cities?q=')).body, { cities: [] });
  });

  it('lists several San Joses with their regions', async () => {
    const r = await env.as().get(`/geo/cities?q=${encodeURIComponent('san jose')}`);
    assert.equal(r.status, 200);
    assert.ok(r.body.cities.length >= 3);
    assert.ok(r.body.cities.every((c: { region: string }) => c.region));
  });

  it('makes the place chosen a city of its own, with its row\'s timezone and currency, and gives the same one again', async () => {
    const first = await env.as().get('/geo/cities/2950159');
    assert.equal(first.status, 200);
    assert.equal(first.body.city.slug, 'berlin-de');
    assert.equal(first.body.city.timezone, 'Europe/Berlin');
    assert.equal(first.body.city.currency, 'EUR');

    const city = await one<any>(env.ctx.db, 'select launched, auto from cities where slug = $1', ['berlin-de']);
    assert.deepEqual(city, { launched: false, auto: true });

    const again = await env.as().get('/geo/cities/2950159');
    assert.equal(again.body.city.slug, 'berlin-de');
    const rows = await one<any>(env.ctx.db, "select count(*)::int as n from cities where slug like 'berlin%'", []);
    assert.equal(rows.n, 1);
  });

  it('refuses an id the list does not have', async () => {
    const r = await env.as().get('/geo/cities/1');
    assert.equal(r.status, 404);
  });
});
