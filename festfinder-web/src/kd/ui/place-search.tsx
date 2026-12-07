'use client';
/**
 * Where an event is, worldwide (Studio and the Console): a city picker over the listed cities and the
 * cities the geo service finds, and an address search that returns the exact point. Both read `/geo/*`
 * in the page's language. Without a Google key the service answers 503 `geo_unavailable`: the search
 * lists hide and the fields stay manual. FF.api takes no abort signal, so a reply for an older query
 * is dropped instead of cancelled.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { ApiError, FF } from '@/runtime/ff';
import { type Lang, type Pair, tx } from '../copy';
import { Input } from './forms';

/** A city as /meta/discovery and /geo/place name it: its centre is [lng, lat], its bbox [west, south, east, north]. */
export interface GeoCity { slug: string; name: Pair; country?: string; currency: string; timezone?: string; center?: [number, number]; bbox?: [number, number, number, number] }
/** A place from /geo/place or /geo/reverse. */
export interface GeoPlace { placeId: string | null; name: string | null; address: string; lat: number; lng: number; area: string | null; city: GeoCity | null }
export interface Suggestion { placeId: string; main: string; secondary: string }

/** Set once the geo service says it has no key: every search on the page hides. */
let geoDown = false;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export function useGeoDown(): boolean { return useSyncExternalStore(subscribe, () => geoDown, () => false); }

/** Passes a geo call through; a 503 with no key switches the searches off for the page. */
function call<T>(p: Promise<T>): Promise<T> {
  return p.catch((e: unknown) => {
    if (e instanceof ApiError && e.code === 'geo_unavailable' && !geoDown) { geoDown = true; listeners.forEach((f) => f()); }
    throw e;
  });
}

/** The geo routes through the page's API helpers, in the page's language. */
export const geo = {
  suggest(q: string, kind: 'address' | 'city', session: string, lang: Lang, near?: [number, number]): Promise<Suggestion[]> {
    const p = new URLSearchParams({ q, kind, session });
    if (near) { p.set('lng', String(near[0])); p.set('lat', String(near[1])); }
    return call<{ suggestions: Suggestion[] }>(FF.get(`/geo/autocomplete?${p}`, { lang })).then((r) => r.suggestions);
  },
  place(placeId: string, session: string, lang: Lang): Promise<GeoPlace> {
    return call<{ place: GeoPlace }>(FF.get(`/geo/place/${encodeURIComponent(placeId)}?session=${encodeURIComponent(session)}`, { lang })).then((r) => r.place);
  },
  reverse(lat: number, lng: number, lang: Lang): Promise<GeoPlace> {
    return call<{ place: GeoPlace }>(FF.get(`/geo/reverse?lat=${lat}&lng=${lng}`, { lang })).then((r) => r.place);
  },
};

/** The list with a city a place named added, unless it is there already. */
export function withCity<T extends { slug: string }>(list: T[], c: T): T[] {
  return list.some((x) => x.slug === c.slug) ? list : [...list, c];
}

