'use client';
/**
 * The map where a venue's pin is set (Studio and the Console), anywhere in the world: a draggable pin, and a
 * click moves it. A pin moved by hand asks /geo/reverse for its address, area and city (never the venue's
 * name); a pin from a search flies to it. With no pin the map shows the chosen city's centre.
 * It loads only once it is near the screen, like the other maps (MapLibre and its style).
 */
import { type RefObject, useEffect, useRef, useState } from 'react';
import { FF } from '@/runtime/ff';
import { type Lang } from '../copy';
import { type GeoCity, type GeoPlace, geo } from '../ui/place-search';

const STYLE = '/map/style.json';
const DOT = 'block size-5 cursor-grab rounded-full border-2 border-surface-0 bg-info shadow-md active:cursor-grabbing';

type LngLat = { lng: number; lat: number };
/** The parts of MapLibre this box uses; the library itself comes through FF.loadMap(). */
interface MapLike {
  on(ev: 'click', fn: (e: { lngLat: LngLat }) => void): unknown;
  flyTo(opts: { center: [number, number]; zoom: number }): unknown;
  remove(): void;
}
interface MarkerLike {
  setLngLat(ll: [number, number]): MarkerLike;
  addTo(map: MapLike): MarkerLike;
  getLngLat(): LngLat;
  getElement(): HTMLElement;
  on(ev: 'dragend', fn: () => void): MarkerLike;
}
interface MapLib {
  Map: new (opts: Record<string, unknown>) => MapLike;
  Marker: new (opts: { element: HTMLElement; draggable: boolean }) => MarkerLike;
}

/** What a move on the map sets: the point, and (after /geo/reverse) the place it is in; `place` is null until the answer comes. */
export interface PinPick { lat: number; lng: number; place: GeoPlace | null }

/** The same entry kd-map.ts keeps, so the style is read once per page. */
function kdStyle(): Promise<object | string> {
  return FF.once('kd:map-style', () => fetch(STYLE).then((r) => (r.ok ? r.json() : STYLE), () => STYLE));
}

/** Where the pin shows: the stored pin, else the chosen city's centre (not stored until the organiser moves it). */
function spot(pin: { lat: number; lng: number } | null, city: GeoCity | undefined): [number, number] | null {
  if (pin) return [pin.lng, pin.lat];
  return city?.center ?? null;
}

const key = (lat: number, lng: number) => `${lat.toFixed(6)},${lng.toFixed(6)}`;

function useNear(ref: RefObject<HTMLDivElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return near;
}

export function PinMap({ lang, city, pin, onPick }: {
  lang: Lang;
  /** The chosen city: a pin with no stored point starts at its centre. */
  city: GeoCity | undefined;
  pin: { lat: number; lng: number } | null;
  onPick: (p: PinPick) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  const map = useRef<MapLike | null>(null);
  const marker = useRef<MarkerLike | null>(null);
  /** The last point this map set itself: a pin that comes back as it is does not fly. */
  const own = useRef('');
  const reverse = useRef(0);
  // The latest props, for the map's listeners (which are made once).
  const now = useRef({ city, pin, onPick, lang });
  useEffect(() => { now.current = { city, pin, onPick, lang }; });

  useEffect(() => {
    if (!near || !ref.current) return;
    let dead = false;
    let made: MapLike | null = null;
    Promise.all([FF.loadMap().then((F: { load(asset: (url: string) => string): Promise<MapLib> }) => F.load(FF.asset)), kdStyle()]).then(([m, style]: [MapLib, object | string]) => {
      if (dead || !ref.current) return;
      const { pin: p, city: c } = now.current;
      const view = p
        ? { center: [p.lng, p.lat] as [number, number], zoom: 15 }
        : c?.bbox ? { bounds: c.bbox, fitBoundsOptions: { padding: 24, maxZoom: 14 } } : { center: c?.center ?? [0, 0] as [number, number], zoom: c?.center ? 12 : 1 };
      const mp = new m.Map({
        container: ref.current,
        style,
        ...view,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
        renderWorldCopies: false,
        maxZoom: 17,
        minZoom: 0,
      });
      made = mp;
      const node = document.createElement('span');
      node.className = DOT;
      const mk = new m.Marker({ element: node, draggable: true }).setLngLat([0, 0]).addTo(mp);
      map.current = mp;
      marker.current = mk;
      const start = spot(now.current.pin, now.current.city);
      if (start) mk.setLngLat(start); else node.style.display = 'none';

      // A point set by hand: the marker and the pin move at once, then /geo/reverse names its place (never the venue's name).
      const place = (lng: number, lat: number) => {
        own.current = key(lat, lng);
        mk.setLngLat([lng, lat]);
        node.style.display = '';
        now.current.onPick({ lat, lng, place: null });
        const seq = ++reverse.current;
        geo.reverse(lat, lng, now.current.lang).then((found) => {
          if (!dead && seq === reverse.current) now.current.onPick({ lat, lng, place: found });
        }, () => { /* no geo service: the pin stays, the address stays as it was */ });
      };
      mk.on('dragend', () => { const ll = mk.getLngLat(); place(ll.lng, ll.lat); });
      mp.on('click', (e) => place(e.lngLat.lng, e.lngLat.lat));
    }).catch(() => { /* the box stays empty; the address field still works */ });
    return () => {
      dead = true;
      made?.remove();
      map.current = null;
      marker.current = null;
    };
  }, [near]);

  // Follows the stored pin or the city's centre, whichever the form now has.
  const at = spot(pin, city);
  const where = at ? at.join(',') : '';
  useEffect(() => {
    const mk = marker.current;
    const mp = map.current;
    if (!mk) return;
    const s = spot(now.current.pin, now.current.city);
    mk.getElement().style.display = s ? '' : 'none';
    if (!s) return;
    mk.setLngLat(s);
    // A pin the map did not set (a search's pick, a city's centre) is flown to.
    if (mp && key(s[1], s[0]) !== own.current) mp.flyTo({ center: s, zoom: now.current.pin ? 16 : 12 });
  }, [where]);

  return <div ref={ref} className="h-56 w-full overflow-hidden rounded-md border border-line-2 bg-surface-1" />;
}
