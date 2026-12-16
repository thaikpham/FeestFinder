import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setup, type TestEnv } from './helpers.ts';
import { emailUser } from './people.ts';
import { one } from '../src/db/index.ts';
import { jobs } from '../src/jobs.ts';

/*
 * The event page's chat (owner, 2026-12-11; services/chat.ts, routes/chat.ts): the night's room and
 * its style's, read by anyone, written by people signed in, with the discussion's text rules, a
 * rate limit, reports that hide, a room that closes a week after the night and a month of history.
 */
describe('event chat', () => {
  let env: TestEnv;
  let minh: string;
  let admin: string;
  let rooms: { key: string; kind: string; open: boolean }[];
  const path = (room: string, q = '') => `/chat/${encodeURIComponent(room)}/messages${q}`;

  before(async () => {
    env = await setup();
    [minh, admin] = await Promise.all([env.attendee(), env.admin()]);
    rooms = (await env.as().get('/events/ravo/chat')).body.rooms;
  });
  after(async () => { await env.close(); });

  it('gives an event page its night’s room and its style’s, and a signed-out reader a sign-in', async () => {
    const r = await env.as().get('/events/ravo/chat');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.rooms.map((x: any) => [x.kind, x.key.split(':')[0], x.open]), [['event', 'event', true], ['style', 'style', true]]);
    assert.equal(r.body.rooms[1].key, 'style:techno');
    assert.equal(r.body.rooms[1].label.en, 'Techno');
    assert.equal(r.body.me.canWrite, 'signin');
    assert.equal((await env.as(minh).get('/events/ravo/chat')).body.me.canWrite, 'yes');
    // Another techno night shares the style's room.
    assert.equal((await env.as().get('/events/ravo-2025/chat')).body.rooms[1].key, 'style:techno');
    assert.equal((await env.as().get('/events/nope-nope/chat')).status, 404);
  });

  it('lets anyone read, only a signed-in person write, and ?after= bring only what is new', async () => {
    const room = rooms[0]!.key;
    const start = await env.as().get(path(room));
    assert.equal(start.status, 200);
    assert.equal(start.headers['vercel-cdn-cache-control'], 'max-age=2', 'a room many watch costs one read per beat');
    assert.equal((await env.as().post(path(room), { body: 'Ai đi chung không?' })).status, 401);

    const sent = await env.as(minh).post(path(room), { body: 'Ai đi chung không?' });
    assert.equal(sent.status, 201);
    assert.equal(sent.body.mine, true);
    assert.equal(sent.body.author.name, 'Minh Anh');

    const fresh = await env.as().get(path(room, `?after=${start.body.last}`));
    assert.deepEqual(fresh.body.items.map((m: any) => m.body), ['Ai đi chung không?']);
    assert.equal(fresh.body.items[0].mine, false);
    assert.equal(fresh.body.last, sent.body.seq);
    assert.equal((await env.as().get(path(room, `?after=${fresh.body.last}`))).body.items.length, 0);
    assert.equal((await env.as(minh).get(path(room))).headers['cache-control'], 'private, no-store');
  });

  it('keeps the discussion’s rules: no phone numbers, links or ticket trading, and not too fast', async () => {
    const room = 'style:house';
    const ann = await emailUser(env, 'an.chat@example.com');
    for (const [body, code] of [['Gọi mình 0901234567', 'post_has_phone'], ['Xem https://example.com', 'post_has_link'], ['Pass lại vé giá gốc', 'no_ticket_trading'], ['x'.repeat(501), 'chat_too_long']]) {
      const r = await env.as(ann).post(path(room), { body });
      assert.equal(r.body.error?.code, code, body.slice(0, 20));
    }
    for (let i = 0; i < 8; i++) assert.equal((await env.as(ann).post(path(room), { body: `Tin số ${i + 1}` })).status, 201);
    assert.equal((await env.as(ann).post(path(room), { body: 'Tin số 9' })).body.error.code, 'chat_too_fast');
    env.clock.advance(61_000);
    assert.equal((await env.as(ann).post(path(room), { body: 'Tin số 9' })).status, 201);
    assert.equal((await env.as().get(path('style:polka'))).status, 404);
  });

  it('hides a message three people reported, shows it to its sender, and lets the team keep or delete it', async () => {
    const room = rooms[0]!.key;
    const msg = (await env.as(minh).post(path(room), { body: 'Tin bị báo cáo' })).body;
    assert.equal((await env.as(minh).post(`/chat/messages/${msg.id}/reports`, { code: 'spam' })).body.error.code, 'own_message');
    for (const who of ['r1.chat@example.com', 'r2.chat@example.com', 'r3.chat@example.com']) {
      assert.equal((await env.as(await emailUser(env, who)).post(`/chat/messages/${msg.id}/reports`, { code: 'abuse' })).status, 200);
    }
    const seen = async (token?: string) => (await env.as(token).get(path(room))).body.items.find((m: any) => m.id === msg.id);
    assert.equal(await seen(), undefined);
    assert.equal((await seen(minh)).hidden, true);
    const reported = await env.as(admin).get('/admin/chat/reported');
    assert.equal(reported.body.items[0].id, msg.id);
    assert.equal(reported.body.items[0].event.slug, 'ravo');
    assert.equal((await env.as(minh).get('/admin/chat/reported')).status, 403);

    assert.equal((await env.as(admin).post(`/admin/chat/messages/${msg.id}/keep`)).status, 200);
    assert.equal((await seen())?.hidden, false);
    assert.equal((await env.as(admin).get('/admin/chat/reported')).body.items.length, 0);
    assert.equal((await env.as(admin).post(`/admin/chat/messages/${msg.id}/delete`)).status, 200);
    assert.equal(await seen(minh), undefined);
  });

  it('lets a sender take their message down, and nobody else', async () => {
    const room = rooms[1]!.key;
    const msg = (await env.as(minh).post(path(room), { body: 'Sẽ xoá tin này' })).body;
    const other = await emailUser(env, 'other.chat@example.com');
    assert.equal((await env.as(other).delete(`/chat/messages/${msg.id}`)).status, 404);
    assert.equal((await env.as(minh).delete(`/chat/messages/${msg.id}`)).status, 200);
    assert.equal((await env.as().get(path(room))).body.items.find((m: any) => m.id === msg.id), undefined);
  });

  it('closes the night’s room a week after the night, keeps the style’s open, and forgets a message after 30 days', async () => {
    const room = rooms[0]!.key;
    const old = (await env.as(minh).post(path(rooms[1]!.key), { body: 'Tin cũ' })).body;
    env.clock.set('2026-09-27T02:00:00+07:00'); // the night ended 2026-09-20 02:00: seven days and a minute later is closed
    env.clock.advance(60_000);
    const closed = await env.as(minh).post(path(room), { body: 'Còn ai không?' });
    assert.equal(closed.body.error.code, 'chat_closed');
    assert.equal((await env.as().get(path(room))).body.open, false);
    assert.equal((await env.as(minh).post(path(rooms[1]!.key), { body: 'Phòng techno vẫn mở' })).status, 201);

    env.clock.set('2026-10-20T10:00:00+07:00');
    await jobs.pruneChat(env.ctx);
    assert.equal(await one(env.ctx.db, 'select 1 from chat_messages where id = $1', [old.id]), null);
    assert.ok(await one(env.ctx.db, `select 1 from chat_messages where body = 'Phòng techno vẫn mở'`), 'a message under 30 days stays');
  });
});
