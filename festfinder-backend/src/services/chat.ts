/**
 * The event page's chat (owner, 2026-12-11): two rooms under every event page, the night's own
 * ("event:<id>") and its style's ("style:<key>", the event's first style, shared by every page of
 * that style). Anyone reads; a signed-in person writes (requireWriter); the text rules are the
 * discussion's (checkPostText: no phone numbers, links or ticket trading, except for the night's
 * team); three reports hide a message until the team decides. A night's room closes 7 days after
 * the night ends; every message is deleted 30 days after it was sent (pruneChat).
 */
import type { Queryable } from '../db/index.ts';
import { many, one } from '../db/index.ts';
import { badRequest, conflict, notFound, tooMany } from '../lib/errors.ts';
import { L, type Localized } from '../lib/i18n.ts';
import { initialsOf } from '../lib/contact.ts';
import { isStyle, styleByKey } from '../lib/styles.ts';
import { isUuid } from '../http/sql.ts';
import { checkPostText, isEventTeam } from './community.ts';
import { notifyAdmins } from './notify.ts';

export const CHAT_MAX = 500;
/** Messages one person may send in a minute, every room together. */
export const CHAT_PER_MINUTE = 8;
export const CHAT_HIDE_AFTER = 3;
/** How long a night's room stays open after the night ends, and how long any message is kept. */
export const ROOM_OPEN_AFTER_MS = 7 * 86_400_000;
export const CHAT_KEEP_MS = 30 * 86_400_000;
export const CHAT_REPORT_CODES = ['spam', 'scalping', 'abuse', 'drugs', 'personal', 'other'] as const;

export type RoomKind = 'event' | 'style';
export interface Room { key: string; kind: RoomKind; label: Localized; open: boolean; eventId: string | null }

type EventRow = { id: string; styles: string[] | null; ends_at: Date | string | null; starts_at: Date | string };

const endOf = (ev: EventRow) => new Date(ev.ends_at ?? ev.starts_at);
export const styleRoomOf = (ev: { styles: string[] | null }) => `style:${ev.styles?.find(isStyle) ?? 'edm'}`;

/** The two rooms an event page shows. */
export function roomsFor(ev: EventRow, now: Date): Room[] {
  const styleKey = styleRoomOf(ev).slice(6);
  return [
    { key: `event:${ev.id}`, kind: 'event', label: L('This night', 'Đêm này'), open: now.getTime() <= endOf(ev).getTime() + ROOM_OPEN_AFTER_MS, eventId: ev.id },
    { key: `style:${styleKey}`, kind: 'style', label: styleByKey(styleKey)?.label ?? L('EDM', 'EDM'), open: true, eventId: null },
  ];
}

/** A room's key, checked against what exists: a live night that is not held, or a known style. Throws 404 otherwise. */
export async function resolveRoom(q: Queryable, key: string, now: Date): Promise<Room> {
  const m = /^(event|style):(.+)$/.exec(key);
  if (m?.[1] === 'style' && isStyle(m[2]!)) {
    return { key, kind: 'style', label: styleByKey(m[2]!)!.label, open: true, eventId: null };
  }
  if (m?.[1] === 'event' && isUuid(m[2]!)) {
    const ev = await one<EventRow & { status: string; held_for_reports: boolean }>(q,
      'select id, styles, starts_at, ends_at, status, held_for_reports from events where id = $1', [m[2]]);
    if (ev && ev.status === 'live' && !ev.held_for_reports) return roomsFor(ev, now)[0]!;
  }
  throw notFound(L('No such chat room', 'Không có phòng chat này'));
}

const COLUMNS = `m.id, m.seq, m.room, m.user_id, m.body, m.status, m.created_at, u.name as author_name, u.photo_url as author_photo`;

function shape(r: any, viewerId: string | null) {
  const name = (r.author_name as string | null)?.trim() || null;
  return {
    id: r.id as string, seq: Number(r.seq), body: r.body as string, createdAt: r.created_at,
    author: { id: r.user_id as string, name, initials: name ? initialsOf(name) : 'FF', photoUrl: (r.author_photo as string | null) ?? null },
    mine: !!viewerId && r.user_id === viewerId,
    // Only the sender sees their own hidden message, marked as such.
    hidden: r.status === 'hidden',
  };
}
export type ChatMessage = ReturnType<typeof shape>;

/** A room's messages in order: after a seq (what is new), before one (older), or the latest. */
export async function listMessages(q: Queryable, room: string, viewerId: string | null, o: { after?: number; before?: number; limit: number }) {
  const params: unknown[] = [room, viewerId, o.limit];
  let where = `m.room = $1 and (m.status = 'visible' or (m.status = 'hidden' and m.user_id = $2))`;
  let order = 'desc';
  if (o.after != null) { params.push(o.after); where += ` and m.seq > $${params.length}`; order = 'asc'; }
  else if (o.before != null) { params.push(o.before); where += ` and m.seq < $${params.length}`; }
  const rows = await many<any>(q, `select ${COLUMNS} from chat_messages m join users u on u.id = m.user_id where ${where} order by m.seq ${order} limit $3`, params);
  if (order === 'desc') rows.reverse();
  const items = rows.map((r) => shape(r, viewerId));
  // Where the next "?after=" starts: the newest seq in the room the viewer may see, even when nothing came.
  const top = await one<{ seq: string | null }>(q, 'select max(seq) as seq from chat_messages where room = $1', [room]);
  return { items, last: top?.seq != null ? Number(top.seq) : 0, more: o.after == null && rows.length === o.limit };
}

