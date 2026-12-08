'use client';
/**
 * Where an event is, worldwide (Studio and the Console): a city picker over the listed cities and the world's cities (GeoNames through `/geo/cities`, no Google), and an address search that returns the exact point. Both read `/geo/*` in the page's language. Without a Google key the address search answers 503 `geo_unavailable`: its list hides and the fields stay manual. FF.api takes no abort signal, so a reply for an older query is dropped instead of cancelled.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { ApiError, FF } from '@/runtime/ff';
import { type Lang, tx } from '../copy';
import { Input } from './forms';

import type { GeoCity, GeoPlace, Suggestion, WorldRow } from './place-model';
export { type GeoCity, type GeoPlace, type Suggestion, takesName, withCity } from './place-model';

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
  /** The world's cities the words name (GeoNames, no Google, never 503). */
  cities(q: string, lang: Lang): Promise<WorldRow[]> {
    return FF.get(`/geo/cities?${new URLSearchParams({ q })}`, { lang }).then((r: { cities: WorldRow[] }) => r.cities);
  },
  /** A world city picked, made a city of its own when it is not listed yet. */
  city(id: number, lang: Lang): Promise<GeoCity> {
    return FF.get(`/geo/cities/${id}`, { lang }).then((r: { city: GeoCity }) => r.city);
  },
};

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
const newToken = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
const SEARCH = <MagnifyingGlassIcon size={18} className="text-fg-3" aria-hidden="true" />;
const ITEM = 'kd-mi w-full text-left';
const MENU = 'kd-menu absolute inset-x-0 top-full z-30 mt-1.5 flex max-h-72 flex-col overflow-y-auto p-1.5';
const CITY_ITEM = `${ITEM} min-h-11`;

/** The city picker: the listed cities first, then the world's cities the words name (GeoNames through `/geo/cities`, no Google). A world city picked is made a city of its own (`/geo/cities/:id`). */
export function CityPicker({ lang, id, placeholder, cities, value, onPick }: {
  lang: Lang; id: string; placeholder: string;
  cities: GeoCity[]; value: string;
  /** A listed city or a world city (it may not be listed yet: the caller adds it). */
  onPick: (c: GeoCity) => void;
}) {
  const [q, setQ] = useState<string | null>(null);
  const [focus, setFocus] = useState(false);
  const [res, setRes] = useState<{ term: string; items: WorldRow[] }>({ term: '', items: [] });
  const chosen = cities.find((c) => c.slug === value);
  const query = (q ?? '').trim();
  const term = fold(query);
  const local = cities.filter((c) => !term || [c.name.vi, c.name.en, ...(c.aliases ?? [])].some((n) => fold(n).includes(term)));
  // A world place inside a listed city is that city, already shown above: it is not listed twice.
  const world = query && res.term === query ? res.items.filter((w) => !w.known || !local.some((c) => c.slug === w.known)) : [];
  const open = focus && (local.length > 0 || world.length > 0);

  useEffect(() => {
    if (!query) return;
    let live = true;
    const t = setTimeout(() => {
      geo.cities(query, lang).then((items) => { if (live) setRes({ term: query, items }); }, () => {});
    }, 150);
    return () => { live = false; clearTimeout(t); };
  }, [query, lang]);

  const choose = (c: GeoCity) => { onPick(c); setQ(null); setFocus(false); };
  const chooseWorld = (w: WorldRow) => { setFocus(false); geo.city(w.id, lang).then(choose, () => {}); };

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
        <div className={MENU}>
          <ul id={`${id}-list`} role="listbox" className="flex flex-col">
            {local.map((c) => (
              <li key={c.slug} role="option" aria-selected={c.slug === value}>
                <button type="button" className={CITY_ITEM} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(c)}>
                  <span className="kd-hs kd-ell">{tx(c.name, lang)}</span>
                </button>
              </li>
            ))}
            {world.map((w) => (
              <li key={w.id} role="option" aria-selected={false}>
                <button type="button" className={CITY_ITEM} onMouseDown={(e) => e.preventDefault()} onClick={() => chooseWorld(w)}>
                  <span className="flex min-w-0 flex-col"><span className="kd-hs kd-ell">{w.name}</span><span className="kd-s kd-ell">{[w.region, tx(w.country, lang)].filter(Boolean).join(', ')}</span></span>
                </button>
              </li>
            ))}
          </ul>
          {world.length > 0 ? <p className="kd-s px-2.5 pb-1 pt-2 text-fg-3">GeoNames (CC BY 4.0)</p> : null}
        </div>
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
