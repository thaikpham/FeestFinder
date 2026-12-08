import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { plainText } from './places.ts';

/*
 * Every place of 15,000 people or more in the world, from GeoNames (https://www.geonames.org/,
 * CC BY 4.0; src/data/world-cities.tsv.gz, built by scripts/world-cities.ts). The city picker
 * searches it, so a city of any country can be chosen without Google. A place chosen is made a
 * city of its own (services/geo.ts), never launched.
 */

/** One place of the list. */
export interface WorldCity {
  geonameid: number;
  name: string;
  asciiname: string;
  /** Vietnamese names GeoNames has for the place. */
  alternates: string[];
  lat: number;
  lng: number;
  countryCode: string;
  country: string;
  region: string;
  population: number;
  timezone: string;
}

interface Indexed { city: WorldCity; keys: string[] }

let index: { byId: Map<number, WorldCity>; rows: Indexed[] } | null = null;

/** Read on the first search or lookup, never at boot: the file is about 0.9 MB gzipped. */
function load(): { byId: Map<number, WorldCity>; rows: Indexed[] } {
  if (index) return index;
  const text = gunzipSync(readFileSync(new URL('../data/world-cities.tsv.gz', import.meta.url))).toString('utf8');
  const byId = new Map<number, WorldCity>();
  const rows: Indexed[] = [];
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const [id, name, asciiname, alts, lat, lng, countryCode, country, region, population, timezone] = line.split('\t');
    const city: WorldCity = {
      geonameid: Number(id), name, asciiname, alternates: alts ? alts.split('|') : [],
      lat: Number(lat), lng: Number(lng), countryCode, country, region, population: Number(population), timezone,
    };
    // Folded the way a query is (plainText): the names, their ASCII form and the Vietnamese alternates.
    const keys = [...new Set([name, asciiname, ...city.alternates].map(plainText).filter(Boolean))];
    byId.set(city.geonameid, city);
    rows.push({ city, keys });
  }
  index = { byId, rows };
  return index;
}

/** 0 a whole name, 1 a name's start, 2 a word's start inside it, 3 inside it; null when none. */
function rank(key: string, q: string): number | null {
  if (key === q) return 0;
  if (key.startsWith(q)) return 1;
  if (` ${key}`.includes(` ${q}`)) return 2;
  if (key.includes(q)) return 3;
  return null;
}

/** The places a query names, best first; ties go to the bigger place. Aliases count as names. */
export function searchWorldCities(q: string, limit = 20): WorldCity[] {
  const query = plainText(q);
  if (!query) return [];
  const hits: { rank: number; city: WorldCity }[] = [];
  for (const { city, keys } of load().rows) {
    let best: number | null = null;
    for (const key of keys) {
      const r = rank(key, query);
      if (r !== null && (best === null || r < best)) best = r;
      if (best === 0) break;
    }
    if (best !== null) hits.push({ rank: best, city });
  }
  hits.sort((a, b) => a.rank - b.rank || b.city.population - a.city.population);
  return hits.slice(0, limit).map((h) => h.city);
}

/** One place of the list by its GeoNames id, or null. */
export function worldCity(geonameid: number): WorldCity | null {
  return load().byId.get(geonameid) ?? null;
}
