import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setup, type TestEnv } from './helpers.ts';
import { one } from '../src/db/index.ts';
import { splitSql } from '../src/db/migrate.ts';
import { slugify } from '../src/lib/contact.ts';

/** Event slugs: a draft follows its title, a public listing keeps its slug, and a placeholder one is renamed with a redirect. */
describe('event slugs', () => {
  let env: TestEnv;
  let admin: string;
  let organizer: string;
  before(async () => {
    env = await setup();
    admin = await env.admin();
    organizer = await env.organizer();
  });
  after(async () => { await env.close(); });

  const slugOf = async (id: string) => (await one<{ slug: string }>(env.ctx.db, 'select slug from events where id = $1', [id]))?.slug;
  /** A public listing (live, shown) that is not on a placeholder slug. */
  const publicEvent = () => one<{ id: string; slug: string }>(env.ctx.db,
    `select id, slug from events where status = 'live' and not held_for_reports and published_at is not null
      and slug not like 'untitled-event%' order by id limit 1`, []);
  const md4 = (id: string) => createHash('md5').update(id).digest('hex').slice(0, 4);
  const fix073 = splitSql(readFileSync(new URL('../src/db/migrations/073_fix_untitled_event_slugs.sql', import.meta.url), 'utf8'));

  /** Puts a public listing on the placeholder slug with a title, then runs migration 073 over it, as a boot does. */
  async function runFix(id: string, title: string) {
    await env.ctx.db.query('delete from event_slug_history where event_id = $1', [id]);
    await env.ctx.db.query(`update events set slug = 'untitled-event-zz11', title = $2 where id = $1`, [id, title]);
    await env.ctx.db.tx(async (q) => { for (const s of fix073) await q.query(s); });
    return slugOf(id);
  }

  it('gives a draft its title\'s slug, and follows the title until it is published', async () => {
    const draft = await env.as(organizer).post('/organizer/events', { title: 'Đêm Nhạc Điện Tử' });
    assert.equal(draft.status, 201, JSON.stringify(draft.body));
    const id: string = draft.body.id;
    const first = await slugOf(id) ?? '';
    assert.match(first, /^dem-nhac-dien-tu-[a-z0-9]{4}$/);

    const same = await env.as(organizer).patch(`/organizer/events/${id}`, { title: 'Đêm Nhạc Điện Tử' });
    assert.equal(same.status, 200, JSON.stringify(same.body));
    assert.equal(await slugOf(id), first, 'the same words keep the slug');

    const renamed = await env.as(organizer).patch(`/organizer/events/${id}`, { title: 'Second Night' });
    assert.equal(renamed.status, 200, JSON.stringify(renamed.body));
    assert.match(await slugOf(id) ?? '', /^second-night-[a-z0-9]{4}$/);
  });

  it('keeps the slug of a public listing when its title changes, and leaves no history row', async () => {
    const ev = await publicEvent();
    assert.ok(ev, 'the seed has a public listing');
    const r = await env.as(admin).patch(`/admin/events/${ev.id}`, { title: 'Renamed Live Night' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(await slugOf(ev.id), ev.slug);
    const history = await one<{ n: number }>(env.ctx.db, 'select count(*)::int as n from event_slug_history where event_id = $1', [ev.id]);
    assert.equal(history?.n, 0);
  });

  it('renames a public untitled slug on its next title, and the old address redirects to the new one', async () => {
    const ev = await publicEvent();
    assert.ok(ev, 'the seed has a public listing');
    await env.ctx.db.query(`update events set slug = 'untitled-event-zz11' where id = $1`, [ev.id]);
    const r = await env.as(admin).patch(`/admin/events/${ev.id}`, { title: 'Ravolution Lost Night' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    const slug = (await slugOf(ev.id)) ?? '';
    assert.match(slug, /^ravolution-lost-night-[a-z0-9]{4}$/);
    const moved = await one<{ event_id: string }>(env.ctx.db, 'select event_id from event_slug_history where slug = $1', ['untitled-event-zz11']);
    assert.equal(moved?.event_id, ev.id);

    const page = await env.as().get('/events/untitled-event-zz11?lang=en');
    assert.equal(page.status, 301, JSON.stringify(page.body));
    assert.equal(page.headers.location, `/events/${slug}?lang=en`);
    assert.equal((await env.as().get(`/events/${slug}?lang=en`)).status, 200);
    const seo = await env.as().get('/seo/events/untitled-event-zz11?lang=en');
    assert.equal(seo.status, 301, JSON.stringify(seo.body));
    assert.equal(seo.headers.location, `/seo/events/${slug}?lang=en`);
  });

  it('the data fix names a public untitled slug from its title once: a second run changes nothing', async () => {
    const ev = await publicEvent();
    assert.ok(ev, 'the seed has a public listing');
    const expected = `dem-nhac-dien-tu-moi-${md4(ev.id)}`;
    assert.equal(await runFix(ev.id, 'Đêm Nhạc Điện Tử Mới'), expected);
    await env.ctx.db.tx(async (q) => { for (const s of fix073) await q.query(s); });
    assert.equal(await slugOf(ev.id), expected, 'a second run keeps it');
    const history = await one<{ n: number }>(env.ctx.db, 'select count(*)::int as n from event_slug_history where event_id = $1', [ev.id]);
    assert.equal(history?.n, 1);
  });

  it('the data fix names a slug the way the API names a new one, for every kind of title', async () => {
    const ev = await publicEvent();
    assert.ok(ev, 'the seed has a public listing');
    const titles = [
      'EDC Thailand', 'Đêm Nhạc Điện Tử', 'Ấn Độ Tết 2027 — Đêm', 'é̂', 'İstanbul Night', 'ǰ jam', 'ß Ø Kelvin K',
      '  Trùm  Đêm!!  ', '!!!', '🎧🎶', 'คืนดนตรี', 'ナイトパーティー', 'Mr.Kitty & the Ø', 'Untitled event', 'untitled event',
      `${'a'.repeat(59)} tail-here`, 'Đêm nhạc điện tử cực kỳ dài với nhiều nghệ sĩ khách mời từ khắp nơi trên thế giới',
    ];
    for (const title of titles) {
      const words = slugify(title.trim() || 'Untitled event') || 'event';
      const expected: string = words === 'untitled-event' ? 'untitled-event-zz11' : `${words}-${md4(ev.id)}`;
      assert.equal(await runFix(ev.id, title), expected, JSON.stringify(title));
    }
  });
});
