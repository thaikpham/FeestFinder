/**
 * The home page (/ and its languages; /list and /map redirect here): the map (owner, 2026-12-11: the
 * map is the home page, the "Sự kiện" place is gone). Top to bottom (./dashboard.tsx): the map of every
 * coming night with the page's title over it, the week strip on its foot, the highlight (the featured
 * shelf on, with three live events or more, else the world's festivals; none on a city's page or once
 * the address narrows it), the banner (or the "Quảng cáo ở đây" row), the timeline of every coming night,
 * then the month's calendar. `city`: one city's page (/?city=<slug>, app/(kd)/in/[city]), its nights only.
 * The page is the same for every visitor and cached a minute; the search, a style or a branch of the EDM
 * tree in the address (`?q=`, `?style=`, `?branch=`) are read in the browser. The questions moved to /about.
 */
import { apiOr, SITE_URL, type Lang } from '@/lib/api';
import { fill, pick, tx, type Pair } from '../../copy';
import { KdProvider } from '../../runtime';
import type { Card } from '../../types';
import { EventCard } from '../card';
import { DAY } from '../card-fit';
import { WebNav } from '../chrome';
import { AdBanner, AdvertiseRow, type Ad } from './ad';
import type { HomeEvent } from './calendar';
import { Dashboard } from './dashboard';
import { LIST } from './copy';
import { InLang } from '@/kd/ui/in-lang';

export interface Meta {
  cities: { slug: string; country: string; name: Pair; timezone: string; center: [number, number] | null; bbox: [number, number, number, number] | null }[];
  countries: { code: string; name: Pair; timezone: string }[];
  styles: { key: string; label: Pair; genre: string | null }[];
  /** The EDM tree's branches, for a home page narrowed by ?branch= (/edm). */
  branches?: { key: string; label: Pair }[];
}

type Shelf = { id: string; slug: string; name: Pair; sponsored: boolean; items: Card[] };

/** Only what the map, the timeline and the calendar draw goes to the browser. */
const slim = (e: HomeEvent): HomeEvent => ({
  id: e.id, slug: e.slug, title: e.title, genre: e.genre, styles: e.styles, startsOn: e.startsOn, endsOn: e.endsOn,
  startTime: e.startTime, endTime: e.endTime, startsAt: e.startsAt, endsAt: e.endsAt, timezone: e.timezone, cityLabel: e.cityLabel,
  coverUrl: e.coverUrl, logoUrl: e.logoUrl ?? null, priceFrom: e.priceFrom, currency: e.currency, isFree: e.isFree, priceUnknown: e.priceUnknown, soldOut: e.soldOut,
  venue: e.venue, lat: e.lat, lng: e.lng, approx: e.approx,
});

export async function HomePage({ lang, city }: { lang: Lang; city?: string }) {
  const T = pick(LIST, lang);
  const nightsQuery = new URLSearchParams({ time: 'all', upcoming: 'true', limit: '500' });
  if (city) nightsQuery.set('city', city);
  const [meta, nights, ad, flagship, shelves] = await Promise.all([
    apiOr<Meta>('/meta/discovery', { cities: [], countries: [], styles: [] }, { revalidate: 300 }),
    apiOr<{ items: HomeEvent[]; today?: string }>(`/events/map?${nightsQuery}`, { items: [] }, { lang }),
    apiOr<{ ad: Ad | null }>('/ads?placement=banner', { ad: null }, { lang }),
    city ? Promise.resolve({ items: [] as Card[] }) : apiOr<{ items: Card[] }>('/events?time=all&upcoming=true&flagship=true&limit=8', { items: [] }, { lang }),
    city ? Promise.resolve({ items: [] as Shelf[] }) : apiOr<{ items: Shelf[] }>('/shelves', { items: [] }, { lang }),
  ]);

  // One highlight slot, never on one city's page: the first shelf on, else the festivals.
  const shelf = shelves.items[0] ?? null;
  const items = shelf ? shelf.items.slice(0, 8) : flagship.items;
  const hero = items.find((e) => e.coverUrl)?.id;
  const countryName = (code: string) => tx(meta.countries.find((c) => c.code === code)?.name, lang) || null;
  const highlight = items.length ? (
    <section aria-labelledby="hl-h" data-surface={shelf ? 'shelf' : 'flagship'} className="kd-wrap kd-days flex flex-col gap-3 pt-14">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id="hl-h" className="kd-d3">{shelf ? tx(shelf.name, lang) : T.flagship}</h2>
        {shelf?.sponsored ? <span className="kd-m">{T.sponsored}</span> : null}
      </div>
      <div className="kd-cards">{items.map((e) => <EventCard key={e.id} e={e} lang={lang} eager={e.id === hero} fit={DAY} country={countryName(e.country)} />)}</div>
    </section>
  ) : null;
  const banner = ad.ad ? <section className="kd-wrap pt-14"><AdBanner ad={ad.ad} lang={lang} /></section> : <AdvertiseRow lang={lang} />;
  const cityName = city ? tx(meta.cities.find((c) => c.slug === city)?.name, lang) : null;
  const self = city ? `/?city=${city}` : '/';

  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        {/* The map's files, on their way behind the page's own (runtime/ff.ts loadMap runs them once the page has loaded). */}
        {['maplibre-gl-shared.mjs', 'maplibre-gl.mjs'].map((f) => <link key={f} rel="modulepreload" href={`/ui/vendor/maplibre/${f}`} fetchPriority="low" />)}
        {['map/ff-map.js', 'vendor/maplibre/pmtiles.js'].map((f) => <link key={f} rel="preload" as="script" href={`/ui/${f}`} fetchPriority="low" />)}
        <link rel="preload" as="style" href="/ui/vendor/maplibre/maplibre-gl.css" fetchPriority="low" />
        <link rel="preload" as="fetch" href="/map/style.json" crossOrigin="anonymous" fetchPriority="low" />
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} current="map" />
          <Dashboard
            lang={lang}
            heading={cityName ? fill(T.cityTitle, { c: cityName }) : T.homeTitle}
            events={nights.items.map(slim)}
            // The API's day, so the server and the browser mark the same today.
            today={nights.today ?? new Date().toISOString().slice(0, 10)}
            city={city}
            styles={meta.styles.map((s) => ({ key: s.key, label: s.label }))}
            branches={meta.branches ?? []}
            places={meta.cities.flatMap((c) => (c.center ? [{ name: tx(c.name, lang), at: c.center, box: c.bbox }] : []))}
            highlight={highlight}
            banner={banner}
            siteUrl={SITE_URL}
          />
        </div>
      </KdProvider>
    </InLang>
  );
}
