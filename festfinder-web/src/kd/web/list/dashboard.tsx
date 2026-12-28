'use client';
/**
 * The home page's body (owner, 2026-12-11: the map is the home page): the map of every night with the
 * filters over it in plain words, as tall as the first screen, the week strip on its bottom edge, the
 * highlight, the banner, the timeline of every coming night, then the month's calendar. Nothing filters it but an address that arrives with `?q=`
 * (the search), `?style=` (a style's link) or `?branch=` (a branch of the EDM tree, /edm): then the
 * API's answer for it fills the map, the timeline and the calendar, the highlight steps aside and one
 * chip over the map names it; its × goes back to every night. Beside it, the filters "Tối nay · n",
 * "Cuối tuần · n" and "Miễn phí · n" choose what the timeline shows (every coming night by default; a
 * chosen chip again goes back to them). A search also names up to three artists, a row of links under
 * those chips. A night's pin button in the timeline flies the map to it.
 */
import { startTransition, useCallback, useEffect, useMemo, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { XIcon } from '@phosphor-icons/react/ssr';
import dynamic from 'next/dynamic';
import { FF } from '@/runtime/ff';
import { fill, pick, tx, type Lang, type Pair } from '../../copy';
import { Button, Chip, LinkButton } from '../../ui/actions';
import { KdLink, inLang } from '../../link';
import { useKd } from '../../runtime';
import { Calendar, comingNights, dayName, freeNights, nextNights, weekendNights, type HomeEvent, type Listed } from './calendar';
import { LIST } from './copy';
import { MapBoard, type Place } from './map-board';
import { dayAnchor, Timeline, WeekStrip } from './timeline';

const HomeMap = dynamic(() => import('./home-map').then((m) => m.HomeMap), { ssr: false });

const never = () => () => {};
/** The API's clock to the minute (FF.now), so a night under way starts and stops bouncing on time. */
const everyMinute = (tick: () => void) => { const t = setInterval(tick, 60_000); return () => clearInterval(t); };
const minute = () => Math.floor(FF.now().getTime() / 60_000) * 60_000;
/** A smooth scroll, unless the person asked for less motion. */
const smooth = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
/** The filter chosen over the map; none chosen is every coming night. */
type Choice = 'tonight' | 'weekend' | 'free';
/** A way to narrow the timeline, in words over the map: no frame (owner, 2026-12-16), its count a number whose word is read. */
function MapFilter({ label, n, on, lang, onClick }: { label: string; n: number; on: boolean; lang: Lang; onClick: () => void }) {
  const word = fill(pick(LIST, lang).nNights, { n }).replace(String(n), '').trim();
  return <button type="button" aria-pressed={on} className="kd-map-filter" onClick={onClick}>{label} · {n}<span className="sr-only"> {word}</span></button>;
}
/**
 * A night's page opened from the home page, by where (`card_open`: the first step of the list → event →
 * ticket funnel): the highlight (`data-surface`), the map, the timeline, or a stamp's card in the
 * calendar (`data-from`). A stamp itself opens that card, not the page, so it does not count.
 */
const openNight = (ev: MouseEvent) => {
  const a = (ev.target as Element).closest('a[href]');
  const slug = a?.getAttribute('href')?.match(/^\/e\/([^/?#]+)/)?.[1];
  const from = slug && a?.closest<HTMLElement>('[data-surface], [data-from]')?.dataset;
  if (from) FF.track('card_open', { slug: decodeURIComponent(slug), surface: from.surface ?? from.from });
};
/** Nights the timeline draws at first, and adds on each "Xem thêm". */
const PAGE = 24;

export function Dashboard({ lang, heading, events, today, city, styles, branches = [], places, highlight, banner, siteUrl }: {
  lang: Lang; heading: string; events: HomeEvent[]; today: string; city?: string; places: Place[];
  styles: { key: string; label: Pair }[]; branches?: { key: string; label: Pair }[]; highlight: ReactNode; banner?: ReactNode; siteUrl: string;
}) {
  const T = pick(LIST, lang);
  // The cached page is every visitor's; the address is read in the browser only.
  const search = useSyncExternalStore(never, () => location.search, () => '');
  // 0 on the server and until the API's clock is known (a device's own clock may be wrong): the
  // cached page shows no night under way and every one of today's; then the browser knows the minute.
  const { clockReady } = useKd();
  // The snapshot reads 0 until the clock is ready, so the first check after hydration matches the server's and does not re-render the page.
  const now = useSyncExternalStore(everyMinute, () => (clockReady ? minute() : 0), () => 0);
  const [cleared, setCleared] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [show, setShow] = useState(PAGE);
  // The night the timeline asked the map to show.
  const [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const [found, setFound] = useState<HomeEvent[] | 'error' | null>(null);
  const [tries, setTries] = useState(0);
  const [artists, setArtists] = useState<{ q: string; items: { slug: string; name: string }[] } | null>(null);
  const p = new URLSearchParams(cleared ? '' : search);
  const q = p.get('q')?.trim() ?? '', style = p.get('style') ?? '', branch = p.get('branch') ?? '';
  const asked = !!(q || style || branch);
  // The mark the root layout's script set from the address follows it (a cleared search, a page reached by a link).
  useEffect(() => { document.documentElement.toggleAttribute('data-narrowed', asked); }, [asked]);

  useEffect(() => {
    if (!asked) return;
    const query = new URLSearchParams({ time: 'all', upcoming: 'true', limit: '500' });
    if (city) query.set('city', city);
    if (q) query.set('q', q);
    if (style) query.set('style', style);
    if (branch) query.set('branch', branch);
    let live = true;
    FF.get('/events/map?' + query, { lang }).then((r: { items: HomeEvent[] }) => { if (live) setFound(r.items); }, () => { if (live) setFound('error'); });
    return () => { live = false; };
  }, [asked, q, style, branch, city, lang, tries]);

  // A search's artists: the profiles an artist runs or the team verified, three at most (followers never rank them).
  useEffect(() => {
    if (!q) return;
    let on = true;
    FF.get('/artists/suggest?' + new URLSearchParams({ q })).then((r: { items: { slug: string; name: string; claimed: boolean }[] }) => {
      if (on) setArtists({ q, items: r.items.filter((a) => a.claimed).slice(0, 3) });
    }, () => {});
    return () => { on = false; };
  }, [q]);

  const clear = () => {
    const keep = new URLSearchParams(location.search);
    keep.delete('q');
    keep.delete('style');
    keep.delete('branch');
    history.replaceState(history.state, '', location.pathname + (keep.size ? '?' + keep : ''));
    setCleared(true);
    setFound(null);
  };

  // MapLibre as soon as the page has loaded and has a moment to spare (owner, 2026-12-22: the map is the
  // home page, so it comes first; it waited five seconds before), or at a touch, a pointer, a key or the
  // wheel on the map. Its files arrive in the background; only starting it takes the main thread.
  const [live, setLive] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const wake = () => setLive(true);
  // A transition: the page draws again in small steps, and a finger never waits on it.
  const ready = useCallback(() => startTransition(() => setDrawn(true)), []);
  useEffect(() => {
    if (live) return;
    let idle = 0, t = 0;
    const start = () => startTransition(() => setLive(true));
    // Safari has no idle callback.
    const later = () => { if ('requestIdleCallback' in window) idle = requestIdleCallback(start, { timeout: 1000 }); else t = setTimeout(start, 200) as unknown as number; };
    if (document.readyState === 'complete') later();
    else addEventListener('load', later, { once: true });
    return () => { removeEventListener('load', later); clearTimeout(t); if (idle) cancelIdleCallback(idle); };
  }, [live]);

  const shown = asked && Array.isArray(found) ? found : events;
  // Recomputed only when the nights or the minute change, not on every render (the clock and the map's wake re-render).
  const { next, coming, weekend, free } = useMemo(() => ({
    next: nextNights(shown, today, now),
    coming: comingNights(shown, today, now),
    weekend: weekendNights(shown, today, now),
    free: freeNights(shown, today, now),
  }), [shown, today, now]);
  const arts = artists?.q === q ? artists.items : [];
  // Nothing to show, or the search's answer did not come: a title and the one thing to do.
  const note = found === 'error' ? { title: T.loadFailed, action: <Button size="sm" onClick={() => { setFound(null); setTries((n) => n + 1); }}>{T.retry}</Button> }
    : asked && Array.isArray(found) && !found.length ? { title: T.noMatch, action: <Button size="sm" onClick={clear}>{T.clear}</Button> }
    : !asked && !events.length ? { title: T.noUpcoming, action: <LinkButton size="sm" href={inLang('/studio/new', lang)}>{T.postEvent}</LinkButton> }
    : null;
  const quick = !note && !!(next || weekend.length || free.length);
  // The timeline: the chip chosen over the map (its chip is shown only without a note and with nights), else every coming night.
  const lists: Record<Choice, { title: string; rows: Listed[] }> = {
    tonight: { title: next ? dayName(next.day, today, lang) : '', rows: next ? next.list.map((e) => ({ day: next.day, e })) : [] },
    weekend: { title: T.weekend, rows: weekend },
    free: { title: T.free, rows: free },
  };
  const { title: nightsTitle, rows: nightsRows } = choice && !note && lists[choice].rows.length ? lists[choice] : { title: T.comingUp, rows: coming };
  /** A chip picks the timeline's nights, or goes back to every coming night when chosen again; the timeline is brought into view with the choice applied. */
  const choose = (c: Choice) => {
    flushSync(() => { setChoice(choice === c ? null : c); setShow(PAGE); });
    document.getElementById('nights')?.scrollIntoView({ block: 'start' });
  };
  /** The week strip's day: every coming night, drawn as far as that day, and the day brought into view. */
  const goDay = (day: string) => {
    const last = coming.findLastIndex((r) => r.day === day);
    flushSync(() => { setChoice(null); setShow((n) => Math.max(n, last + 1)); });
    document.getElementById(dayAnchor(day))?.scrollIntoView({ block: 'start', behavior: smooth() });
  };
  /** A night's pin button: the map wakes, comes into view and flies to it. */
  const toMap = useCallback((e: HomeEvent) => {
    // MapLibre starting up cuts a smooth scroll short: a map not drawn yet is reached at once.
    const map = document.getElementById('map');
    map?.scrollIntoView({ block: 'start', behavior: map.querySelector('canvas') ? smooth() : 'auto' });
    setLive(true);
    setFocus((f) => ({ id: e.id, n: (f?.n ?? 0) + 1 }));
  }, []);
  // Kept between renders: the map waking and taking over must not draw the timeline and the calendar again.
  const timeline = useMemo(() => (nightsRows.length ? <Timeline lang={lang} title={nightsTitle} rows={nightsRows} today={today} now={now} show={show} onMore={() => setShow((n) => n + PAGE)} onFocus={toMap} /> : null), [lang, nightsTitle, nightsRows, today, now, show, toMap]);
  const calendar = useMemo(() => <Calendar lang={lang} events={shown} today={today} now={now} city={city} siteUrl={siteUrl} />, [lang, shown, today, now, city, siteUrl]);
  return (
    <main id="main" className="flex flex-1 flex-col pb-16 tab:pb-24" onClickCapture={openNight}>
      <div className="relative">
        <section
          id="map"
          data-from="map"
          aria-label={T.mapLabel}
          className="kd-home-map relative scroll-mt-14 overflow-hidden bg-map desk:scroll-mt-16"
          onPointerEnter={wake} onPointerDown={wake} onTouchStart={wake} onWheel={wake} onFocus={wake}
        >
          {live ? <HomeMap lang={lang} events={shown} now={now} places={places} onReady={ready} focus={focus} /> : null}
          {drawn ? null : <MapBoard lang={lang} events={shown} now={now} places={places} />}
          {note ? (
            <div className="pointer-events-none absolute inset-0 z-[2] grid place-items-center p-4">
              <div className="kd-glass pointer-events-auto flex flex-col items-center gap-3 rounded-card p-5">
                <p className="kd-hs">{note.title}</p>
                {note.action}
              </div>
            </div>
          ) : null}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] flex flex-col items-start px-(--kd-gutter) pt-2">
            {/* The home page's title is read, not shown (owner, 2026-12-16: the room is the map's); a city's page names its city. */}
            <h1 className={city ? 'kd-map-title pt-2' : 'sr-only'}>{heading}</h1>
              {asked || quick ? (
                <div className="pointer-events-auto flex flex-wrap items-center gap-x-5">
                  {asked ? (
                    <Chip on className="kd-glass" onClick={clear}>
                      <span className="kd-ell">{q ? `“${q}”` : branch ? tx(branches.find((b) => b.key === branch)?.label, lang) ?? branch : tx(styles.find((s) => s.key === style)?.label, lang) ?? style}</span>
                      <XIcon size={14} aria-hidden="true" />
                      <span className="sr-only">{T.clear}</span>
                    </Chip>
                  ) : null}
                  {/* What's on tonight, in one tap from the first screen (persona review, 2026-11-07): each chip picks the list under the calendar. */}
                  {next && !note ? <MapFilter lang={lang} label={dayName(next.day, today, lang)} n={next.list.length} on={choice === 'tonight'} onClick={() => choose('tonight')} /> : null}
                  {weekend.length && !note ? <MapFilter lang={lang} label={T.weekend} n={weekend.length} on={choice === 'weekend'} onClick={() => choose('weekend')} /> : null}
                  {free.length && !note ? <MapFilter lang={lang} label={T.free} n={free.length} on={choice === 'free'} onClick={() => choose('free')} /> : null}
                </div>
              ) : null}
              {arts.length ? (
                <nav aria-label={T.artists} className="kd-glass pointer-events-auto flex max-w-full flex-wrap items-center gap-2 rounded-card p-2">
                  <span className="kd-s px-1 text-fg-2">{T.artists}</span>
                  {arts.map((a) => <KdLink key={a.slug} href={inLang('/a/' + a.slug, lang)} className="kd-chip kd-ell max-w-full">{a.name}</KdLink>)}
                </nav>
              ) : null}
          </div>
        </section>
        {note ? null : <WeekStrip lang={lang} events={shown} today={today} now={now} onPick={goDay} />}
      </div>
      {asked ? null : highlight}
      {banner}
      {timeline}
      {calendar}
    </main>
  );
}
