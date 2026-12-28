import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setup, type TestEnv } from './helpers.ts';
import { emailUser, googleUser, phoneUser } from './people.ts';
import { cleanProps, MemoryAnalytics, NoopAnalytics, personId } from '../src/services/analytics.ts';

const BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130';

describe('analytics', () => {
  let env: TestEnv;
  const sink = new MemoryAnalytics();
  before(async () => { env = await setup({ analytics: sink }); });
  after(async () => { await env.close(); });

  const collect = (body: unknown, headers: Record<string, string> = {}) =>
    env.call('POST', '/analytics/collect', { body, headers: { 'user-agent': BROWSER, ...headers } });

  it('keeps only listed properties, and drops query strings from paths', () => {
    assert.deepEqual(cleanProps({ path: '/e/ravo?token=secret', email: 'x@example.com', city: 'tokyo', n: 3 }), { path: '/e/ravo', city: 'tokyo' });
    assert.match(personId('abc'), /^u_[0-9a-f]{24}$/);
    assert.notEqual(personId('abc'), 'abc');
  });

  it('takes a known event from a visitor and answers 204 to anything', async () => {
    const res = await collect({ name: 'page_view', anonId: 'abcdef0123456789abcd', props: { path: '/a', email: 'no@example.com' } });
    assert.equal(res.status, 204);
    assert.deepEqual(sink.events.at(-1), { event: 'page_view', distinctId: 'a_abcdef0123456789abcd', props: { path: '/a' } });
    const n = sink.events.length;
    assert.equal((await collect({ name: 'drop_table', anonId: 'abcdef0123456789abcd' })).status, 204);
    assert.equal((await collect({ name: 'page_view', anonId: 'abcdef0123456789abcd' }, { dnt: '1' })).status, 204);
    assert.equal((await collect({ name: 'page_view', anonId: 'abcdef0123456789abcd' }, { 'sec-gpc': '1' })).status, 204);
    assert.equal((await collect({ name: 'page_view', anonId: 'abcdef0123456789abcd' }, { 'user-agent': 'Googlebot/2.1' })).status, 204);
    assert.equal((await collect({ name: 'page_view' })).status, 204, 'no id at all');
    assert.equal(sink.events.length, n, 'unknown names, Do Not Track, GPC, robots and anonymous calls are dropped');
  });

  it('takes the design funnel events with their listed properties only', async () => {
    await collect({ name: 'nav_click', anonId: 'abcdef0123456789abcd', props: { path: '/', kind: 'artists', surface: 'nav', email: 'no@example.com' } });
    assert.deepEqual(sink.events.at(-1), { event: 'nav_click', distinctId: 'a_abcdef0123456789abcd', props: { path: '/', kind: 'artists', surface: 'nav' } });
    await collect({ name: 'card_open', anonId: 'abcdef0123456789abcd', props: { path: '/', slug: 'ravo', surface: 'grid' } });
    assert.deepEqual(sink.events.at(-1), { event: 'card_open', distinctId: 'a_abcdef0123456789abcd', props: { path: '/', slug: 'ravo', surface: 'grid' } });
    // The Studio wizard's steps: the draft-to-submit rate (design v2 phase 5).
    await collect({ name: 'wizard_step', anonId: 'abcdef0123456789abcd', props: { path: '/studio/new', kind: 'submitted', role: 'organizer' } });
    assert.deepEqual(sink.events.at(-1), { event: 'wizard_step', distinctId: 'a_abcdef0123456789abcd', props: { path: '/studio/new', kind: 'submitted', role: 'organizer' } });
    // How fast pages are for real people (design v2 phase 7): the metric, its value and its rating.
    await collect({ name: 'web_vital', anonId: 'abcdef0123456789abcd', props: { path: '/e/ravo', kind: 'LCP', value: 1834, rating: 'good' } });
    assert.deepEqual(sink.events.at(-1), { event: 'web_vital', distinctId: 'a_abcdef0123456789abcd', props: { path: '/e/ravo', kind: 'LCP', value: 1834, rating: 'good' } });
    // A heart on a night and a new follow (customer journey review, 2026-12-28).
    await collect({ name: 'save', anonId: 'abcdef0123456789abcd', props: { path: '/e/ravo' } });
    assert.deepEqual(sink.events.at(-1), { event: 'save', distinctId: 'a_abcdef0123456789abcd', props: { path: '/e/ravo' } });
    await collect({ name: 'follow', anonId: 'abcdef0123456789abcd', props: { path: '/a/slimv', kind: 'artist' } });
    assert.deepEqual(sink.events.at(-1), { event: 'follow', distinctId: 'a_abcdef0123456789abcd', props: { path: '/a/slimv', kind: 'artist' } });
  });

  it('counts a new account once, by how it was made, whichever way in it took', async () => {
    const signUps = () => sink.events.filter((e) => e.event === 'signed_up');
    const idOf = async (where: string, v: string) => personId((await env.ctx.db.query<any>(`select id from users where ${where} = $1`, [v])).rows[0].id);
    let n = signUps().length;
    const added = () => { const out = signUps().slice(n); n = signUps().length; return out; };

    await emailUser(env, 'counted@example.com');
    assert.deepEqual(added(), [{ event: 'signed_up', distinctId: await idOf('email', 'counted@example.com'), props: { kind: 'email' } }]);
    env.clock.advance(61_000);
    await emailUser(env, 'counted@example.com');
    assert.deepEqual(added(), [], 'signing in again is not a sign-up');

    // The one-tap link in the email.
    const start = await env.as().post('/auth/otp/start', { channel: 'email', identifier: 'link@example.com' });
    await env.as().get(`/auth/email/${start.body.challengeId}/${start.body.devCode}`);
    assert.deepEqual(added(), [{ event: 'signed_up', distinctId: await idOf('email', 'link@example.com'), props: { kind: 'email' } }]);

    await phoneUser(env, '0909777001');
    assert.deepEqual(added().map((e) => e.props), [{ kind: 'zalo' }]);
    assert.ok(await googleUser(env, 'mock:g-counted:Counted'));
    assert.deepEqual(added().map((e) => e.props), [{ kind: 'google' }]);
    assert.ok(await googleUser(env, 'mock:g-counted:Counted'));
    assert.deepEqual(added(), []);

    // Do Not Track and Global Privacy Control hold here too.
    for (const [header, email] of [['dnt', 'dnt@example.com'], ['sec-gpc', 'gpc@example.com']]) {
      const s = await env.as().post('/auth/otp/start', { channel: 'email', identifier: email });
      const v = await env.call('POST', '/auth/otp/verify', { body: { challengeId: s.body.challengeId, code: s.body.devCode }, headers: { [header]: '1' } });
      assert.equal(v.body.created, true);
    }
    assert.deepEqual(added(), []);
  });

  it('knows a signed-in person only by a hash, and records server events the same way', async () => {
    const token = await emailUser(env, 'tracked@example.com');
    await env.as(token).post('/analytics/collect', { name: 'search', props: { city: 'ho-chi-minh' } });
    const id = (await env.ctx.db.query<any>(`select id from users where email = 'tracked@example.com'`)).rows[0].id;
    assert.equal(sink.events.at(-1)!.distinctId, personId(id));
    await env.as(token).post('/me/roles/artist', { stageName: 'Tracked Act' });
    assert.deepEqual(sink.events.at(-1), { event: 'role_chosen', distinctId: personId(id), props: { role: 'artist' } });
    assert.ok(!JSON.stringify(sink.events).includes('tracked@example.com'));
  });

  it('sends nothing without a provider', async () => {
    const quiet = await setup({ analytics: new NoopAnalytics(), seed: false });
    assert.equal((await quiet.call('POST', '/analytics/collect', { body: { name: 'page_view', anonId: 'abcdef0123456789abcd' }, headers: { 'user-agent': BROWSER } })).status, 204);
    await quiet.close();
  });
});
