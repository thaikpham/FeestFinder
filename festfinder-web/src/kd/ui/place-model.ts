/**
 * The shapes the geo routes answer and the two helpers the forms use on them, apart from the pickers
 * (ui/place-search.tsx) so a form can load the pickers on demand.
 */
import type { Pair } from '../copy';

/** A city as /meta/discovery and /geo/place name it: its centre is [lng, lat], its bbox [west, south, east, north]. */
export interface GeoCity { slug: string; name: Pair; country?: string; currency: string; timezone?: string; center?: [number, number]; bbox?: [number, number, number, number]; aliases?: string[] }
/** A place from /geo/place or /geo/reverse. */
export interface GeoPlace { placeId: string | null; name: string | null; address: string; lat: number; lng: number; area: string | null; city: GeoCity | null }
export interface Suggestion { placeId: string; main: string; secondary: string }
/** A place of the world list from /geo/cities; `known` is the listed city it lies in, when it lies in one. */
export interface WorldRow { id: number; name: string; region: string; countryCode: string; country: Pair; population: number; known: string | null }

/** The list with a city a place named added, unless it is there already. */
export function withCity<T extends { slug: string }>(list: T[], c: T): T[] {
  return list.some((x) => x.slug === c.slug) ? list : [...list, c];
}

/** A place's name fills the venue only where the venue has none, or the last pick filled it (a name typed over is kept). */
export function takesName(p: GeoPlace, venueName: string, picked: string | null): boolean {
  return !!p.name && (!venueName.trim() || venueName === picked);
}
