/**
 * The event page's chat (owner, 2026-12-11; services/chat.ts): the rooms of an event page, a
 * room's messages (read by anyone, asked again every few seconds with ?after=), sending (signed
 * in), taking down, reporting, and the team's reported list in the Console.
 */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Ctx } from '../context.ts';
import { one } from '../db/index.ts';
import { notFound } from '../lib/errors.ts';
import { L } from '../lib/i18n.ts';
import { limit, parse, uuid } from '../lib/validate.ts';
import { isUuid } from '../http/sql.ts';
import { personId } from '../services/analytics.ts';
import { requireAdmin, requireUser, requireWriter } from '../http/guards.ts';
import {
  CHAT_MAX, CHAT_REPORT_CODES, keepMessage, listMessages, removeMessage, reportedMessages, reportMessage, resolveRoom, roomsFor, sendMessage,
} from '../services/chat.ts';

const ROOM = z.string().max(80).regex(/^(event|style):[0-9a-z-]+$/);

export default async function chatRoutes(app: FastifyInstance) {
  const ctx: Ctx = app.ctx;

  /** The rooms an event page shows, and whether the viewer may write in them. */
  app.get<{ Params: { idOrSlug: string } }>('/events/:idOrSlug/chat', async (req) => {
    const key = req.params.idOrSlug;
    const ev = await one<any>(ctx.db,
      `select id, styles, starts_at, ends_at, status, held_for_reports from events where ${isUuid(key) ? 'id' : 'slug'} = $1`, [key]);
    if (!ev || ev.status !== 'live' || ev.held_for_reports) throw notFound(L('Event not found', 'Không tìm thấy sự kiện'));
    return {
      rooms: roomsFor(ev, ctx.clock.now()).map(({ key: k, kind, label, open }) => ({ key: k, kind, label, open })),
      me: { canWrite: req.session?.user ? 'yes' : 'signin' },
      max: CHAT_MAX,
      rules: L('Be kind. No phone numbers, links or ticket trading. Three reports hide a message until the team looks.', 'Lịch sự với nhau. Không đăng số điện thoại, link hay mua bán vé. Ba báo cáo sẽ ẩn tin cho tới khi đội ngũ xem.'),
    };
  });

  app.get<{ Params: { room: string } }>('/chat/:room/messages', async (req) => {
    const room = await resolveRoom(ctx.db, parse(ROOM, req.params.room), ctx.clock.now());
    const o = parse(z.object({
      after: z.coerce.number().int().min(0).optional(),
      before: z.coerce.number().int().min(1).optional(),
      limit: limit(100, 50),
    }), req.query);
    const out = await listMessages(ctx.db, room.key, req.session?.user?.id ?? null, o);
    return { ...out, open: room.open };
  });

  app.post<{ Params: { room: string } }>('/chat/:room/messages', async (req, reply) => {
    const s = requireWriter(req);
    const room = await resolveRoom(ctx.db, parse(ROOM, req.params.room), ctx.clock.now());
    const { body } = parse(z.object({ body: z.string().max(4000) }), req.body);
    const msg = await sendMessage(ctx.db, room, s.user, body, ctx.clock.now());
    void ctx.analytics.capture('chat_sent', personId(s.user.id), { kind: room.kind });
    reply.code(201);
    return msg;
  });

  app.delete<{ Params: { id: string } }>('/chat/messages/:id', async (req) => {
    const s = requireUser(req);
    await removeMessage(ctx.db, parse(uuid, req.params.id), s.user, ctx.clock.now());
    return { ok: true };
  });

  app.post<{ Params: { id: string } }>('/chat/messages/:id/reports', async (req) => {
    const s = requireUser(req);
    const { code } = parse(z.object({ code: z.enum(CHAT_REPORT_CODES) }), req.body);
    await ctx.db.tx((q) => reportMessage(q, parse(uuid, req.params.id), s.user.id, code, ctx.clock.now()));
    return { ok: true, message: L('Thanks — we will take a look', 'Cảm ơn — chúng tôi sẽ xem xét') };
  });

  app.get('/admin/chat/reported', async (req) => {
    requireAdmin(req);
    return { items: await reportedMessages(ctx.db) };
  });

  app.post<{ Params: { id: string } }>('/admin/chat/messages/:id/keep', async (req) => {
    const s = requireAdmin(req);
    await keepMessage(ctx.db, parse(uuid, req.params.id), s.user.id, ctx.clock.now());
    return { ok: true, message: L('Kept', 'Đã giữ') };
  });

  app.post<{ Params: { id: string } }>('/admin/chat/messages/:id/delete', async (req) => {
    const s = requireAdmin(req);
    await removeMessage(ctx.db, parse(uuid, req.params.id), s.user, ctx.clock.now());
    return { ok: true, message: L('Deleted', 'Đã xoá') };
  });
}
