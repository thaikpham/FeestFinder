'use client';
/**
 * The one part of a classic with a script (anthem.tsx draws the rest on the server): a button that
 * opens YouTube's privacy-enhanced player, in its own place (`swap`, the branch page's tile) or under
 * it (the tree's line and the sound map's points, where a second press closes it). One plays at a time on a page.
 */
import { useEffect, useId, useState, type ReactNode } from 'react';
import { FF } from '@/runtime/ff';

/** Starting one classic tells the others. */
const NOW = 'ff:anthem';

export function AnthemPlay({ id, name, surface, swap, className, frame, after, children }: {
  id: string; name: string; surface: string; swap?: boolean; className: string; /** Where the player goes, when not in the flow. */ frame?: string; after?: ReactNode; children: ReactNode;
}) {
  const me = useId();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const other = (e: Event) => { if ((e as CustomEvent<string>).detail !== me) setOn(false); };
    window.addEventListener(NOW, other);
    return () => window.removeEventListener(NOW, other);
  }, [me]);
  const press = () => {
    setOn(!on);
    if (on) return;
    window.dispatchEvent(new CustomEvent(NOW, { detail: me }));
    FF.track('mix_play', { kind: 'youtube', surface });
  };
  return (
    <>
      {on && swap ? null : <button type="button" onClick={press} aria-pressed={swap ? undefined : on} className={className}>{children}</button>}
      {on ? (
        <>
          <iframe
            // Under the sound map on a phone the player opens past the screen's foot: bring it in sight.
            ref={frame ? (el) => el?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) : undefined}
            title={`YouTube: ${name}`}
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className={frame ?? 'aspect-video w-full rounded-card border-0 bg-surface-1'}
          />
          {after}
        </>
      ) : null}
    </>
  );
}
