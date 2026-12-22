import { L, type Localized } from './i18n.ts';
import { BRANCHES } from './branches.ts';

/*
 * The EDM tree's two drawings (owner, 2026-12-11, step 2, built 2026-12-16), one entry per branch:
 *
 * - the sound map: `short`, the branch's name where the whole label does not fit, and `energy`, its
 *   place from the calmest (1) to the most explosive (14). Tempo is measured; energy is the editors'
 *   own order, one place each, so that branches of one tempo (techno and trance) still part.
 * - the family tree: the genre the branch began with, the decade and the place it came from, and
 *   the branches whose first genres it grew out of (`from`). A line is drawn only where the source
 *   names that parent; what comes from outside the tree (hip-hop, dub, krautrock) is not drawn.
 *   `source` is where the decade, the place and the parents were read (2026-12-16); it stays here.
 */

export interface Origin { name: string; place: Localized; decade: number; from: string[] }
export interface Lineage { short: string; energy: number; origin: Origin; source: string }

const wiki = (page: string) => 'https://en.wikipedia.org/wiki/' + page;
const o = (name: string, place: Localized, decade: number, from: string[] = []): Origin => ({ name, place, decade, from });
const one = (place: string) => L(place, place);

export const LINEAGE: Record<string, Lineage> = {
  retro: { short: 'Retro', energy: 2, origin: o('Disco', one('New York'), 1970), source: wiki('Disco') },
  downtempo: { short: 'Downtempo', energy: 1, origin: o('Ambient', one('London'), 1970), source: wiki('Ambient_music') },
  breaks: { short: 'Breaks', energy: 6, origin: o('Electro', one('New York'), 1980), source: wiki('Electro_(music)') },
  house: { short: 'House', energy: 3, origin: o('House', one('Chicago'), 1980, ['retro']), source: wiki('House_music') },
  'global-bass': { short: 'Global bass', energy: 5, origin: o('Baile funk', one('Rio de Janeiro'), 1980, ['breaks']), source: wiki('Funk_carioca') },
  techno: { short: 'Techno', energy: 8, origin: o('Techno', one('Detroit'), 1980, ['house', 'breaks']), source: wiki('Techno') },
  trance: { short: 'Trance', energy: 10, origin: o('Trance', one('Frankfurt'), 1990, ['techno', 'house']), source: wiki('Trance_music') },
  hardcore: { short: 'Hardcore', energy: 14, origin: o('Gabber', one('Rotterdam'), 1990, ['techno']), source: wiki('Hardcore_(electronic_dance_music_genre)') },
  'drum-and-bass': { short: 'Drum & bass', energy: 12, origin: o('Jungle', one('London'), 1990, ['breaks']), source: wiki('Jungle_music') },
  psytrance: { short: 'Psytrance', energy: 11, origin: o('Goa trance', one('Goa'), 1990, ['trance']), source: wiki('Goa_trance') },
  'uk-garage': { short: 'UK garage', energy: 4, origin: o('UK garage', one('London'), 1990, ['house', 'drum-and-bass']), source: wiki('UK_garage') },
  hardstyle: { short: 'Hardstyle', energy: 13, origin: o('Hardstyle', L('Netherlands', 'Hà Lan'), 1990, ['hardcore', 'trance']), source: wiki('Hardstyle') },
  dubstep: { short: 'Dubstep', energy: 9, origin: o('Dubstep', one('London'), 2000, ['uk-garage', 'drum-and-bass']), source: wiki('Dubstep') },
  'future-bass': { short: 'Future bass', energy: 7, origin: o('Future bass', one('Glasgow, Sydney'), 2010, ['dubstep']), source: wiki('Future_bass') },
};

/** The drawings' own checks, run by the tree's test: every branch once, one step of energy each, no child older than its parent. */
export function lineageProblems(): string[] {
  const out: string[] = [];
  const keys = BRANCHES.map((b) => b.key);
  for (const k of keys) if (!LINEAGE[k]) out.push(`${k} is not drawn`);
  const steps = new Set<number>();
  for (const [k, l] of Object.entries(LINEAGE)) {
    if (!keys.includes(k)) out.push(`${k} is no branch`);
    if (steps.has(l.energy) || l.energy < 1 || l.energy > keys.length) out.push(`${k}: energy ${l.energy}`);
    steps.add(l.energy);
    if (l.origin.decade % 10) out.push(`${k}: ${l.origin.decade} is no decade`);
    for (const p of l.origin.from) {
      if (p === k || !LINEAGE[p]) out.push(`${k} grows out of ${p}`);
      else if (LINEAGE[p].origin.decade > l.origin.decade) out.push(`${k} is older than ${p}`);
    }
  }
  return out;
}
