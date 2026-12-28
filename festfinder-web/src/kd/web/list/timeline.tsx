'use client';
/**
 * The home page's timeline (owner, 2026-12-11): every coming night in the order it happens, under
 * the map. A rail runs down the page; each day is a node on it with its date set large (sticky beside
 * its nights from 760px), each night a row with its picture, time, title, place, styles and price,
 * and a button that flies the map to its pin. A night under way says so with a dot and a word. A new
 * month gets its own heading on the rail. It shows the first nights and more on "Xem thêm", and a
 * feed ad after about every eighth night (fetched in the browser, never in the server's HTML).
 *
 * Above it, on the map's bottom edge, the week strip: the next seven days, each with its nights'
 * stamps; a day with nights leads to its place in the timeline.
 */
import { Fragment, useEffect, useMemo, useState } from 'react';
import { MapPinAreaIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { fill, INTL, pick, tx, type Lang } from '../../copy';
import { cx } from '../../cx';
import { timeRange, weekdayShort } from '../../format';
import { familyOf, styleLabel } from '../../genre';
import { square } from '../../img';
import { KdLink, inLang } from '../../link';
import { Button, IconButton } from '../../ui/actions';
import { Art } from '../../ui/parts';
import { priceLine } from '../price';
import { AdBanner, type Ad } from './ad';
import { byDayOf, dayName, type HomeEvent, type Listed } from './calendar';
import { LIST } from './copy';
import { EventStamp, isLive } from './stamp';

/** Nights drawn at first, and added by each "Xem thêm". */
const PAGE = 24;
/** A feed ad after about this many nights, at most one to a day. */
const FEED_EVERY = 8;
const DAY = 86_400_000;
const at = (iso: string) => Date.parse(iso + 'T00:00:00Z');
const isoOf = (t: number) => new Date(t).toISOString().slice(0, 10);
const THUMB = square(96);

/** Where a day's place in the timeline is. */
export const dayAnchor = (day: string) => 'd-' + day;

/** One feed ad, fetched when its slot is drawn. */
function FeedAd({ lang }: { lang: Lang }) {
  const [ad, setAd] = useState<Ad | null>(null);
  useEffect(() => {
    let live = true;
    void (async () => {
      const out: { ad: Ad | null } = await FF.maybe(FF.get('/ads?placement=feed', { lang }), { ad: null });
      if (live) setAd(out.ad);
    })();
    return () => { live = false; };
  }, [lang]);
  return ad ? <li className="relative z-[1] py-4"><AdBanner ad={ad} lang={lang} /></li> : null;
}

/** The rows, day by day. */
function groupOf(rows: Listed[]) {
  const out: { day: string; nights: HomeEvent[] }[] = [];
  for (const r of rows) {
    const last = out[out.length - 1];
    if (last?.day === r.day) last.nights.push(r.e);
    else out.push({ day: r.day, nights: [r.e] });
  }
  return out;
}

export function Timeline({ lang, title, rows, today, now, show, onMore, onFocus }: {
  lang: Lang; title: string; rows: Listed[]; today: string;
  /** The API's clock in ms (0 on the server): which nights are under way. */
  now: number;
  /** How many nights are drawn; `onMore` draws more. */
  show: number; onMore: () => void;
  /** Flies the map to a night's pin. */
  onFocus: (e: HomeEvent) => void;
}) {
  const T = pick(LIST, lang);
  const groups = useMemo(() => groupOf(rows.slice(0, show)), [rows, show]);
  const monthOf = (d: string) => new Intl.DateTimeFormat(INTL[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at(d));
  const shortMonth = (d: string) => new Intl.DateTimeFormat(INTL[lang], { month: 'short', timeZone: 'UTC' }).format(at(d));

  let count = 0, nextAd = FEED_EVERY;
  return (
    <section id="nights" data-from="timeline" aria-labelledby="nights-h" className="kd-wrap flex scroll-mt-20 flex-col gap-6 pt-14">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id="nights-h" className="kd-d2 first-letter:uppercase">{title}</h2>
        <span className="kd-m">{T.timeline}</span>
      </div>
      <ol className="kd-tl-list">
        {groups.map((g, i) => {
          const newMonth = i > 0 && g.day.slice(0, 7) !== groups[i - 1].day.slice(0, 7);
          count += g.nights.length;
          const ad = count >= nextAd;
          if (ad) nextAd = count + FEED_EVERY;
          const near = g.day === today || g.day === isoOf(at(today) + DAY);
          return (
            <Fragment key={g.day}>
              {newMonth ? <li className="kd-tl-month"><h3 className="kd-h first-letter:uppercase">{monthOf(g.day)}</h3></li> : null}
              <li id={dayAnchor(g.day)} className={cx('kd-tl-day scroll-mt-20', g.day === today && 'kd-tl-today')}>
                <div className="kd-tl-date">
                  <span className={cx('kd-m', near && 'text-info')}>{near ? dayName(g.day, today, lang) : weekdayShort(g.day, lang)}</span>
                  <span className="kd-tl-num kd-num">{+g.day.slice(8)}</span>
                  <span className="kd-s first-letter:uppercase">{shortMonth(g.day)}</span>
                </div>
                <ul className="flex min-w-0 flex-col">
                  {g.nights.map((e) => <Night key={e.id} e={e} day={g.day} lang={lang} now={now} onFocus={onFocus} />)}
                </ul>
              </li>
              {ad ? <FeedAd lang={lang} /> : null}
            </Fragment>
          );
        })}
      </ol>
      {rows.length > show ? (
        <div className="flex justify-center">
          <Button tone="default" onClick={onMore}>{T.seeMore} · {fill(T.nNights, { n: rows.length - show })}</Button>
        </div>
      ) : null}
    </section>
  );
}

/** One night on the rail: the whole row is its page's link; the pin button flies the map to it. */
function Night({ e, day, lang, now, onFocus }: { e: HomeEvent; day: string; lang: Lang; now: number; onFocus: (e: HomeEvent) => void }) {
  const T = pick(LIST, lang);
  const live = isLive(e, now);
  const styles = (e.styles ?? []).slice(0, 3);
  const when = e.startsOn === day ? timeRange(e) : T.continues;
  const price = priceLine({ ...e, entryMode: e.isFree ? 'free' : 'paid' }, lang);
  return (
    <li className={cx('kd-tl-night', live && 'kd-tl-live')}>
      <Art family={familyOf(e.genre)} cover={e.coverUrl} title={e.title} fit={THUMB} className="kd-tl-thumb" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {when ? <span className="kd-mb kd-num text-info">{when}</span> : null}
          {/* A phone's row has no room for a price column: it follows the time. */}
          <span className={cx('kd-mb kd-num tab:hidden', e.isFree ? 'text-info' : 'text-fg-2')}>{price}</span>
          {live ? <span className="kd-st kd-live">{T.liveNow}</span> : null}
          {e.soldOut ? <span className="kd-st kd-bad">{T.stSold}</span> : null}
        </span>
        <KdLink href={inLang('/e/' + e.slug, lang)} className="kd-tl-link kd-hit kd-h line-clamp-2 text-fg-1">{e.title}</KdLink>
        <span className="kd-s kd-ell">{[e.venue, tx(e.cityLabel, lang)].filter(Boolean).join(' · ')}</span>
        {styles.length ? <span className="kd-s kd-ell text-info">{styles.map((s) => styleLabel(s, lang)).join(' · ')}</span> : null}
      </div>
      <div className="relative z-[1] flex shrink-0 flex-col items-end gap-1">
        <span className={cx('kd-mb kd-num max-tab:hidden', e.isFree && 'text-info')}>{price}</span>
        <IconButton label={fill(T.onMap, { t: e.title })} size="sm" onClick={() => onFocus(e)}>
          <MapPinAreaIcon size={18} aria-hidden="true" />
        </IconButton>
      </div>
    </li>
  );
}

/** The next seven days on the map's bottom edge (owner, 2026-12-16): each its weekday, its date and, when it has nights, their stamps and a way to its place in the timeline. */
export function WeekStrip({ lang, events, today, now, onPick }: {
  lang: Lang; events: HomeEvent[]; today: string; now: number; onPick: (day: string) => void;
}) {
  const T = pick(LIST, lang);
  const byDay = useMemo(() => byDayOf(events), [events]);
  const days = Array.from({ length: 7 }, (_, i) => isoOf(at(today) + i * DAY));
  const lists = days.map((d) => (byDay.get(d) ?? []).filter((e) => d > today || !now || !e.endsAt || Date.parse(e.endsAt) > now));
  return (
    <nav aria-label={T.nextWeek} className="kd-week kd-glass">
      <ol>
        {days.map((d, i) => {
          const list = lists[i];
          const body = (
            <>
              <span className="flex flex-col items-center gap-0.5">
                {/* "Aujourd'hui" is wider than a day on a phone: today is then its weekday in colour, and the word is read. */}
                <span className={cx('kd-m', d === today && 'text-info')}>{d !== today ? weekdayShort(d, lang) : T.today.length <= 7 ? T.today : <><span className="sr-only">{T.today}, </span>{weekdayShort(d, lang)}</>}</span>
                <span className={cx('kd-week-num kd-num', d === today && 'text-info')}>{+d.slice(8)}</span>
              </span>
              {list.length ? (
                <>
                  <span className="kd-week-stamps" aria-hidden="true">
                    {list.slice(0, 3).map((e) => <span key={e.id} className="kd-week-stamp"><EventStamp e={e} live={isLive(e, now)} /></span>)}
                  </span>
                  {/* How many is read, not shown: the stamps show it. */}
                  <span className="sr-only"> {fill(T.nNights, { n: list.length })}</span>
                </>
              ) : null}
            </>
          );
          return (
            <li key={d} className="min-w-0">
              {list.length ? (
                <a href={'#' + dayAnchor(d)} className="kd-week-day" onClick={(ev) => { ev.preventDefault(); onPick(d); }}>{body}</a>
              ) : (
                <span className="kd-week-day kd-week-none">{body}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
