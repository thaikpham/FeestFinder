import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setup, type TestEnv } from './helpers.ts';
import { BRANCHES, BRANCH_KEYS, branchOfStyle, branchProblems } from '../src/lib/branches.ts';
import { ANTHEMS } from '../src/lib/anthems.ts';
import { LINEAGE, lineageProblems } from '../src/lib/lineage.ts';
import { classifyStyles, STYLE_KEYS } from '../src/lib/styles.ts';

/*
 * The EDM tree (owner, 2026-12-11, lib/branches.ts): fourteen branches over the styles people
 * filter by, GET /styles counting each branch's coming nights, and ?branch= narrowing the list,
 * the map and the artist directory to a branch's styles.
 */

describe('the tree', () => {
  it('gives every style but the catch-all one branch, and every sub-genre one home and a real style', () => {
    assert.deepEqual(branchProblems(STYLE_KEYS), []);
    assert.equal(BRANCHES.length, 14);
    assert.equal(branchOfStyle('hard-techno')?.key, 'techno');
    assert.equal(branchOfStyle('edm'), null);
    assert.deepEqual(BRANCHES.find((b) => b.key === 'downtempo')?.styles, [], 'downtempo is listened to, not a filter');
    // Slowest first: the tree reads as a climb in tempo.
    const mins = BRANCHES.map((b) => b.bpm.min);
    assert.deepEqual(mins, [...mins].sort((a, b) => a - b));
    for (const b of BRANCHES) assert.match(b.key, /^[a-z]+(-[a-z]+)*$/);
  });

  it('gives every branch one classic, a YouTube video and an Apple Music preview with its why and three things to hear in both languages', () => {
    assert.deepEqual(Object.keys(ANTHEMS).sort(), BRANCHES.map((b) => b.key).sort());
    const ids = new Set<string>();
    for (const [key, t] of Object.entries(ANTHEMS)) {
      assert.match(t.youtube, /^[\w-]{11}$/, key);
      assert.ok(!ids.has(t.youtube), `${key}: the same video twice`);
      ids.add(t.youtube);
      assert.match(t.preview, /^https:\/\/audio-ssl\.itunes\.apple\.com\/itunes-assets\/.+\.m4a$/, key);
      assert.ok(!ids.has(t.preview), `${key}: the same preview twice`);
      ids.add(t.preview);
      assert.match(t.apple, /^https:\/\/geo\.music\.apple\.com\/album\/\d+\?i=\d+$/, key);
      assert.ok(t.year >= 1970 && t.year <= 2026, key);
      assert.ok(t.why.en && t.why.vi, key);
      assert.equal(t.listen.length, 3, key);
      for (const l of t.listen) assert.ok(l.en && l.vi, key);
    }
  });

  it('places every branch once on the sound map and in the family tree, no child older than its parent, each with a source', () => {
    assert.deepEqual(lineageProblems(), []);
    for (const [key, l] of Object.entries(LINEAGE)) {
      assert.match(l.source, /^https:\/\//, key);
      assert.ok(l.origin.place.en && l.origin.place.vi, key);
    }
    // One tempo, two places on the map: what the picture is for.
    assert.ok(LINEAGE.trance.energy > LINEAGE.techno.energy);
    // The site places each one by hand (web/edm/family.tsx): a new branch needs its spot there.
    const web = readFileSync(new URL('../../festfinder-web/src/kd/web/edm/family.tsx', import.meta.url), 'utf8');
    const spots = web.slice(web.indexOf('const SPOT'), web.indexOf('};', web.indexOf('const SPOT')));
    for (const key of BRANCH_KEYS) assert.match(spots, new RegExp(`^  '?${key}'?: `, 'm'), `${key} has a spot`);
  });

  it('keeps the site’s style names equal to the API’s', () => {
    const web = readFileSync(new URL('../../festfinder-web/src/kd/genre.ts', import.meta.url), 'utf8');
    const block = web.slice(web.indexOf('STYLE_LABEL'), web.indexOf('styleLabel ='));
    const keys = [...block.matchAll(/\['([a-z-]+)', '[^']+'\]/g)].map((m) => m[1]);
    assert.deepEqual([...keys].sort(), [...STYLE_KEYS].sort());
  });

  it('reads Vinahouse from a source’s tag and from Việt Mix in a title', () => {
    assert.deepEqual(classifyStyles({ tags: ['Vinahouse'] }), ['vinahouse']);
    assert.deepEqual(classifyStyles({ title: 'Đêm nhạc Việt Mix cuối tuần' }), ['vinahouse']);
    assert.equal(branchOfStyle('vinahouse')?.key, 'global-bass');
  });
});

describe('GET /styles and ?branch=', () => {
  let env: TestEnv;
  before(async () => {
    env = await setup();
    // A night of two styles in one branch counts once there; with house too, once in each branch.
    const night = await env.ctx.db.query<{ id: string }>(
      `select id from events where status = 'live' and not held_for_reports and ends_at >= $1 order by starts_at limit 1`, [env.clock.now()]);
    await env.ctx.db.query(`update events set styles = array['hard-techno', 'acid-techno', 'house'] where id = $1`, [night.rows[0].id]);
  });
  after(async () => { await env.close(); });

  it('counts each branch’s coming nights as the home list does, cached for the CDN', async () => {
    const r = await env.as().get('/styles');
    assert.equal(r.status, 200);
    assert.ok(String(r.headers['vercel-cdn-cache-control']).includes('max-age=60'));
    const tree = r.body;
    assert.deepEqual(tree.branches.map((b: { key: string }) => b.key), BRANCH_KEYS);
    assert.match(tree.today, /^\d{4}-\d{2}-\d{2}$/);
    const all = (await env.as().get('/events?time=all&upcoming=true&limit=1')).body.total;
    assert.equal(tree.total, all);
    for (const b of tree.branches) {
      const list = (await env.as().get(`/events?time=all&upcoming=true&limit=1&branch=${b.key}`)).body;
      assert.equal(b.nights, list.total, `${b.key}: the tree and the list agree`);
      const tonight = (await env.as().get(`/events?time=tonight&upcoming=true&limit=1&branch=${b.key}`)).body;
      assert.equal(b.tonight, tonight.total, `${b.key} tonight`);
      assert.equal(b.subs.length, BRANCHES.find((x) => x.key === b.key)!.subs.length);
    }
    const techno = tree.branches.find((b: { key: string }) => b.key === 'techno');
    assert.ok(techno.nights >= 1);
    // Each branch carries its classic (lib/anthems.ts).
    assert.equal(techno.anthem.youtube, ANTHEMS.techno.youtube);
    assert.equal(techno.anthem.listen.length, 3);
    // And its place in the two drawings (lib/lineage.ts), without the source it was read from.
    assert.deepEqual([techno.short, techno.energy, techno.origin.from, techno.source], ['Techno', LINEAGE.techno.energy, ['house', 'breaks'], undefined]);
    const hard = techno.styles.find((s: { key: string }) => s.key === 'hard-techno');
    assert.equal(hard.label.vi, 'Hard techno');
    assert.ok(hard.nights >= 1);
    const downtempo = tree.branches.find((b: { key: string }) => b.key === 'downtempo');
    assert.deepEqual([downtempo.nights, downtempo.styles], [0, []]);
    assert.equal(techno.guide, null, 'no guide is published in the test data');
  });

  it('narrows the list, the map and the directory to a branch, and refuses one it does not know', async () => {
    const list = (await env.as().get('/events?time=all&upcoming=true&branch=techno&limit=60')).body.items as { styles: string[] }[];
    assert.ok(list.length >= 1);
    for (const e of list) assert.ok(e.styles.some((s) => ['techno', 'hard-techno', 'acid-techno', 'industrial-techno', 'minimal'].includes(s)));
    const map = await env.as().get('/events/map?time=all&upcoming=true&branch=techno');
    assert.equal(map.status, 200);
    assert.ok(map.body.items.length >= 1);
    const empty = await env.as().get('/events/map?time=all&upcoming=true&branch=downtempo');
    assert.equal(empty.body.items.length, 0);
    assert.equal((await env.as().get('/events?time=all&branch=downtempo')).body.total, 0);
    assert.equal((await env.as().get('/events?branch=polka')).status, 400);
    assert.equal((await env.as().get('/artists?branch=techno')).status, 200);
    assert.equal((await env.as().get('/artists?branch=downtempo')).body.items.length, 0);
    assert.equal((await env.as().get('/artists?branch=polka')).status, 400);
  });
});
