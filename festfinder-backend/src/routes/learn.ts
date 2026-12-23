import type { FastifyInstance } from 'fastify';
import { many, type Queryable } from '../db/index.ts';
import { notFound } from '../lib/errors.ts';
import { L, type Localized } from '../lib/i18n.ts';
import { BRANCHES } from '../lib/branches.ts';
import { BEATS, type Beat } from '../lib/beats.ts';
import { LINEAGE } from '../lib/lineage.ts';
import { STAGES, type CourseLesson, type Stage } from '../lib/course.ts';
import { arrange, ask, LESSONS, POST_QUESTIONS } from '../lib/lessons.ts';

/*
 * The course (owner, 2026-12-23; lib/course.ts): five stages over the EDM tree and the blog.
 *
 *   anyone   GET /learn (the way), GET /learn/quiz (every question, for a stage's test, the reviews and
 *            the ear game), GET /learn/<lesson> (what one lesson teaches and asks)
 *
 * A lesson that is a post is there while the post is public; a stage with no lesson left is not shown.
 * Nothing here knows who asks: what a person has learnt stays on their device.
 */

type PostRow = { slug: string; title: Localized; category: string; styles: string[] };
interface Named { id: string; kind: CourseLesson['kind']; title: Localized; short: string | null; bpm: number | null }
type Way = { stage: Stage; n: number; lessons: Named[] }[];

const branchOf = (key: string) => BRANCHES.find((b) => b.key === key)!;

/** The public posts the course reads: its own lessons, and what to read after a stage. */
const posts = (db: Queryable) => many<PostRow>(db,
  `select slug, title, category, styles from blog_posts where status = 'published' and (category in ('styles', 'playlist', 'venues') or slug = any($1)) order by published_at, slug`,
  [Object.keys(POST_QUESTIONS)]);

/** The stages with the lessons that are there today. */
function wayOf(rows: PostRow[]): Way {
  const bySlug = new Map(rows.map((p) => [p.slug, p]));
  const named = (l: CourseLesson): Named | null => {
    if (l.kind === 'branch') return { id: l.id, kind: 'branch', title: branchOf(l.id).label, short: LINEAGE[l.id].short, bpm: BEATS[l.id].bpm };
    const p = bySlug.get(l.id);
    return p ? { id: l.id, kind: 'post', title: l.name ?? p.title, short: null, bpm: null } : null;
  };
  return STAGES.map((stage) => ({ stage, lessons: stage.lessons.map(named).filter((x) => x !== null) }))
    .filter((s) => s.lessons.length).map((s, i) => ({ ...s, n: i + 1 }));
}

/** What to read once a stage is done: the guides and playlists of its styles; the club guides once it is about going out. */
function readingOf(stage: Stage, rows: PostRow[]) {
  const styles = new Set(stage.lessons.filter((l) => l.kind === 'branch').flatMap((l) => branchOf(l.id).styles));
  const taught = new Set(Object.keys(POST_QUESTIONS));
  const fits = (p: PostRow) => (styles.size ? p.category !== 'venues' && styles.has(p.styles[0]) : p.category === 'venues');
  const rank = (p: PostRow) => ['styles', 'playlist', 'venues'].indexOf(p.category);
  return rows.filter((p) => !taught.has(p.slug) && fits(p)).sort((a, b) => rank(a) - rank(b)).slice(0, 12)
    .map((p) => ({ slug: p.slug, title: p.title, category: p.category }));
}

/** The ear question: three beats, one of them the branch's. */
function earOf(id: string) {
  const { ear } = LESSONS[id];
  const { list, answer } = arrange(`${id}-ear`, [id, ...ear.among]);
  return { id: `${id}-ear`, beats: list, answer, why: ear.why };
}

export default async function learnRoutes(app: FastifyInstance) {
  const ctx = app.ctx;

  app.get('/learn', async () => {
    const rows = await posts(ctx.db);
    return {
      stages: wayOf(rows).map(({ stage, n, lessons }) => ({
        slug: stage.slug, n, title: stage.title, goals: stage.goals, lessons, terms: stage.terms, reading: readingOf(stage, rows),
      })),
    };
  });

  app.get('/learn/quiz', async () => {
    const way = wayOf(await posts(ctx.db));
    return {
      lessons: way.flatMap(({ stage, lessons }) => lessons.map((l) => ({
        id: l.id, kind: l.kind, stage: stage.slug, title: l.title, short: l.short,
        questions: ask(l.id, l.kind === 'branch' ? LESSONS[l.id].questions : POST_QUESTIONS[l.id]),
        ear: l.kind === 'branch' ? earOf(l.id) : null,
      }))),
      beats: BEATS,
    };
  });

  app.get<{ Params: { id: string } }>('/learn/:id', async (req) => {
    const way = wayOf(await posts(ctx.db));
    const all = way.flatMap((s) => s.lessons);
    const at = all.findIndex((l) => l.id === req.params.id);
    if (at < 0) throw notFound(L('No such lesson', 'Không có bài học này'));
    const me = all[at];
    const s = way.find((x) => x.lessons.includes(me))!;
    const base = {
      id: me.id, kind: me.kind, title: me.title,
      stage: { slug: s.stage.slug, n: s.n, title: s.stage.title }, n: s.lessons.indexOf(me) + 1, of: s.lessons.length,
      next: all[at + 1] ?? null,
    };
    if (me.kind === 'post') return { ...base, lesson: null, beats: {}, questions: ask(me.id, POST_QUESTIONS[me.id]), ear: null };
    const x = LESSONS[me.id];
    const ear = earOf(me.id);
    const heard = [...new Set([me.id, ...x.rivals.map((r) => r.key), ...ear.beats])];
    return {
      ...base,
      lesson: { tell: x.tell, story: x.story, floor: x.floor, artists: x.artists, sources: x.sources, rivals: x.rivals.map((r) => ({ ...r, short: LINEAGE[r.key].short })) },
      beats: Object.fromEntries(heard.map((k): [string, Beat] => [k, BEATS[k]])),
      questions: ask(me.id, x.questions),
      ear,
    };
  });
}
