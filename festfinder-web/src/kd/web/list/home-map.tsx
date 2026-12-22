'use client';
/**
 * The home page's map (owner, 2026-11-06): every night it is given, framed on where they are (two
 * nights in Japan and Australia show half the world, nights in Vietnam alone show Vietnam). One finger
 * and the wheel scroll the page past it. A pin opens the night's card over the map. It takes over from
 * the board (./map-board.tsx) once drawn (`onReady`).
 */
import { startTransition, useEffect, useRef, useState } from 'react';
import { XIcon } from '@phosphor-icons/react/ssr';
import { fill, pick, type Lang } from '../../copy';
import { cx } from '../../cx';
import { timeRange, whenShort } from '../../format';
import { familyOf, g } from '../../genre';
import { KdLink, inLang } from '../../link';
import { createKdMap, type KdMap, type Pin } from '../../map/kd-map';
import { Button, IconButton, LinkButton } from '../../ui/actions';
import { Art } from '../../ui/parts';
import { square } from '../../img';
import { priceLine } from '../price';
import type { HomeEvent } from './calendar';
import { LIST } from './copy';
import { boxOf, PAD, zoomOver, pinText, type Place } from './map-board';
import { isLive, stampOf } from './stamp';

/** The card over the map, above the week strip: a night's, or a place's nights. On a phone it lies over the bell and the install pill. */
const CARD = 'kd-map-card kd-glass absolute left-4 w-[min(380px,calc(100%-32px))] rounded-org p-3';

export function HomeMap({ lang, events, now, places, onReady, focus }: {
  lang: Lang; events: HomeEvent[]; now: number; places: Place[]; onReady: () => void;
  /** A night the timeline asked to see (`n` counts the asks, so the same night twice flies again): the map flies to its pin and opens its card. */
  focus?: { id: string; n: number } | null;
}) {
  const T = pick(LIST, lang);
  const el = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<KdMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  // A club's coming nights share one pin's place: their list.
  const [many, setMany] = useState<string[] | null>(null);
  const first = useRef({ events, places });

  useEffect(() => {
    const T = pick(LIST, lang);
    let dead = false, made: KdMap | null = null;
    createKdMap(el.current!, {
      bounds: boxOf(first.current.events),
      fitMaxZoom: zoomOver(boxOf(first.current.events), first.current.places),
      fitPadding: PAD,
      cooperative: { windows: T.gestureWin, mac: T.gestureMac, mobile: T.gestureTouch },
      zoomLabels: { in: T.zoomIn, out: T.zoomOut },
      // The name starts with what the pin shows (its price), then says whose it is.
      pinLabel: (p) => `${p.label}, ${p.title ?? ''}`,
      places: first.current.places,
      onSelect: (id) => { setSel(id); setMany(null); },
      onSelectMany: (ids) => { setSel(null); setMany(ids); },
    }).then(async (m) => {
      made = m;
      if (dead) return m.destroy();
      await m.ready;
      if (!dead) startTransition(() => setMap(m));
    }, () => setFailed(true));
    return () => { dead = true; made?.destroy(); };
  }, [lang, tries]);

  // The pins, and the frame whenever the nights change (a search from the address).
  useEffect(() => {
    if (!map) return;
    map.setEvents(events.map((x): Pin => ({
      id: x.id, lat: x.lat, lng: x.lng, family: familyOf(x.genre), title: x.title, approx: x.approx, label: pinText(x, lang),
      live: isLive(x, now) ? stampOf(x) : undefined,
    })));
    if (events !== first.current.events) map.fit(boxOf(events), true, zoomOver(boxOf(events), first.current.places));
    onReady();
  }, [map, events, lang, now, onReady]);

  useEffect(() => { map?.select(sel); }, [map, sel]);

  // The timeline's "Xem trên bản đồ": fly to the pin, then its card.
  useEffect(() => {
    if (!map || !focus) return;
    const e = events.find((x) => x.id === focus.id);
    if (!e) return;
    map.flyTo({ lat: e.lat, lng: e.lng }, zoomOver(boxOf([e]), first.current.places, 14));
    setMany(null);
    setSel(e.id);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new ask flies; the nights changing does not
  }, [map, focus]);

  const chosen = events.find((e) => e.id === sel) ?? null;
  const list = many ? events.filter((e) => many.includes(e.id)) : [];
  return (
    <>
      {/* MapLibre makes its container `position: relative`: the box that fills the section is around it. */}
      <div className="absolute inset-0"><div ref={el} className="size-full" /></div>
      {failed ? (
        <div className="absolute inset-0 z-[2] grid place-items-center p-4">
          <div className="kd-glass flex flex-col items-center gap-3 rounded-card p-5">
            <p className="kd-hs">{T.mapFailed}</p>
            <Button size="sm" onClick={() => { setFailed(false); setTries((n) => n + 1); }}>{T.retry}</Button>
          </div>
        </div>
      ) : null}
      {chosen ? (
        <div className={cx(CARD, 'grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3', g(familyOf(chosen.genre)))}>
          <Art family={familyOf(chosen.genre)} cover={chosen.coverUrl} title={chosen.title} fit={square(76)} className="h-19 w-19 rounded-seg" />
          <div className="flex min-w-0 flex-col gap-1">
            <span className="flex items-start gap-2">
              <span className="kd-hs kd-ell flex-1">{chosen.title}</span>
              <IconButton label={T.close} size="sm" className="-mr-1 -mt-1" onClick={() => setSel(null)}><XIcon size={16} aria-hidden="true" /></IconButton>
            </span>
            <span className="kd-s kd-ell text-fg-2">{[whenShort(chosen, lang), timeRange(chosen), chosen.venue].filter(Boolean).join(' · ')}</span>
            <span className="mt-0.5 flex items-center justify-between gap-2">
              <span className={cx('kd-mb kd-num', chosen.isFree && 'text-info')}>{priceLine({ ...chosen, entryMode: chosen.isFree ? 'free' : 'paid' }, lang)}</span>
              <LinkButton size="sm" href={inLang('/e/' + chosen.slug, lang)}>{T.details}</LinkButton>
            </span>
          </div>
        </div>
      ) : null}
      {list.length ? (
        <div role="dialog" aria-label={[list[0].venue, fill(T.nNights, { n: list.length })].filter(Boolean).join(' · ')} className={cx(CARD, 'flex max-h-[60%] flex-col gap-1')}>
          <span className="flex items-start gap-2">
            <span className="kd-hs kd-ell flex-1">{list[0].venue ?? fill(T.nNights, { n: list.length })}</span>
            <IconButton label={T.close} size="sm" className="-mr-1 -mt-1" onClick={() => setMany(null)}><XIcon size={16} aria-hidden="true" /></IconButton>
          </span>
          <ul className="flex min-h-0 flex-col overflow-y-auto">
            {list.map((e) => (
              <li key={e.id}>
                <KdLink href={inLang('/e/' + e.slug, lang)} className="flex min-h-11 min-w-0 items-center gap-3 rounded-sm px-1 hover:bg-surface-2">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="kd-ell text-fg-1">{e.title}</span>
                    <span className="kd-s kd-ell">{[whenShort(e, lang), timeRange(e)].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className={cx('kd-mb kd-num shrink-0', e.isFree && 'text-info')}>{pinText(e, lang)}</span>
                </KdLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
