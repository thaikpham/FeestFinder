'use client';
/**
 * Plays the course's beats for one part of a page: `on` is the beat playing, a second press on it
 * stops it. The synth loads at the first press; a page that leaves or goes out of sight goes quiet.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { FF } from '@/runtime/ff';
import { useKd } from '../../runtime';
import type { Beat, Part } from './data';
import { leaveSound, takeSound } from './one-sound';
import type { Playing } from './synth';

/** One for the page: a browser allows only a few. */
let audio: AudioContext | null = null;

export function useBeat(onStep?: (step: number | null) => void) {
  const kd = useKd();
  const [on, setOn] = useState<string | null>(null);
  const playing = useRef<Playing | null>(null);
  const turn = useRef(0);
  const step = useRef(onStep);
  useEffect(() => { step.current = onStep; });

  const stop = useCallback(() => {
    turn.current++;
    playing.current?.stop();
    playing.current = null;
    leaveSound(stop);
    setOn(null);
    step.current?.(null);
  }, []);
  useEffect(() => {
    const hidden = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hidden);
    return () => { document.removeEventListener('visibilitychange', hidden); stop(); };
  }, [stop]);

  const play = useCallback((key: string, beat: Beat, muted?: ReadonlySet<Part>) => {
    playing.current?.stop();
    playing.current = null;
    takeSound(stop);
    const mine = ++turn.current;
    setOn(key);
    const fail = () => { if (turn.current === mine) { stop(); kd.toast(FF.errorText(null, kd.lang)); } };
    try {
      // Inside the tap, or an iPhone keeps it silent; the synth may arrive after.
      audio ??= new AudioContext();
      void audio.resume();
    } catch { fail(); return; }
    const ctx = audio;
    import('./synth').then(({ playBeat }) => {
      if (turn.current === mine) playing.current = playBeat(ctx, beat, { muted, onStep: (s) => step.current?.(s) });
    }).catch(fail);
  }, [kd, stop]);

  const toggle = (key: string, beat: Beat, muted?: ReadonlySet<Part>) => { if (on === key) stop(); else play(key, beat, muted); };
  return { on, play, stop, toggle, mute: (part: Part, off: boolean) => playing.current?.mute(part, off) };
}
