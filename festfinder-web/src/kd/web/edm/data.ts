/**
 * The EDM tree as GET /styles answers it (festfinder-backend routes/styles.ts, lib/branches.ts):
 * fourteen branches, slowest first, with their styles, sub-genres and coming nights.
 */
import { api, ApiUnavailable, type Lang } from '@/lib/api';
import type { Pair } from '../../copy';

export interface Bpm { min: number; max: number; open?: true; half?: [number, number] }
/** A branch's classic (festfinder-backend lib/anthems.ts): a YouTube video, why it matters, three things to hear. */
export interface Anthem { youtube: string; artist: string; title: string; year: number; channel: string; why: Pair; listen: Pair[] }
export interface Branch {
  key: string; label: Pair; bpm: Bpm; desc: Pair; nights: number; tonight: number;
  styles: { key: string; label: Pair; nights: number }[];
  subs: { name: string; desc: Pair; style: string | null }[];
  guide: { slug: string; title: Pair } | null;
  anthem: Anthem | null;
}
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

/** The tempo axis every branch is drawn on, in BPM. */
export const AXIS = { min: 60, max: 300 };
/** Where a branch's tempo sits on the axis, in percent of its width. */
export function bpmSpan(b: Bpm): { left: number; width: number } {
  const at = (n: number) => ((Math.min(Math.max(n, AXIS.min), AXIS.max) - AXIS.min) / (AXIS.max - AXIS.min)) * 100;
  const left = at(b.min);
  // A single tempo (dubstep's 140) still shows as a short mark.
  return { left, width: Math.max(at(b.max) - left, 2) };
}
