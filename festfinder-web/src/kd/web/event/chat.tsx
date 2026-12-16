'use client';
/**
 * The event page's chat (owner, 2026-12-11; the API's routes/chat.ts): two rooms, the night's own
 * and its style's (shared by every page of that style), in tabs. Anyone reads; writing asks for a
 * sign-in. New messages come by asking again with ?after= every 4 seconds while the box is on
 * screen and the tab is in front, every 15 once nothing has come for two minutes. Loaded by
 * ./chat-slot.tsx when the section nears the screen, so the page's first JS never carries it.
 */
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { FlagIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { fill, pick, tx, type Lang, type Pair } from '../../copy';
import { cx } from '../../cx';
import { square } from '../../img';
import { useKd } from '../../runtime';
import { Button } from '../../ui/actions';
import { TextArea } from '../../ui/forms';
import { Avatar } from '../../ui/parts';
import { WEB } from '../copy';
import { CHAT } from './copy';
import { useEvent } from './context';

type Room = { key: string; kind: 'event' | 'style'; label: Pair; open: boolean };
type Msg = { id: string; seq: number; body: string; createdAt: string; mine: boolean; hidden: boolean; author: { id: string; name: string | null; initials: string; photoUrl: string | null } };
type Page = { items: Msg[]; last: number; more: boolean; open: boolean };

const FAST = 4_000;
const SLOW = 15_000;
const QUIET = 120_000;

const roomPath = (key: string, q = '') => `/chat/${encodeURIComponent(key)}/messages${q}`;

function ago(iso: string, lang: Lang): string {
  const T = pick(WEB, lang);
  const m = Math.max(0, Math.round((FF.now().getTime() - new Date(iso).getTime()) / 60000));
  if (m < 1) return T.justNow;
  if (m < 60) return fill(T.agoMin, { n: m });
  const h = Math.round(m / 60);
  return h < 24 ? fill(T.agoHour, { n: h }) : fill(T.agoDay, { n: Math.round(h / 24) });
}

export function EventChat({ lang }: { lang: Lang }) {
  const T = pick(CHAT, lang);
  const W = pick(WEB, lang);
  const kd = useKd();
  const { ev } = useEvent();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [rules, setRules] = useState<Pair | null>(null);
  const [max, setMax] = useState(500);
  const [current, setCurrent] = useState(0);
  const [pages, setPages] = useState<Record<string, Page>>({});
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const seen = useRef(false);
  const quietSince = useRef(Date.now());
  const room = rooms[current];
  // The ticking loop reads the latest pages without restarting on every message.
  const pagesRef = useRef(pages);
  useEffect(() => { pagesRef.current = pages; }, [pages]);

  useEffect(() => {
    let live = true;
    void FF.maybe(FF.get(`/events/${ev.id}/chat`), null).then((out: { rooms: Room[]; rules: Pair; max: number } | null) => {
      if (!live || !out) return;
      setRooms(out.rooms); setRules(out.rules); setMax(out.max);
    });
    return () => { live = false; };
  }, [ev.id]);

  /** Near the bottom, the list follows what arrives; scrolled up to read, it stays. */
  const follow = useCallback((force = false) => {
    const el = list.current;
    if (!el) return;
    if (force || el.scrollHeight - el.scrollTop - el.clientHeight < 80) requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; });
  }, []);

  const load = useCallback(async (key: string) => {
    const out = await FF.maybe(FF.get(roomPath(key)), null) as Page | null;
    if (out) { setPages((p) => ({ ...p, [key]: out })); follow(true); }
  }, [follow]);

  // A room's first page when it is chosen (again when the person signs in: their own hidden messages show).
  useEffect(() => { if (room) void load(room.key); }, [room, load, kd.user]);

  // Ask again while the box is on screen and the tab in front.
  useEffect(() => {
    if (!room) return;
    const el = box.current;
    const io = el ? new IntersectionObserver(([e]) => { seen.current = !!e?.isIntersecting; }) : null;
    if (el) io!.observe(el);
    let timer: ReturnType<typeof setTimeout>;
    let stop = false;
    const tick = async () => {
      if (stop) return;
      if (seen.current && document.visibilityState === 'visible') {
        const last = pagesRef.current[room.key]?.last ?? 0;
        const out = await FF.maybe(FF.get(roomPath(room.key, `?after=${last}`)), null) as Page | null;
        if (out && !stop) {
          if (out.items.length) {
            quietSince.current = Date.now();
            setPages((p) => {
              const was = p[room.key];
              const have = new Set(was?.items.map((m) => m.id));
              const items = [...(was?.items ?? []), ...out.items.filter((m) => !have.has(m.id))];
              return { ...p, [room.key]: { items, last: out.last, more: was?.more ?? false, open: out.open } };
            });
            follow();
          } else if (out.last !== last || out.open !== pagesRef.current[room.key]?.open) {
            setPages((p) => (p[room.key] ? { ...p, [room.key]: { ...p[room.key], last: out.last, open: out.open } } : p));
          }
        }
      }
      timer = setTimeout(() => void tick(), Date.now() - quietSince.current > QUIET ? SLOW : FAST);
    };
    timer = setTimeout(() => void tick(), FAST);
    return () => { stop = true; clearTimeout(timer); io?.disconnect(); };
  }, [room, follow]);

  const older = async () => {
    if (!room) return;
    const page = pages[room.key];
    const first = page?.items[0]?.seq;
    if (!first) return;
    const out = await FF.maybe(FF.get(roomPath(room.key, `?before=${first}`)), null) as Page | null;
    if (out) setPages((p) => ({ ...p, [room.key]: { ...p[room.key], items: [...out.items, ...(p[room.key]?.items ?? [])], more: out.more } }));
  };

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!room || !body.trim() || busy) return;
    if (!kd.requireSignIn(undefined, T.signin)) return;
    setBusy(true);
    try {
      const msg = await FF.post(roomPath(room.key), { body }) as Msg;
      setBody('');
      quietSince.current = Date.now();
      setPages((p) => {
        const was = p[room.key];
        return { ...p, [room.key]: { items: [...(was?.items ?? []), msg], last: Math.max(was?.last ?? 0, msg.seq), more: was?.more ?? false, open: was?.open ?? true } };
      });
      follow(true);
    } catch (err) {
      kd.toast(FF.errorText(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); }
  };

  const act = async (run: () => Promise<unknown>, done?: string) => {
    if (!kd.requireSignIn(undefined, T.signin)) return;
    try { await run(); if (done) kd.toast(done); if (room) void load(room.key); } catch (err) { kd.toast(FF.errorText(err, lang)); }
  };

  // A tablist takes one Tab stop; the arrows, Home and End move along it and choose.
  const onTabsKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || rooms.length < 2) return;
    e.preventDefault();
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? rooms.length - 1 : (current + (e.key === 'ArrowRight' ? 1 : -1) + rooms.length) % rooms.length;
    setCurrent(n);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[n]?.focus();
  };

  const page = room ? pages[room.key] : undefined;
  const open = page?.open ?? room?.open ?? true;
  return (
    <div ref={box} className="kd-card flex h-120 flex-col overflow-hidden">
      <div role="tablist" aria-label={T.rooms} className="kd-tabs shrink-0 px-2" onKeyDown={onTabsKey}>
        {rooms.map((r, i) => (
          <button key={r.key} type="button" role="tab" id={`chat-tab-${i}`} aria-controls="chat-panel" aria-selected={i === current} tabIndex={i === current ? 0 : -1} className="kd-tab" onClick={() => setCurrent(i)}>
            {tx(r.label, lang)}
          </button>
        ))}
      </div>
      <div id="chat-panel" role="tabpanel" aria-labelledby={`chat-tab-${current}`} className="flex min-h-0 flex-1 flex-col">
        <ol ref={list} aria-live="polite" aria-relevant="additions" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
          {page?.more ? <li className="self-center"><button type="button" className="kd-more kd-hit" onClick={() => void older()}>{T.older}</button></li> : null}
          {page && !page.items.length ? <li className="kd-s m-auto">{T.empty}</li> : null}
          {page?.items.map((m) => (
            <li key={m.id} className={cx('group flex gap-3', m.hidden && 'opacity-60')}>
              <Avatar name={m.author.name || W.discMember} src={m.author.photoUrl} size={32} fit={square(32)} />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="kd-s flex flex-wrap items-baseline gap-x-2">
                  <span className="kd-hs text-fg-1">{m.mine ? T.you : m.author.name || W.discMember}</span>
                  <time dateTime={m.createdAt}>{ago(m.createdAt, lang)}</time>
                  {m.hidden ? <span>{T.hidden}</span> : null}
                </p>
                <p className="kd-t whitespace-pre-line break-words text-fg-1">{m.body}</p>
              </div>
              {kd.user ? (
                m.mine ? (
                  <button type="button" className="kd-tap shrink-0 self-start text-fg-3 hover:text-fg-1" aria-label={T.remove} onClick={() => void act(() => FF.del('/chat/messages/' + m.id))}>
                    <TrashIcon size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" className="kd-tap shrink-0 self-start text-fg-3 hover:text-fg-1" aria-label={T.report}
                    onClick={() => void act(async () => kd.toast(FF.text(((await FF.post('/chat/messages/' + m.id + '/reports', { code: 'other' })) as { message?: unknown }).message, lang)))}>
                    <FlagIcon size={16} aria-hidden="true" />
                  </button>
                )
              ) : null}
            </li>
          ))}
        </ol>
        <div className="flex shrink-0 flex-col gap-2 border-t border-line-1 p-3">
          {!open ? (
            <p className="kd-s">{T.closed}</p>
          ) : kd.user ? (
            <form onSubmit={(e) => void send(e)} className="flex items-end gap-2">
              <TextArea rows={1} maxLength={max} placeholder={T.placeholder} aria-label={T.placeholder} value={body} boxClass="flex-1"
                onChange={(e) => setBody(e.target.value)} onKeyDown={onKeyDown} />
              <Button type="submit" disabled={!body.trim() || busy}>{T.send}</Button>
            </form>
          ) : (
            <Button className="self-start" onClick={() => kd.requireSignIn(undefined, T.signin)}>{T.signin}</Button>
          )}
          {rules ? (
            <div className="flex flex-col gap-1">
              <button type="button" className="kd-more kd-hit self-start" aria-expanded={showRules} onClick={() => setShowRules((r) => !r)}>{T.rules}</button>
              {showRules ? <p className="kd-s">{tx(rules, lang)}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
