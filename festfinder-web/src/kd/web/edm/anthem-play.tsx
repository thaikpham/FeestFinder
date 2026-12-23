'use client';
/**
 * The one part of a classic with a script (anthem.tsx and sound-map.tsx draw the rest on the server): a
 * button that plays the record's 30-second preview from Apple Music in place (owner, 2026-12-23: only
 * the sound, no player opens and nothing on the page moves); a second press stops it. While it plays, the
 * record's page on Apple Music is one link beside it (`credit`), as Apple asks of its previews. Nothing
 * loads before play, and one plays at a time on a page.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { FF } from '@/runtime/ff';
import { useKd } from '../../runtime';

/** Starting one classic stops the others. */
let stopOther: (() => void) | null = null;

export function AnthemPlay({ src, surface, className, credit, children }: {
  src: string; surface: string; className: string; credit?: ReactNode; children: ReactNode;
}) {
  const kd = useKd();
  const [on, setOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  // Leaving the page ends the sound with it.
  useEffect(() => () => stop.current?.(), []);
  const press = () => {
    if (stop.current) { stop.current(); return; }
    stopOther?.();
    const audio = new Audio(src);
    const end = () => {
      audio.onended = audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      stop.current = null;
      if (stopOther === end) stopOther = null;
      setOn(false);
    };
    const fail = () => { if (stop.current !== end) return; end(); kd.toast(FF.errorText(null, kd.lang)); };
    stop.current = stopOther = end;
    audio.onended = end;
    audio.onerror = fail;
    setOn(true);
    // Inside the tap, or an iPhone refuses it.
    audio.play().catch(fail);
    FF.track('mix_play', { kind: 'apple', surface });
  };
  return (
    <>
      <button type="button" onClick={press} aria-pressed={on} className={className}>{children}</button>
      {on ? credit : null}
    </>
  );
}
