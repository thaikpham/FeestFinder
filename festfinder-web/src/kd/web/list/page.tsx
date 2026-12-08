/**
 * The home page (/ and its languages; /list redirects here): the nights by day (owner, 2026-11-12).
 * Top to bottom: the highlight (the featured shelf on, with three live events or more, else the
 * world's festivals; none once the list is narrowed), the banner (or the "Quảng cáo ở đây" row), the
 * chips (tonight, the weekend, free), then the list by day, loaded on scroll (browser.tsx). `city`: one
 * city's list (/?city=<slug>, app/(kd)/in/[city]). `/map` is the map of the same nights (MapPage).
 * The questions moved to /about (owner, 2026-10-17).
 */
import { apiOr, jsonLdHtml, SITE_URL, type Lang } from '@/lib/api';
import { siteGraph } from '@/lib/site';
import { pick, tx, type Pair } from '../../copy';
import { inLang } from '../../link';
import { KdProvider } from '../../runtime';
import type { Card } from '../../types';
import { EventCard } from '../card';
import { DAY } from '../card-fit';
import { WebFooter, WebNav } from '../chrome';
import { ChipLink } from '../../ui/actions';
import { AdBanner, AdvertiseRow, type Ad } from './ad';
import type { HomeEvent } from './calendar';
import { ListBrowser } from './browser';
import { Dashboard } from './dashboard';
import { LIST } from './copy';
import { InLang } from '@/kd/ui/in-lang';

export interface Meta {
  cities: { slug: string; country: string; name: Pair; timezone: string; center: [number, number] | null; bbox: [number, number, number, number] | null }[];
  countries: { code: string; name: Pair; timezone: string }[];
  styles: { key: string; label: Pair; genre: string | null }[];
}

type Shelf = { id: string; slug: string; name: Pair; sponsored: boolean; items: Card[] };
type Query = Record<string, string | string[] | undefined>;

/** The first value of an address's parameter, or nothing. */
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

/** Only what the map and the calendar draw goes to the browser. */
const slim = (e: HomeEvent): HomeEvent => ({
  id: e.id, slug: e.slug, title: e.title, genre: e.genre, styles: e.styles, startsOn: e.startsOn, endsOn: e.endsOn,
  startTime: e.startTime, endTime: e.endTime, startsAt: e.startsAt, endsAt: e.endsAt, timezone: e.timezone, cityLabel: e.cityLabel,
  coverUrl: e.coverUrl, logoUrl: e.logoUrl ?? null, priceFrom: e.priceFrom, currency: e.currency, isFree: e.isFree, priceUnknown: e.priceUnknown, soldOut: e.soldOut,
  venue: e.venue, lat: e.lat, lng: e.lng, approx: e.approx,
});

