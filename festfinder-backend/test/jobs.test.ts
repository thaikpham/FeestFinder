import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setup, type TestEnv } from './helpers.ts';
import { jobs, withJobLock } from '../src/jobs.ts';
import { many, one } from '../src/db/index.ts';
import { atVn } from '../src/lib/time.ts';

describe('background jobs', () => {
  let env: TestEnv;
  before(async () => { env = await setup(); });
  after(async () => { await env.close(); });

  it('sends a scheduled announcement when its time comes', async () => {
    const pending = await one<any>(env.ctx.db, `select id, reach from announcements where status = 'scheduled'`);
    assert.ok(pending, 'the VIP last call is scheduled for 18 Sep');
    assert.equal(await jobs.sendScheduledAnnouncements(env.ctx), 0);
    env.clock.set('2026-09-18T10:00:30+07:00');
    assert.equal(await jobs.sendScheduledAnnouncements(env.ctx), 1);
    const sent = await one<any>(env.ctx.db, 'select status, sent_at from announcements where id = $1', [pending.id]);
    assert.equal(sent.status, 'sent');
    const notices = await one<any>(env.ctx.db, `select count(*)::int as n from notifications where dedupe_key = $1`, [`announcement:${pending.id}`]);
    assert.ok(notices.n > 0);
  });

  it('delivers the outbox, holding non-urgent messages through quiet hours', async () => {
    env.clock.set('2026-09-14T23:30:00+07:00');
    const user = await one<any>(env.ctx.db, `select id from users where email = 'minh@example.com'`);
    await env.ctx.db.query(`insert into devices (token, user_id, platform) values ('test-device-token-1', $1, 'ios')`, [user.id]);
    const { notifyUser } = await import('../src/services/notify.ts');
    await env.ctx.db.tx((q) => notifyUser(q, env.clock.now(), {
      userId: user.id, topic: 'saved', kind: 'test', title: { en: 'Night', vi: 'Đêm' }, body: { en: 'b', vi: 'b' },
    }));
    const queued = await one<any>(env.ctx.db, `select not_before from outbox where address = 'test-device-token-1'`);
    assert.equal(new Date(queued.not_before).toISOString(), atVn('2026-09-15', '08:00').toISOString());
    const early = await jobs.deliverOutbox(env.ctx);
    assert.ok(!env.transport.sent.some((m) => m.address === 'test-device-token-1'));
    env.clock.set('2026-09-15T08:00:01+07:00');
    await jobs.deliverOutbox(env.ctx);
    assert.ok(env.transport.sent.some((m) => m.address === 'test-device-token-1'));
    assert.ok(early.sent >= 0);
  });

  it('retries failed deliveries with backoff', async () => {
    const failing = { send: async () => { throw new Error('provider down'); } };
    const user = await one<any>(env.ctx.db, `select id from users where email = 'minh@example.com'`);
    const { enqueue } = await import('../src/services/notify.ts');
    await enqueue(env.ctx.db, user.id, 'email', 'minh@example.com', 'retry-test', { lang: 'en' }, env.clock.now());
    const { deliverDue } = await import('../src/services/messaging.ts');
    const r = await deliverDue(env.ctx.db, env.clock, failing);
    assert.ok(r.failed >= 1);
    const row = await one<any>(env.ctx.db, `select status, attempts, not_before, error from outbox where template = 'retry-test'`);
    assert.equal(row.status, 'pending');
    assert.equal(row.attempts, 1);
    assert.equal(row.error, 'provider down');
    assert.ok(new Date(row.not_before) > env.clock.now());
  });

  it('forgets a browser subscription the push service says is gone, and stops retrying', async () => {
    const { RoutingTransport, WebPushTransport, ConsoleTransport, deliverDue } = await import('../src/services/messaging.ts');
    const user = await one<any>(env.ctx.db, `select id from users where email = 'minh@example.com'`);
    const token = JSON.stringify({ endpoint: 'https://push.example/sub/gone', keys: { p256dh: 'x', auth: 'y' } });
    await env.ctx.db.query(`insert into devices (token, user_id, platform) values ($1, $2, 'web')`, [token, user.id]);
    const calls: string[] = [];
    const push = new WebPushTransport(
      { publicKey: 'pub', privateKey: 'priv', subject: 'mailto:t@example.com' },
      async (t) => { await env.ctx.db.query('delete from devices where token = $1', [t]); },
      { sendNotification: async (_sub: any, body: any) => { calls.push(body); throw Object.assign(new Error('Gone'), { statusCode: 410 }); } } as any,
    );
    const fallback = new ConsoleTransport(() => {});
    const transport = new RoutingTransport({ webPush: push, fallback });
    const { enqueue } = await import('../src/services/notify.ts');
    await enqueue(env.ctx.db, user.id, 'push', token, 'gone-test',
      { lang: 'vi', title: { en: 'Doors open', vi: 'Mở cửa' }, body: { en: 'b', vi: 'Vào thôi' }, link: { screen: 'event', eventId: env.ids.event.ravo } }, env.clock.now());
    await enqueue(env.ctx.db, user.id, 'push', 'native-device-token-2', 'native-test', { lang: 'vi' }, env.clock.now());
    await deliverDue(env.ctx.db, env.clock, transport);
    assert.deepEqual(JSON.parse(calls[0]), { title: "Mở cửa", body: "Vào thôi", url: `/e/${env.ids.event.ravo}`, tag: "gone-test" });
    const row = await one<any>(env.ctx.db, `select status, attempts from outbox where template = 'gone-test'`);
    assert.equal(row.status, 'failed');
    assert.equal(row.attempts, 1);
    assert.equal((await many(env.ctx.db, 'select 1 from devices where token = $1', [token])).length, 0);
    // Native tokens are not browser subscriptions; with no webhook they are only logged.
    assert.ok(fallback.sent.some((m) => m.address === 'native-device-token-2'));
  });

  it('closes old appeals', async () => {
    env.clock.set('2026-09-30T00:00:00+07:00');
    assert.ok(await jobs.expireAppeals(env.ctx) >= 1);
  });

  it('reminds people a day before a saved event and 15 minutes before a picked set', async () => {
    env.clock.set('2026-09-18T18:30:00+07:00');
    const sent = await jobs.reminders(env.ctx);
    assert.ok(sent > 0);
    const user = await one<any>(env.ctx.db, `select id from users where email = 'minh@example.com'`);
    const saved = await many<any>(env.ctx.db, `select dedupe_key from notifications where user_id = $1 and kind = 'saved_reminder'`, [user.id]);
    assert.ok(saved.some((n) => n.dedupe_key === `saved-reminder:${env.ids.event.ravo}`));
    assert.equal(await jobs.reminders(env.ctx) >= 0, true);
    const again = await many<any>(env.ctx.db, `select 1 from notifications where user_id = $1 and dedupe_key = $2`, [user.id, `saved-reminder:${env.ids.event.ravo}`]);
    assert.equal(again.length, 1, 'no duplicate reminder');

    env.clock.set('2026-09-19T17:50:00+07:00');
    await jobs.reminders(env.ctx);
    const set = await many<any>(env.ctx.db, `select title from notifications where user_id = $1 and kind = 'set_reminder'`, [user.id]);
    assert.deepEqual(set.map((s) => s.title.en), ['DJ Mie at 18:00']);
  });

  it('a saved night’s reminder says the day it is read on, and is never written in quiet hours', async () => {
    const user = await one<any>(env.ctx.db, `select id from users where email = 'minh@example.com'`);
    const token = 'reminder-day-device';
    await env.ctx.db.query(`insert into devices (token, user_id, platform) values ($1, $2, 'ios')`, [token, user.id]);
    /** The demo festival moved to these times, saved, with no reminder yet. */
    const night = async (starts: string, city = 'ho-chi-minh') => {
      await env.ctx.db.query(`update events set starts_at = $2, ends_at = $2::timestamptz + interval '6 hours', city = $3 where id = $1`, [env.ids.event.ravo, starts, city]);
      await env.ctx.db.query('insert into saves (user_id, event_id) values ($1, $2) on conflict do nothing', [user.id, env.ids.event.ravo]);
      await env.ctx.db.query('delete from notifications where user_id = $1 and dedupe_key = $2', [user.id, `saved-reminder:${env.ids.event.ravo}`]);
      await env.ctx.db.query('delete from outbox where address = $1', [token]);
    };
    const told = async (at: string) => {
      env.clock.set(at);
      await jobs.reminders(env.ctx);
      const row = await one<any>(env.ctx.db, 'select title from notifications where user_id = $1 and dedupe_key = $2', [user.id, `saved-reminder:${env.ids.event.ravo}`]);
      const push = await one<any>(env.ctx.db, `select payload, not_before from outbox where address = $1 and template = 'saved_reminder'`, [token]);
      assert.equal(!!push, !!row, 'the row in the app and the push go together');
      if (push) {
        assert.equal(push.payload.title.vi, row.title.vi);
        assert.ok(new Date(push.not_before) <= env.clock.now(), 'the push leaves at once, on the day it names');
      }
      return row ? [row.title.en.split(':')[0], row.title.vi.split(':')[0]] : null;
    };

    // The evening before, then the same day (someone who saved it that afternoon).
    await night('2026-10-10T20:00:00+07:00');
    assert.deepEqual(await told('2026-10-09T20:30:00+07:00'), ['Tomorrow', 'Ngày mai']);
    await night('2026-10-10T20:00:00+07:00');
    assert.deepEqual(await told('2026-10-10T17:00:00+07:00'), ['Today', 'Hôm nay']);
    // Doors at 23:00: a day out is inside quiet hours, so it waits for the morning and says "Today".
    await night('2026-10-10T23:00:00+07:00');
    assert.equal(await told('2026-10-09T23:00:00+07:00'), null);
    assert.equal(await told('2026-10-10T07:59:00+07:00'), null);
    assert.deepEqual(await told('2026-10-10T08:00:00+07:00'), ['Today', 'Hôm nay']);
    // The day is the city's: at 22:30 in Vietnam it is already the 10th in Tokyo.
    await night('2026-10-10T21:00:00+09:00', 'tokyo');
    assert.deepEqual(await told('2026-10-09T22:30:00+07:00'), ['Today', 'Hôm nay']);
  });

  it('lets only one instance run a job at a time', async () => {
    let release!: () => void;
    const held = new Promise<void>((r) => { release = r; });
    let runs = 0;
    const first = withJobLock(env.ctx, 'lock-test', async () => { runs++; await held; return 'first'; });
    // Give the first run a moment to take the lock before the second asks for it.
    await new Promise((r) => setTimeout(r, 50));
    const second = await withJobLock(env.ctx, 'lock-test', async () => { runs++; return 'second'; });
    if (env.ctx.db.kind === 'postgres') {
      // Two API instances on one database: the second sees the lock and skips this tick.
      assert.equal(second, 'locked');
    } else {
      // PGlite is in-process, so there is never a second instance to guard against.
      assert.equal(second, 'second');
    }
    release();
    assert.equal(await first, 'first');
    assert.equal(runs, env.ctx.db.kind === 'postgres' ? 1 : 2);
    // Released with its transaction, so the next tick runs.
    assert.equal(await withJobLock(env.ctx, 'lock-test', async () => 'next'), 'next');
  });
});
