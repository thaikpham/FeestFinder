import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setup, type TestEnv } from './helpers.ts';
import { BEATS, beatProblems } from '../src/lib/beats.ts';
import { BRANCH_KEYS } from '../src/lib/branches.ts';
import { courseProblems, STAGES } from '../src/lib/course.ts';
import { arrange, LESSONS, POST_QUESTIONS } from '../src/lib/lessons.ts';
import { LINEAGE } from '../src/lib/lineage.ts';
import { importBlogContent } from '../src/services/blog-content.ts';
import { dueIds, EMPTY, learnt, missed, needed, passed, pickTest, plusDays, read, recalled, rounds } from '../../festfinder-web/src/kd/web/learn/rules.ts';

/*
 * The course (owner, 2026-12-23; lib/course.ts, lib/lessons.ts, lib/beats.ts, routes/learn.ts): five
 * stages over the EDM tree and the blog, a lesson per branch, each with its beat, its questions and an
 * ear question; what a person has learnt follows festfinder-web kd/web/learn/rules.ts, on their device.
 */

describe('the course', () => {
  it('teaches every branch once, after the ones it grew out of, with questions that have one right answer', () => {
    assert.deepEqual(courseProblems(LINEAGE), []);
    assert.deepEqual(STAGES.flatMap((s) => s.lessons).filter((l) => l.kind === 'branch').map((l) => l.id).sort(), [...BRANCH_KEYS].sort());
    for (const s of STAGES) assert.match(s.slug, /^[a-z]+(-[a-z]+)*$/);
  });

  it('gives every branch a beat inside its own tempo, a story with its sources, and rivals that are branches', () => {
    assert.deepEqual(beatProblems(), []);
    assert.deepEqual(Object.keys(BEATS).sort(), [...BRANCH_KEYS].sort());
    for (const [key, l] of Object.entries(LESSONS)) {
      assert.ok(l.sources.length, `${key} names a source`);
      for (const s of l.sources) assert.match(s.url, /^https:\/\//, key);
      for (const r of l.rivals) assert.ok(r.key !== key && BRANCH_KEYS.includes(r.key), `${key}: ${r.key}`);
      assert.ok(!l.ear.among.includes(key) && l.ear.among.every((k) => BRANCH_KEYS.includes(k)), `${key}'s ear question`);
    }
  });

  it('puts a question’s answers in one steady order, the right one not always first', () => {
    const list = ['right', 'b', 'c', 'd'];
    const a = arrange('techno-1', list);
    assert.deepEqual(arrange('techno-1', list), a);
    assert.equal(a.list[a.answer], 'right');
    const spots = new Set([...BRANCH_KEYS].flatMap((k) => [1, 2, 3].map((n) => arrange(`${k}-${n}`, list).answer)));
    assert.equal(spots.size, 4);
  });
});

describe('what a person has learnt', () => {
  const day = '2026-12-30';

  it('brings a missed question back after one, three and seven days, and starts it over when missed again', () => {
    let p = missed(EMPTY, 'techno-1', day);
    assert.deepEqual(p.again['techno-1'], { at: '2026-12-31', step: 0 });
    assert.deepEqual(dueIds(p, day), []);
    assert.deepEqual(dueIds(p, '2026-12-31'), ['techno-1']);
    p = recalled(p, 'techno-1', true, '2026-12-31');
    assert.deepEqual(p.again['techno-1'], { at: '2027-01-03', step: 1 });
    p = recalled(p, 'techno-1', false, '2027-01-03');
    assert.deepEqual(p.again['techno-1'], { at: '2027-01-04', step: 0 });
    for (const [on, at] of [['2027-01-04', '2027-01-07'], ['2027-01-07', '2027-01-14']]) {
      p = recalled(p, 'techno-1', true, on);
      assert.equal(p.again['techno-1'].at, at);
    }
    assert.deepEqual(recalled(p, 'techno-1', true, '2027-01-14').again, {}, 'right every time: it leaves');
    assert.deepEqual(EMPTY, { done: {}, tests: {}, again: {}, ear: 0 }, 'the empty one is never written on');
  });

  it('keeps the day a lesson was first learnt, and passes a test at 80 %', () => {
    const p = learnt(EMPTY, 'house', day);
    assert.deepEqual(learnt(p, 'house', plusDays(day, 5)).done, { house: day });
    assert.deepEqual([needed(10), needed(7), passed(8, 10), passed(7, 10), passed(0, 0)], [8, 6, true, false, false]);
  });

  it('asks a test from every lesson, and plays every beat before any comes back', () => {
    const test = pickTest([['a1', 'a2', 'a3', 'a4'], ['b1', 'b2', 'b3', 'b4'], ['c1']]);
    assert.equal(new Set(test).size, 9);
    const long = pickTest(['a', 'b', 'c', 'd', 'e'].map((l) => [1, 2, 3, 4].map((n) => l + n)));
    assert.equal(long.length, 10);
    assert.deepEqual([...new Set(long.map((x) => x[0]))].sort(), ['a', 'b', 'c', 'd', 'e']);
    const game = rounds(BRANCH_KEYS);
    assert.equal(new Set(game.map((r) => r.key)).size, 10);
    for (const r of game) {
      assert.equal(new Set(r.options).size, 4);
      assert.ok(r.options.includes(r.key));
    }
  });

  it('reads what was kept with care, whatever is in it', () => {
    for (const raw of [null, '', 'null', '{', '[]', '7', '{"done":3,"again":{"x":null}}']) assert.deepEqual(read(raw), EMPTY, String(raw));
    const kept = { done: { house: day }, tests: { 'goc-re': day }, again: { 'house-1': { at: day, step: 2 } }, ear: 7 };
    assert.deepEqual(read(JSON.stringify(kept)), kept);
    assert.deepEqual(read(JSON.stringify({ ...kept, done: { house: 'soon' }, again: { 'house-1': { at: day, step: 9 } }, ear: 99 })), { ...EMPTY, tests: kept.tests });
  });
});

describe('GET /learn', () => {
  let env: TestEnv;
  before(async () => { env = await setup(); });
  after(async () => { await env.close(); });
  const stages = async () => (await env.as().get('/learn')).body.stages as { slug: string; n: number; lessons: { id: string; kind: string; title: { en: string }; short: string | null }[]; reading: { slug: string }[] }[];
  const listed = async () => ((await env.as().get('/seo/sitemap')).body.pages as { path: string; langs: string }[]).filter((p) => p.path.startsWith('/blog/hoc/'));

  it('shows the way without the posts nobody has published, kept by the CDN', async () => {
    const r = await env.as().get('/learn');
    assert.equal(r.status, 200);
    assert.ok(String(r.headers['vercel-cdn-cache-control']).includes('max-age=60'));
    const way = await stages();
    assert.deepEqual(way.map((s) => s.slug), ['goc-re', 'nhip-gay', 'bass', 'nhanh-va-bay']);
    assert.deepEqual(way.map((s) => s.n), [1, 2, 3, 4]);
    assert.equal(way.flatMap((s) => s.lessons).length, 14);
    assert.deepEqual((await listed()).map((p) => p.path), way.map((s) => '/blog/hoc/' + s.slug));
    assert.equal((await env.as().get('/learn/edm')).status, 404);
  });

  it('teaches a branch: its story, its rivals with their beats, its questions and the next lesson', async () => {
    const r = await env.as().get('/learn/techno');
    assert.equal(r.status, 200);
    assert.ok(String(r.headers['vercel-cdn-cache-control']).includes('max-age=60'));
    const d = r.body;
    assert.deepEqual([d.stage.slug, d.n, d.of, d.next.id], ['goc-re', 4, 4, 'downtempo']);
    assert.equal(d.questions.length, 3);
    for (const q of d.questions) assert.ok(q.options.length === 4 && q.answer >= 0 && q.answer < 4 && q.why.vi);
    assert.equal(d.ear.beats[d.ear.answer], 'techno');
    // Every beat its page plays comes with it, and no other.
    const plays: string[] = ['techno', ...d.lesson.rivals.map((x: { key: string }) => x.key), ...d.ear.beats];
    assert.deepEqual(new Set(Object.keys(d.beats)), new Set(plays));
    assert.equal((await env.as().get('/learn/polka')).status, 404);
  });

  it('asks every question there is in one book, each once', async () => {
    const book = (await env.as().get('/learn/quiz')).body;
    assert.equal(book.lessons.length, 14);
    const ids = book.lessons.flatMap((l: { questions: { id: string }[]; ear: { id: string } }) => [...l.questions.map((q) => q.id), l.ear.id]);
    assert.equal(new Set(ids).size, 14 * 4);
    assert.deepEqual(Object.keys(book.beats).sort(), [...BRANCH_KEYS].sort());
  });

  it('adds the lessons that are posts once they are public', async () => {
    await importBlogContent(env.ctx);
    await env.ctx.db.query(`update blog_posts set status = 'published', published_at = $1 where slug = any($2)`, [env.clock.now(), Object.keys(POST_QUESTIONS)]);
    const way = await stages();
    assert.deepEqual(way.map((s) => s.slug), STAGES.map((s) => s.slug));
    assert.deepEqual(way[0].lessons[0], { id: 'edm', kind: 'post', title: { en: 'What is EDM?', vi: 'EDM là gì?' }, short: null, bpm: null });
    assert.equal((await listed()).length, 5);
    const first = (await env.as().get('/learn/edm')).body;
    assert.deepEqual([first.lesson, first.ear, first.questions.length, first.next.id], [null, null, 4, 'retro']);
    const last = (await env.as().get('/learn/club-edm-chau-a')).body;
    assert.equal(last.next, null);
    // A stage about going out reads on with the city guides, never with a lesson of its own.
    const out = way.at(-1)!.reading.map((p) => p.slug);
    assert.ok(out.length && !out.some((s) => s in POST_QUESTIONS));
  });
});