/** A place's name fills the venue only where the venue has none, or the last pick filled it (a name typed over is kept). */
export function takesName(p: GeoPlace, venueName: string, picked: string | null): boolean {
  return !!p.name && (!venueName.trim() || venueName === picked);
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
const newToken = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
const SEARCH = <MagnifyingGlassIcon size={18} className="text-fg-3" aria-hidden="true" />;
const ITEM = 'kd-mi w-full text-left';
const MENU = 'kd-menu absolute inset-x-0 top-full z-30 mt-1.5 flex max-h-72 flex-col overflow-y-auto p-1.5';

/** The city picker: the listed cities first, then the cities the geo service finds for the words typed (two letters at least). */
export function CityPicker({ lang, id, placeholder, cities, value, onPick }: {
  lang: Lang; id: string; placeholder: string;
  cities: GeoCity[]; value: string;
  /** A listed city or one the geo service found (it may not be listed yet: the caller adds it). */
  onPick: (c: GeoCity) => void;
}) {
  const down = useGeoDown();
  const [q, setQ] = useState<string | null>(null);
  const [focus, setFocus] = useState(false);
  const [res, setRes] = useState<{ term: string; items: Suggestion[] }>({ term: '', items: [] });
  const token = useRef(newToken());
  const chosen = cities.find((c) => c.slug === value);
  const query = (q ?? '').trim();
  const term = fold(query);
  const local = cities.filter((c) => !term || [c.name.vi, c.name.en].some((n) => fold(n).includes(term)));
  const remote = query.length >= 2 && res.term === query && !down
    ? res.items.filter((s) => !local.some((c) => fold(c.name.vi) === fold(s.main) || fold(c.name.en) === fold(s.main)))
    : [];
  const open = focus && (local.length > 0 || remote.length > 0);

  useEffect(() => {
    if (query.length < 2 || down) return;
    const t = setTimeout(() => {
      geo.suggest(query, 'city', token.current, lang).then((items) => setRes({ term: query, items }), () => {});
    }, 250);
    return () => clearTimeout(t);
  }, [query, down, lang]);

  const choose = (c: GeoCity) => { onPick(c); setQ(null); setFocus(false); };
  const chooseRemote = (s: Suggestion) => {
    const session = token.current;
    token.current = newToken();
    setFocus(false);
    geo.place(s.placeId, session, lang).then((p) => { if (p.city) choose(p.city); }, () => {});
  };

  return (
    <div className="relative">
      <Input
        id={id}
        icon={SEARCH}
        value={q ?? (chosen ? tx(chosen.name, lang) : '')}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        autoComplete="off"
        onFocus={() => setFocus(true)}
        onBlur={() => setTimeout(() => setFocus(false), 150)}
        onChange={(e) => setQ(e.target.value)}
      />
      {open ? (
        <ul id={`${id}-list`} role="listbox" className={MENU}>
          {local.map((c) => (
            <li key={c.slug} role="option" aria-selected={c.slug === value}>
              <button type="button" className={ITEM} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(c)}>
                <span className="kd-hs kd-ell">{tx(c.name, lang)}</span>
              </button>
            </li>
          ))}
          {remote.map((s) => (
            <li key={s.placeId} role="option" aria-selected={false}>
              <button type="button" className={ITEM} onMouseDown={(e) => e.preventDefault()} onClick={() => chooseRemote(s)}>
                <span className="flex min-w-0 flex-col"><span className="kd-hs kd-ell">{s.main}</span><span className="kd-s kd-ell">{s.secondary}</span></span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The address search: a pick brings the place's exact point, address and area (`onPlace`); hidden without the geo service. */
export function AddressSearch({ lang, id, placeholder, near, onPlace }: {
  lang: Lang; id: string; placeholder: string;
  /** The city's centre [lng, lat]: the suggestions lean to it. */
  near?: [number, number];
  onPlace: (p: GeoPlace) => void;
}) {
  const down = useGeoDown();
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [res, setRes] = useState<{ term: string; items: Suggestion[] }>({ term: '', items: [] });
  const token = useRef(newToken());
  const bias = useRef(near);
  useEffect(() => { bias.current = near; });
  const query = q.trim();
  const items = query.length >= 2 && res.term === query && !down ? res.items : [];
  const open = focus && items.length > 0;

  useEffect(() => {
    if (query.length < 2 || down) return;
    const t = setTimeout(() => {
      geo.suggest(query, 'address', token.current, lang, bias.current).then((found) => setRes({ term: query, items: found }), () => {});
    }, 250);
    return () => clearTimeout(t);
  }, [query, down, lang]);

  if (down) return null;
  const choose = (s: Suggestion) => {
    const session = token.current;
    token.current = newToken();
    setQ('');
    setFocus(false);
    geo.place(s.placeId, session, lang).then(onPlace, () => {});
  };

  return (
    <div className="relative">
      <Input
        id={id}
        icon={SEARCH}
        value={q}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        autoComplete="off"
        onFocus={() => setFocus(true)}
        onBlur={() => setTimeout(() => setFocus(false), 150)}
        onChange={(e) => setQ(e.target.value)}
      />
      {open ? (
        <ul id={`${id}-list`} role="listbox" className={MENU}>
          {items.map((s) => (
            <li key={s.placeId} role="option" aria-selected={false}>
              <button type="button" className={ITEM} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(s)}>
                <span className="flex min-w-0 flex-col"><span className="kd-hs kd-ell">{s.main}</span><span className="kd-s kd-ell">{s.secondary}</span></span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
