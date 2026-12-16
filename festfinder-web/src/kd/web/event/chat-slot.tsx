'use client';
/**
 * Where the event page's chat goes (./chat.tsx): a box of the chat's own height from the server's
 * HTML, so nothing moves, and the chat's code only once the box comes near the screen.
 */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../../copy';

const Holding = () => <div className="kd-card h-120" aria-hidden="true" />;
const EventChat = dynamic(() => import('./chat').then((m) => m.EventChat), { ssr: false, loading: Holding });

export function ChatSlot({ lang }: { lang: Lang }) {
  const at = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = at.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={at}>{near ? <EventChat lang={lang} /> : <Holding />}</div>;
}
