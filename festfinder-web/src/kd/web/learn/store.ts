'use client';
/**
 * What a person has learnt, on their device only (`ff:learn`; rules.ts says how it moves): no account
 * needed, nothing sent. Every part of a page that shows it reads the same value, and another tab's
 * change arrives too. The server, and the first paint, show an empty one.
 */
import { useSyncExternalStore } from 'react';
import { dayOf, EMPTY, read, type Progress } from './rules';

const KEY = 'ff:learn';
const listeners = new Set<() => void>();
let raw: string | null | undefined;
let now = EMPTY;

function load(): Progress {
  let kept: string | null = null;
  try { kept = localStorage.getItem(KEY); } catch { /* storage blocked: what is learnt lasts as long as the page */ return now; }
  if (kept !== raw) { raw = kept; now = read(kept); }
  return now;
}
const tell = () => { for (const f of listeners) f(); };
function subscribe(f: () => void) {
  if (!listeners.size) addEventListener('storage', tell);
  listeners.add(f);
  return () => { listeners.delete(f); if (!listeners.size) removeEventListener('storage', tell); };
}

export const today = () => dayOf(new Date());
export const useProgress = () => useSyncExternalStore(subscribe, load, () => EMPTY);
export function change(next: (p: Progress, today: string) => Progress) {
  now = next(load(), today());
  raw = JSON.stringify(now);
  try { localStorage.setItem(KEY, raw); } catch { /* storage blocked */ }
  tell();
}
