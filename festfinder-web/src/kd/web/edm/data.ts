/**
 * The EDM tree as GET /styles answers it (festfinder-backend routes/styles.ts, lib/branches.ts):
 * fourteen branches, slowest first, with their styles, sub-genres and coming nights.
 */
import { api, ApiUnavailable, type Lang } from '@/lib/api';
import type { Pair } from '../../copy';

export interface Bpm { min: number; max: number; open?: true; half?: [number, number] }
/** A branch's classic (festfinder-backend lib/anthems.ts): a YouTube video, Apple Music's preview (none from an API before it) and page, why it matters, three things to hear. */
export interface Anthem { youtube: string; artist: string; title: string; year: number; channel: string; preview?: string; apple?: string; why: Pair; listen: Pair[] }
export interface Branch {
  key: string; label: Pair; bpm: Bpm; desc: Pair; nights: number; tonight: number;
  styles: { key: string; label: Pair; nights: number }[];
  subs: { name: string; desc: Pair; style: string | null }[];
  guide: { slug: string; title: Pair } | null;
  anthem: Anthem | null;
  /** Its name on the drawing, its place from calm (1) to explosive (14), where it came from, and its row (lib/lineage.ts); none from an API before them. */
  short?: string; energy?: number; origin?: Origin; row?: number;
}
/** The genre a branch began with: where, in which decade, and the branches it grew out of. */
export interface Origin { name: string; place: Pair; decade: number; from: string[] }
export interface Tree { today: string; total: number; branches: Branch[] }

/** The tree is always there: a "not found" is an API from before it (the site is built while a deploy still swaps the API), so it counts as no answer. */
export async function loadTree(lang: Lang): Promise<Tree> {
  const tree = await api<Tree>('/styles', { lang, revalidate: 60 });
  if (!tree) throw new ApiUnavailable('/styles: not found');
  return tree;
}

/** A branch's tempo as people write it: "118–130", "150–300+", "140 / 70", "130–150 / 65–75". */
export function bpmText(b: Bpm): string {
  const span = (lo: number, hi: number) => (lo === hi ? String(lo) : `${lo}–${hi}`);
  return span(b.min, b.max) + (b.open ? '+' : '') + (b.half ? ' / ' + span(b.half[0], b.half[1]) : '');
}

/** What to try next from a branch: its parents and children in the tree, the nearest in energy first. */
export function kinOf(branches: Branch[], b: Branch, n = 2): Branch[] {
  if (!b.energy) return [];
  const kin = (x: Branch) => x.origin?.from.includes(b.key) || b.origin?.from.includes(x.key);
  const far = (x: Branch) => Math.abs((x.energy ?? 0) - (b.energy ?? 0)) + (kin(x) ? 0 : 100);
  return branches.filter((x) => x.key !== b.key).sort((x, y) => far(x) - far(y)).slice(0, n);
}

/** The tempo axis every branch is drawn on, in BPM. */
export const AXIS = { min: 60, max: 300 };
/** Where a branch's tempo sits on the axis, in percent of its width. */
export function bpmSpan(b: Bpm): { left: number; width: number } {
  const at = (n: number) => ((Math.min(Math.max(n, AXIS.min), AXIS.max) - AXIS.min) / (AXIS.max - AXIS.min)) * 100;
  const left = at(b.min);
  // A single tempo (dubstep's 140) still shows as a short mark.
  return { left, width: Math.max(at(b.max) - left, 2) };
}
