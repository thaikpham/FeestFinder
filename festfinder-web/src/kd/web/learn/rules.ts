/**
 * The rules of the course (owner, 2026-12-23, after AlphaColorLab's), with no page and no storage in
 * them, so festfinder-backend/test/learn.test.ts can run them as they are:
 *
 * - a lesson is learnt once all of its questions are answered right;
 * - a question missed at the first try comes back the next day, then after three and seven days, and
 *   leaves once it was right every time; missed again, it starts over;
 * - a stage's test is ten questions at most from all of its lessons, passed at 80 %.
 */
type Pair = { en: string; vi: string };

/** A question as the API asks it: its answers in their order, and which one is right. */
export interface Asked { id: string; q: Pair; options: Pair[]; answer: number; why: Pair }

/** What this device remembers: days are the person's own, "2026-12-23". */
export interface Progress {
  /** Lessons learnt, by the day. */
  done: Record<string, string>;
  /** Stages passed, by the day. */
  tests: Record<string, string>;
  /** Questions to ask again: the day they are due and how many times they came back right. */
  again: Record<string, { at: string; step: number }>;
  /** The best round of "Guess the beat". */
  ear: number;
}

export const EMPTY: Progress = Object.freeze({ done: {}, tests: {}, again: {}, ear: 0 });
export const STEPS = [1, 3, 7];
export const PASS = 0.8;
export const TEST = 10;
export const ROUNDS = 10;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, '0');
export const dayOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function plusDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d + n));
}

/** What was kept, read with care: another version's or a hand's edit leaves out only what does not fit. */
export function read(raw: string | null): Progress {
  try {
    const v = JSON.parse(raw ?? '') as Partial<Record<keyof Progress, unknown>> | null;
    if (!v || typeof v !== 'object') return EMPTY;
    const days = (x: unknown) => Object.fromEntries(Object.entries(x && typeof x === 'object' ? x : {}).filter((e): e is [string, string] => typeof e[1] === 'string' && DAY.test(e[1])));
    const again = Object.entries(v.again && typeof v.again === 'object' ? v.again as Record<string, { at?: unknown; step?: unknown } | null> : {})
      .flatMap(([id, a]) => (typeof a?.at === 'string' && DAY.test(a.at) && STEPS[a.step as number] ? [[id, { at: a.at, step: a.step as number }] as const] : []));
    return { done: days(v.done), tests: days(v.tests), again: Object.fromEntries(again), ear: typeof v.ear === 'number' && v.ear >= 0 && v.ear <= ROUNDS ? Math.floor(v.ear) : 0 };
  } catch { return EMPTY; }
}

export const learnt = (p: Progress, lesson: string, today: string): Progress => (p.done[lesson] ? p : { ...p, done: { ...p.done, [lesson]: today } });
/** Missed at the first try: it comes back tomorrow. */
export const missed = (p: Progress, id: string, today: string): Progress => ({ ...p, again: { ...p.again, [id]: { at: plusDays(today, STEPS[0]), step: 0 } } });
/** Asked again: right moves it further away and out at last, wrong starts it over. */
export function recalled(p: Progress, id: string, right: boolean, today: string): Progress {
  if (!right) return missed(p, id, today);
  const step = (p.again[id]?.step ?? 0) + 1;
  const { [id]: _, ...rest } = p.again;
  return { ...p, again: STEPS[step] ? { ...rest, [id]: { at: plusDays(today, STEPS[step]), step } } : rest };
}
export const dueIds = (p: Progress, today: string) => Object.keys(p.again).filter((id) => p.again[id].at <= today).sort((a, b) => (p.again[a].at < p.again[b].at ? -1 : 1));

/** How many right answers a test of `asked` needs. */
export const needed = (asked: number) => Math.ceil(asked * PASS);
export const passed = (right: number, asked: number) => asked > 0 && right >= needed(asked);

export function shuffle<T>(list: readonly T[], random = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A stage's test: one question of each lesson in turn until there are enough, so none goes unasked. */
export function pickTest<T>(lessons: readonly (readonly T[])[], random = Math.random, n = TEST): T[] {
  const left = lessons.map((q) => shuffle(q, random));
  const out: T[] = [];
  while (out.length < n && left.some((q) => q.length)) for (const q of left) if (q.length && out.length < n) out.push(q.pop()!);
  return shuffle(out, random);
}

/** Rounds of "Guess the beat": every beat once before any comes back, each with three others beside it. */
export function rounds(keys: readonly string[], random = Math.random, n = ROUNDS): { key: string; options: string[] }[] {
  const order: string[] = [];
  while (order.length < n) order.push(...shuffle(keys, random));
  return order.slice(0, n).map((key) => ({ key, options: shuffle([key, ...shuffle(keys.filter((k) => k !== key), random).slice(0, 3)], random) }));
}
