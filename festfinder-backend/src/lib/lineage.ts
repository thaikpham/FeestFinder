import { L, type Localized } from './i18n.ts';
import { BRANCHES } from './branches.ts';

/*
 * The EDM tree's drawing (owner, 2026-12-23: the sound map and the family tree are one), a row per
 * branch from the oldest to the youngest, in the order this list is written: a child under its parents.
 *
 * - `short`: the branch's name where the whole label does not fit.
 * - `energy`: from the calmest (1) to the most explosive (14), how large and bright its point is.
 *   Tempo is measured; energy is the editors' own order, one place each.
 * - `origin`: the genre the branch began with, the decade and the place it came from, and the
 *   branches whose first genres it grew out of (`from`). A line is drawn only where the source
 *   names that parent; what comes from outside the tree (hip-hop, dub, krautrock) is not drawn.
 *   `source` is where the decade, the place and the parents were read (2026-12-16); it stays here.
 */

export interface Origin { name: string; place: Localized; decade: number; from: string[] }
export interface Lineage { short: string; energy: number; origin: Origin; source: string }

const wiki = (page: string) => 'https://en.wikipedia.org/wiki/' + page;
const o = (name: string, place: Localized, decade: number, from: string[] = []): Origin => ({ name, place, decade, from });
const one = (place: string) => L(place, place);

export const LINEAGE: Record<string, Lineage> = {
  downtempo: { short: 'Downtempo', energy: 1, origin: o('Ambient', one('London'), 1970), source: wiki('Ambient_music') },
  retro: { short: 'Retro', energy: 2, origin: o('Disco', one('New York'), 1970), source: wiki('Disco') },
  house: { short: 'House', energy: 3, origin: o('House', one('Chicago'), 1980, ['retro']), source: wiki('House_music') },
  breaks: { short: 'Breaks', energy: 6, origin: o('Electro', one('New York'), 1980), source: wiki('Electro_(music)') },
  techno: { short: 'Techno', energy: 8, origin: o('Techno', one('Detroit'), 1980, ['house', 'breaks']), source: wiki('Techno') },
  'global-bass': { short: 'Global bass', energy: 5, origin: o('Baile funk', one('Rio de Janeiro'), 1980, ['breaks']), source: wiki('Funk_carioca') },
  trance: { short: 'Trance', energy: 10, origin: o('Trance', one('Frankfurt'), 1990, ['techno', 'house']), source: wiki('Trance_music') },
  psytrance: { short: 'Psytrance', energy: 11, origin: o('Goa trance', one('Goa'), 1990, ['trance']), source: wiki('Goa_trance') },
  hardcore: { short: 'Hardcore', energy: 14, origin: o('Gabber', one('Rotterdam'), 1990, ['techno']), source: wiki('Hardcore_(electronic_dance_music_genre)') },
  hardstyle: { short: 'Hardstyle', energy: 13, origin: o('Hardstyle', L('Netherlands', 'Hà Lan'), 1990, ['hardcore', 'trance']), source: wiki('Hardstyle') },
  'drum-and-bass': { short: 'Drum & bass', energy: 12, origin: o('Jungle', one('London'), 1990, ['breaks']), source: wiki('Jungle_music') },
  'uk-garage': { short: 'UK garage', energy: 4, origin: o('UK garage', one('London'), 1990, ['house', 'drum-and-bass']), source: wiki('UK_garage') },
  dubstep: { short: 'Dubstep', energy: 9, origin: o('Dubstep', one('London'), 2000, ['uk-garage', 'drum-and-bass']), source: wiki('Dubstep') },
  'future-bass': { short: 'Future bass', energy: 7, origin: o('Future bass', one('Glasgow, Sydney'), 2010, ['dubstep']), source: wiki('Future_bass') },
};

/** The drawing's rows, from the top. */
export const ROWS = Object.keys(LINEAGE);

/** The drawing's own checks, run by the tree's test: every branch once, one step of energy each, decade under decade, every child under its parents. */
export function lineageProblems(): string[] {
  const out: string[] = [];
  const keys = BRANCHES.map((b) => b.key);
  for (const k of keys) if (!LINEAGE[k]) out.push(`${k} is not drawn`);
  const steps = new Set<number>();
  let decade = 0;
  for (const [k, l] of Object.entries(LINEAGE)) {
    if (!keys.includes(k)) out.push(`${k} is no branch`);
    if (steps.has(l.energy) || l.energy < 1 || l.energy > keys.length) out.push(`${k}: energy ${l.energy}`);
    steps.add(l.energy);
    if (l.origin.decade % 10) out.push(`${k}: ${l.origin.decade} is no decade`);
    if (l.origin.decade < decade) out.push(`${k} is out of its decade`);
    decade = l.origin.decade;
    for (const p of l.origin.from) {
      if (p === k || !LINEAGE[p]) out.push(`${k} grows out of ${p}`);
      else if (ROWS.indexOf(p) > ROWS.indexOf(k)) out.push(`${k} is drawn over ${p}, which it grew out of`);
    }
  }
  return out;
}
