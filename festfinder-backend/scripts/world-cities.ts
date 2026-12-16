/**
 * The world's cities for the Studio's city picker, from GeoNames (https://www.geonames.org/, CC BY 4.0):
 * every place of 15,000 people or more (cities15000.txt), its region's ASCII name
 * (admin1CodesASCII.txt) and its country's English name (countryInfo.txt). Written to
 * src/data/world-cities.tsv.gz, which src/lib/world-cities.ts reads.
 *
 *   node scripts/world-cities.ts <dir>
 *
 * <dir> is a new, empty folder holding the three files, unzipped from
 * https://download.geonames.org/export/dump/ (cities15000.zip, admin1CodesASCII.txt, countryInfo.txt).
 * They are data: read, never run. Run it again only when GeoNames publishes a new dump, and keep the
 * credit ("GeoNames (CC BY 4.0)") wherever the list is shown.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/world-cities.ts <dir holding cities15000.txt, admin1CodesASCII.txt, countryInfo.txt>');

const lines = (name: string) => readFileSync(join(dir, name), 'utf8').split('\n');
/** A field as one tab-separated cell: no tab, no line break. */
const cell = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim();

/** A name with a letter of Vietnamese's own: ă, đ, ơ, ư, or a vowel with a tone mark (U+1EA0–U+1EF9). */
const VIETNAMESE = /[ĂăĐđƠơƯưẠ-ỹ]/;
const vietnamese = (alt: string) => VIETNAMESE.test(alt.normalize('NFC'));

const regions = new Map<string, string>();
for (const line of lines('admin1CodesASCII.txt')) {
  const [code, , ascii] = line.split('\t');
  if (code && ascii) regions.set(code, cell(ascii));
}

const countries = new Map<string, string>();
for (const line of lines('countryInfo.txt')) {
  if (!line || line.startsWith('#')) continue;
  const f = line.split('\t');
  if (f[0] && f[4]) countries.set(f[0], cell(f[4]));
}

const out = [
  '# GeoNames (https://www.geonames.org/), CC BY 4.0: cities of 15,000 people or more. Built by scripts/world-cities.ts.',
  '# geonameid, name, asciiname, Vietnamese alternate names, latitude, longitude, country code, country, region, population, timezone',
];
let cities = 0;
let withVietnamese = 0;
let noCountry = 0;
for (const line of lines('cities15000.txt')) {
  if (!line) continue;
  // GeoNames columns: 0 geonameid, 1 name, 2 asciiname, 3 alternatenames, 4 lat, 5 lng, 8 country code,
  // 10 admin1 code, 14 population, 17 timezone.
  const f = line.split('\t');
  const cc = f[8] ?? '';
  const alts = [...new Set((f[3] ?? '').split(',').map(cell).filter((a) => a && vietnamese(a)))];
  const country = countries.get(cc) ?? '';
  if (!country) noCountry++;
  if (alts.length) withVietnamese++;
  cities++;
  out.push([
    f[0], cell(f[1] ?? ''), cell(f[2] ?? ''), alts.join('|'), f[4], f[5], cc, country,
    regions.get(`${cc}.${f[10] ?? ''}`) ?? '', f[14], f[17] ?? '',
  ].join('\t'));
}

const target = new URL('../src/data/world-cities.tsv.gz', import.meta.url);
mkdirSync(new URL('.', target), { recursive: true });
const gz = gzipSync(out.join('\n') + '\n', { level: 9 });
writeFileSync(target, gz);
console.log(`${cities} cities, ${withVietnamese} with Vietnamese alternates, ${noCountry} without a country name, ${gz.length} bytes written to src/data/world-cities.tsv.gz`);