export async function sendMessage(q: Queryable, room: Room, user: { id: string; role: string }, text: string, now: Date) {
  if (!room.open) throw conflict('chat_closed', L('This chat has closed', 'Phòng chat đã đóng'));
  if (text.length > CHAT_MAX) throw badRequest('chat_too_long', L(`Keep it under ${CHAT_MAX} characters`, `Tối đa ${CHAT_MAX} ký tự`));
  const team = room.eventId ? await isEventTeam(q, room.eventId, user) : user.role === 'admin';
  const body = checkPostText(text, team);
  if (!team) {
    const recent = await one<{ n: number }>(q, 'select count(*)::int as n from chat_messages where user_id = $1 and created_at > $2', [user.id, new Date(now.getTime() - 60_000)]);
    if (recent!.n >= CHAT_PER_MINUTE) throw tooMany('chat_too_fast', L('You are sending fast — wait a moment', 'Bạn gửi hơi nhanh — chờ một chút'));
  }
  const row = await one<any>(q,
    `with m as (insert into chat_messages (room, user_id, body, created_at) values ($1,$2,$3,$4) returning *)
     select ${COLUMNS} from m join users u on u.id = m.user_id`, [room.key, user.id, body, now]);
  return shape(row, user.id);
}

/** Its sender takes a message down; so does the team. */
export async function removeMessage(q: Queryable, id: string, user: { id: string; role: string }, now: Date) {
  const msg = await one<{ user_id: string; room: string }>(q, `select user_id, room from chat_messages where id = $1 and status <> 'removed'`, [id]);
  if (!msg) throw notFound();
  const admin = user.role === 'admin';
  if (msg.user_id !== user.id && !admin) {
    const eventId = msg.room.startsWith('event:') ? msg.room.slice(6) : null;
    if (!eventId || !(await isEventTeam(q, eventId, user))) throw notFound();
  }
  await q.query(`update chat_messages set status = 'removed', moderated_by = $2, moderated_at = $3 where id = $1`, [id, msg.user_id === user.id ? null : user.id, now]);
  await q.query('update chat_reports set resolved_at = $2 where message_id = $1 and resolved_at is null', [id, now]);
}

export async function reportMessage(q: Queryable, id: string, userId: string, code: (typeof CHAT_REPORT_CODES)[number], now: Date) {
  const msg = await one<{ user_id: string }>(q, `select user_id from chat_messages where id = $1 and status <> 'removed'`, [id]);
  if (!msg) throw notFound();
  if (msg.user_id === userId) throw badRequest('own_message', L('That one is yours', 'Đây là tin của bạn'));
  const ins = await one(q, 'insert into chat_reports (message_id, user_id, code, created_at) values ($1,$2,$3,$4) on conflict do nothing returning 1', [id, userId, code, now]);
  if (!ins) return;
  await q.query('update chat_messages set report_count = report_count + 1 where id = $1', [id]);
  const open = await one<{ n: number }>(q, 'select count(*)::int as n from chat_reports where message_id = $1 and resolved_at is null', [id]);
  if (open!.n < CHAT_HIDE_AFTER) return;
  const hidden = await one(q, `update chat_messages set status = 'hidden' where id = $1 and status = 'visible' returning 1`, [id]);
  if (hidden) {
    await notifyAdmins(q, now, {
      kind: 'review_needed', dedupeKey: `chat-hidden:${id}`,
      title: L('A chat message was hidden by reports', 'Một tin chat bị ẩn vì báo cáo'),
      body: L(`${CHAT_HIDE_AFTER} people reported it. Keep it or delete it.`, `${CHAT_HIDE_AFTER} người đã báo cáo. Giữ hoặc xoá.`),
      cta: L('Open the chat reports', 'Mở báo cáo chat'), link: { url: '/console/reports?tab=chat' },
    });
  }
}

/** The team keeps a reported message: its reports close and a hidden one shows again. */
export async function keepMessage(q: Queryable, id: string, adminId: string, now: Date) {
  const row = await one(q, `update chat_messages set status = case when status = 'hidden' then 'visible' else status end, moderated_by = $2, moderated_at = $3
                             where id = $1 and status <> 'removed' returning 1`, [id, adminId, now]);
  if (!row) throw notFound();
  await q.query('update chat_reports set resolved_at = $2 where message_id = $1 and resolved_at is null', [id, now]);
}

/** Messages people reported that nobody has decided on, for the Console. */
export async function reportedMessages(q: Queryable) {
  const rows = await many<any>(q,
    `select m.id, m.room, m.body, m.status, m.report_count, m.created_at, u.id as author_id, u.name as author_name,
            e.title as event_title, e.slug as event_slug,
            (select array_agg(distinct r.code) from chat_reports r where r.message_id = m.id and r.resolved_at is null) as codes
       from chat_messages m join users u on u.id = m.user_id
       left join events e on m.room like 'event:%' and e.id::text = substr(m.room, 7)
      where m.status <> 'removed' and exists (select 1 from chat_reports r where r.message_id = m.id and r.resolved_at is null)
      order by m.report_count desc, m.created_at desc limit 100`);
  return rows.map((r) => ({
    id: r.id as string, room: r.room as string, body: r.body as string, status: r.status as string, reports: r.report_count as number,
    codes: (r.codes ?? []) as string[], createdAt: r.created_at,
    event: r.event_slug ? { title: r.event_title as string, slug: r.event_slug as string } : null,
    style: r.room.startsWith('style:') ? styleByKey(r.room.slice(6))?.label ?? null : null,
    author: { id: r.author_id as string, name: (r.author_name as string | null)?.trim() || null },
  }));
}

/** The pruneChat job: every message older than 30 days goes, with its reports. */
export async function pruneChat(q: Queryable, now: Date) {
  const gone = await many(q, 'delete from chat_messages where created_at < $1 returning 1', [new Date(now.getTime() - CHAT_KEEP_MS)]);
  return { deleted: gone.length };
}