export async function ListPage({ lang, city, query = {} }: { lang: Lang; city?: string; query?: Query }) {
  const T = pick(LIST, lang);
  // The address's own list: the city, the search, a style, the chips (tonight, the weekend, free).
  const cityOf = [city, one(query.city)].find((c) => c && /^[a-z0-9-]{1,80}$/.test(c));
  const q = one(query.q)?.trim().slice(0, 200);
  const style = one(query.style);
  const time = one(query.time) === 'tonight' || one(query.time) === 'weekend' ? one(query.time) : undefined;
  const price = one(query.price) === 'free' ? 'free' : undefined;
  const cursor = one(query.cursor);

  const address = new URLSearchParams();
  if (cityOf) address.set('city', cityOf);
  if (q) address.set('q', q);
  if (style) address.set('style', style);
  if (time) address.set('time', time);
  if (price) address.set('price', price);
  // The API's own query for the same list, without its cursor: all nights unless a chip narrows the time.
  const api = new URLSearchParams(address);
  api.set('time', time ?? 'all');
  api.set('upcoming', 'true');
  api.set('limit', '30');

  const [meta, list, ad, flagship, shelves] = await Promise.all([
    apiOr<Meta>('/meta/discovery', { cities: [], countries: [], styles: [] }, { revalidate: 300 }),
    apiOr<{ items: Card[]; nextCursor: string | null; today?: string }>(`/events?${api}${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, { items: [], nextCursor: null }, { lang }),
    apiOr<{ ad: Ad | null }>('/ads?placement=banner', { ad: null }, { lang }),
    apiOr<{ items: Card[] }>('/events?time=all&upcoming=true&flagship=true&limit=8', { items: [] }, { lang }),
    apiOr<{ items: Shelf[] }>('/shelves', { items: [] }, { lang }),
  ]);

  // One highlight slot, on the list of all nights only: the first shelf on, else the festivals.
  const narrowed = Boolean(cityOf || q || style || time || price);
  const shelf = narrowed ? null : shelves.items[0] ?? null;
  const items = narrowed ? [] : shelf ? shelf.items.slice(0, 8) : flagship.items;
  const hero = items.find((e) => e.coverUrl)?.id;
  const countryName = (code: string) => tx(meta.countries.find((c) => c.code === code)?.name, lang) || null;
  const cards = items.map((e) => <EventCard key={e.id} e={e} lang={lang} eager={e.id === hero} fit={DAY} country={countryName(e.country)} />);
  const highlight = items.length ? (
    <section aria-labelledby="hl-h" data-surface={shelf ? 'shelf' : 'flagship'} className="kd-wrap kd-days flex flex-col gap-3 pt-10">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id="hl-h" className="kd-d3">{shelf ? tx(shelf.name, lang) : T.flagship}</h2>
        {shelf?.sponsored ? <span className="kd-m">{T.sponsored}</span> : null}
      </div>
      <div className="kd-cards">{cards}</div>
    </section>
  ) : null;

  // A chip sets its own filter, or clears it when it is the one chosen; the other filters and the city stay.
  const chipHref = (key: 'time' | 'price', value: string, on: boolean) => {
    const p = new URLSearchParams(address);
    if (on) p.delete(key); else p.set(key, value);
    const s = p.toString();
    return inLang(s ? '/?' + s : '/', lang);
  };
  const cityName = cityOf ? tx(meta.cities.find((c) => c.slug === cityOf)?.name, lang) : null;
  const countries = Object.fromEntries(meta.countries.map((c) => [c.code, tx(c.name, lang)]));
  const banner = ad.ad ? <section className="kd-wrap pt-14"><AdBanner ad={ad.ad} lang={lang} /></section> : <AdvertiseRow lang={lang} />;

  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} current="list" />
          <main id="main" className="flex flex-1 flex-col">
            <h1 className="sr-only">{[T.title, cityName].filter(Boolean).join(' · ')}</h1>
            {/* The brand and the site's name for search engines, on the home page only (a city's page is the API's). */}
            {cityOf ? null : <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(siteGraph()) }} />}
            {highlight}
            {banner}
            <section aria-labelledby="by-day-h" className="kd-wrap flex flex-col gap-6 pt-10">
              <div className="kd-hscroll" role="group" aria-label={T.byDay}>
                <ChipLink on={time === 'tonight'} href={chipHref('time', 'tonight', time === 'tonight')}>{T.tonight}</ChipLink>
                <ChipLink on={time === 'weekend'} href={chipHref('time', 'weekend', time === 'weekend')}>{T.weekend}</ChipLink>
                <ChipLink on={price === 'free'} href={chipHref('price', 'free', price === 'free')}>{T.free}</ChipLink>
              </div>
              <h2 id="by-day-h" className="kd-d2">{T.byDay}</h2>
              {list.items.length ? (
                <ListBrowser
                  key={address.toString() + '|' + (cursor ?? '')}
                  items={list.items}
                  nextCursor={list.nextCursor}
                  // The API's day, so the server and the browser mark the same today.
                  today={list.today ?? null}
                  lang={lang}
                  address={address.toString()}
                  api={api.toString()}
                  eager={!highlight}
                  countries={countries}
                />
              ) : (
                <p className="kd-s">{narrowed ? T.noMatch : T.noUpcoming}</p>
              )}
            </section>
          </main>
          <div className="mt-auto pt-12"><WebFooter lang={lang} otherLang={lang === 'vi' ? { href: '/?lang=en', label: 'English' } : { href: '/', label: 'Tiếng Việt' }} /></div>
        </div>
      </KdProvider>
    </InLang>
  );
}

/** The map of every coming night (/map and its languages): the dashboard without the highlight. */
export async function MapPage({ lang }: { lang: Lang }) {
  const T = pick(LIST, lang);
  const [meta, nights, ad] = await Promise.all([
    apiOr<Meta>('/meta/discovery', { cities: [], countries: [], styles: [] }, { revalidate: 300 }),
    apiOr<{ items: HomeEvent[]; today?: string }>('/events/map?time=all&upcoming=true&limit=500', { items: [] }, { lang }),
    apiOr<{ ad: Ad | null }>('/ads?placement=banner', { ad: null }, { lang }),
  ]);

  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} current="map" />
          <Dashboard
            lang={lang}
            heading={T.mapLabel}
            events={nights.items.map(slim)}
            // The API's day, so the server and the browser mark the same today.
            today={nights.today ?? new Date().toISOString().slice(0, 10)}
            styles={meta.styles.map((s) => ({ key: s.key, label: s.label }))}
            places={meta.cities.flatMap((c) => (c.center ? [{ name: tx(c.name, lang), at: c.center }] : []))}
            highlight={null}
            siteUrl={SITE_URL}
          />
          {ad.ad ? <section className="kd-wrap pt-14"><AdBanner ad={ad.ad} lang={lang} /></section> : null}
          <div className="mt-auto pt-12"><WebFooter lang={lang} otherLang={lang === 'vi' ? { href: '/map?lang=en', label: 'English' } : { href: '/map', label: 'Tiếng Việt' }} /></div>
        </div>
      </KdProvider>
    </InLang>
  );
}
