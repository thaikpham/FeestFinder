/**
 * The sound of the course (owner, 2026-12-23): one bar of a branch (festfinder-backend lib/beats.ts)
 * played round and round on the browser's own Web Audio. No file, no sample, nobody's record. Loaded at
 * the first press (use-beat.ts), which also makes the AudioContext, inside the tap as an iPhone asks.
 */
import type { Beat, Lane, Part } from './data';

export interface Playing { stop: () => void; mute: (part: Part, off: boolean) => void }

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** The semitones of a chord over its root: minor, minor seventh. */
const TRIAD = [0, 3, 7];
const SEVENTH = [0, 3, 7, 10];

let noise: AudioBuffer | null = null;
function noiseOf(ctx: BaseAudioContext): AudioBuffer {
  if (noise?.sampleRate === ctx.sampleRate) return noise;
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}
const curves = new Map<number, Float32Array<ArrayBuffer>>();
function curveOf(amount: number) {
  const had = curves.get(amount);
  if (had) return had;
  const c = new Float32Array(1024);
  for (let i = 0; i < c.length; i++) { const x = (i / (c.length - 1)) * 2 - 1; c[i] = Math.tanh(x * amount) / Math.tanh(amount); }
  curves.set(amount, c);
  return c;
}

/** Puts one part's notes on the clock. `len` is the time to the part's next note. */
export function voice(ctx: BaseAudioContext, out: AudioNode, lane: Lane, root: number, char: string, t: number, sixteenth: number, len: number) {
  const env = (peak: number, attack: number, hold: number, release: number, to: AudioNode = out) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + Math.max(attack, hold));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack, hold) + release);
    g.connect(to);
    return { g, end: t + Math.max(attack, hold) + release + 0.02 };
  };
  const osc = (type: OscillatorType, f: number, to: AudioNode, end: number, detune = 0) => {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    o.connect(to); o.start(t); o.stop(end);
    return o;
  };
  const filter = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => {
    const x = ctx.createBiquadFilter();
    x.type = type; x.frequency.setValueAtTime(f, t); x.Q.value = q; x.connect(to);
    return x;
  };
  const drive = (amount: number, to: AudioNode) => {
    const s = ctx.createWaveShaper();
    s.curve = curveOf(amount); s.connect(to);
    return s;
  };
  const hiss = (to: AudioNode, end: number) => {
    const n = ctx.createBufferSource();
    n.buffer = noiseOf(ctx); n.loop = true; n.connect(to); n.start(t, Math.random() * 0.5); n.stop(end);
  };

  if (lane.part === 'kick') {
    const [from, to, fall, decay, peak, dirt] = { soft: [105, 44, 0.05, 0.24, 0.62, 0], punch: [170, 47, 0.045, 0.24, 0.9, 0], 808: [95, 40, 0.07, 0.5, 0.85, 1.4], hard: [230, 55, 0.07, 0.22, 0.62, 7], gabber: [330, 52, 0.09, 0.2, 0.62, 16] }[lane.voice] ?? [150, 48, 0.05, 0.25, 0.9, 0];
    const { g, end } = env(peak, 0.002, 0.03, decay);
    const o = osc('sine', from, dirt ? drive(dirt, g) : g, end);
    o.frequency.exponentialRampToValueAtTime(to, t + fall);
    return;
  }
  if (lane.part === 'snare') {
    if (lane.voice === 'clap') {
      const f = filter('bandpass', 1500, 0.9, out);
      for (const d of [0, 0.012, 0.024]) {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.setValueAtTime(1, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + (d > 0.02 ? 0.16 : 0.011));
        g.connect(f); hiss(g, t + d + 0.2);
      }
      return;
    }
    const n = env(0.5, 0.001, 0.01, 0.13);
    hiss(filter('highpass', 1300, 0.7, n.g), n.end);
    const b = env(0.4, 0.001, 0.01, 0.08);
    osc('triangle', 195, b.g, b.end).frequency.exponentialRampToValueAtTime(150, t + 0.06);
    return;
  }
  if (lane.part === 'hats') {
    const shaker = lane.voice === 'shaker';
    const { g, end } = env(shaker ? 0.26 : char === 'o' ? 0.3 : 0.26, shaker ? 0.012 : 0.001, 0.005, char === 'o' ? 0.15 : shaker ? 0.045 : 0.032);
    hiss(filter(shaker ? 'bandpass' : 'highpass', shaker ? 5200 : 7800, 0.8, g), end);
    return;
  }

  const note = root + parseInt(char, 16);
  if (lane.part === 'bass') {
    const f = hz(note);
    const held = Math.min(len, sixteenth * 8);
    if (lane.voice === 'sub') { const { g, end } = env(0.4, 0.008, held * 0.7, 0.12); osc('sine', f, g, end); osc('triangle', f * 2, filter('lowpass', 260, 0.7, g), end); return; }
    if (lane.voice === '808') { const { g, end } = env(0.5, 0.004, held * 0.45, 0.3); const o = osc('sine', f * 1.6, drive(2.2, g), end); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); return; }
    if (lane.voice === 'log') {
      const { g, end } = env(0.5, 0.003, 0.1, 0.32);
      const to = drive(2.4, g);
      osc('sine', f * 2.2, to, end).frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.05);
      osc('triangle', f * 3, filter('lowpass', 700, 1, g), end).frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.04);
      return;
    }
    if (lane.voice === 'rumble') { const { g, end } = env(0.42, 0.012, sixteenth * 0.5, 0.07); osc('sine', f, drive(2, g), end); return; }
    if (lane.voice === 'wobble') {
      const { g, end } = env(0.26, 0.01, held * 0.85, 0.08);
      const lp = filter('lowpass', 420, 6, g);
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = 1 / (sixteenth * (8 / 3)); depth.gain.value = 330;
      lfo.connect(depth).connect(lp.frequency); lfo.start(t); lfo.stop(end);
      osc('sawtooth', f, lp, end); osc('square', f, lp, end, 8);
      return;
    }
    if (lane.voice === 'reese') { const { g, end } = env(0.24, 0.015, held * 0.92, 0.08); const lp = filter('lowpass', 420, 1.2, g); for (const d of [-22, 0, 22]) osc('sawtooth', f, lp, end, d); return; }
    // Short, plucked basses: a saw whose filter falls shut.
    const [open, shut, res, hold, peak] = { octave: [1100, 320, 2, 0.6, 0.34], pluck: [1300, 220, 3, 1.1, 0.42], roll: [900, 260, 5, 0.55, 0.42], reverse: [620, 240, 2, 1.4, 0.5] }[lane.voice] ?? [900, 260, 2, 1, 0.4];
    const { g, end } = env(peak, lane.voice === 'reverse' ? 0.02 : 0.004, sixteenth * hold, 0.05);
    const lp = filter('lowpass', open, res, lane.voice === 'reverse' ? drive(3, g) : g);
    lp.frequency.exponentialRampToValueAtTime(shut, t + sixteenth * hold);
    osc('sawtooth', f, lp, end); osc('sine', f, g, end);
    return;
  }

  const f = hz(note + 24);
  const held = Math.min(len, sixteenth * 16);
  const chord = (semis: number[], make: (f: number) => void) => { for (const s of semis) make(f * 2 ** (s / 12)); };
  if (lane.voice === 'pad') { const { g, end } = env(0.055, held * 0.25, held * 0.75, 0.4); const lp = filter('lowpass', 1100, 0.7, g); chord(TRIAD, (x) => { osc('sawtooth', x, lp, end, -7); osc('sawtooth', x, lp, end, 7); }); return; }
  if (lane.voice === 'keys') { const { g, end } = env(0.085, 0.004, 0.05, 0.28); chord(SEVENTH, (x) => { osc('triangle', x, g, end); osc('sine', x * 2, g, end); }); return; }
  if (lane.voice === 'saws') {
    const { g, end } = env(0.05, 0.012, Math.min(held, sixteenth * 3) * 0.8, 0.09);
    const lp = filter('lowpass', 1400, 0.8, g);
    lp.frequency.linearRampToValueAtTime(5200, t + Math.min(held, sixteenth * 3) * 0.7);
    chord(TRIAD, (x) => { for (const d of [-14, 0, 14]) osc('sawtooth', x, lp, end, d); });
    return;
  }
  if (lane.voice === 'bell') { const { g, end } = env(0.13, 0.002, 0.01, 0.34); osc('sine', f * 2, g, end); const { g: h, end: e } = env(0.05, 0.001, 0.005, 0.16); osc('sine', f * 5.4, h, e); return; }
  if (lane.voice === 'acid') { const { g, end } = env(0.13, 0.004, sixteenth * 0.7, 0.08); const lp = filter('lowpass', 3000, 13, g); lp.frequency.exponentialRampToValueAtTime(380, t + sixteenth * 1.2); osc('sawtooth', f / 2, lp, end); return; }
  if (lane.voice === 'hoover') {
    const { g, end } = env(0.12, 0.012, Math.min(held, sixteenth * 2.4) * 0.9, 0.08);
    const lp = filter('lowpass', 2600, 1.4, g);
    for (const d of [-26, 0, 26]) { const o = osc('sawtooth', f * 0.7, lp, end, d); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); }
    return;
  }
  // `arp` is short and bright, `lead` sings until its next note.
  const short = lane.voice === 'arp';
  const { g, end } = env(short ? 0.12 : 0.11, 0.005, short ? sixteenth * 0.9 : Math.min(held, sixteenth * 4) * 0.9, short ? 0.12 : 0.08);
  const lp = filter('lowpass', short ? 3200 : 3800, 1, g);
  for (const d of [-9, 9]) osc('sawtooth', short ? f * 2 : f, lp, end, d);
}

/** Steps from one note of a part to its next, round the bar. */
export function gapAfter(steps: string, i: number): number {
  for (let n = 1; n <= steps.length; n++) if (steps[(i + n) % steps.length] !== '.') return n;
  return steps.length;
}

/** Schedules a step of the bar at `t`; every second sixteenth late by the beat's swing. */
export function stepAt(ctx: BaseAudioContext, to: Map<Part, AudioNode>, beat: Beat, step: number, t: number) {
  const sixteenth = 60 / beat.bpm / 4;
  const at = t + (step % 2 ? (beat.swing ?? 0) * sixteenth : 0);
  for (const lane of beat.lanes) {
    const char = lane.steps[step];
    if (char !== '.') voice(ctx, to.get(lane.part)!, lane, beat.root, char, at, sixteenth, gapAfter(lane.steps, step) * sixteenth);
  }
}

/** The parts' faders, into one limiter so no beat is louder than the page's other sounds. */
export function mixer(ctx: BaseAudioContext, beat: Beat): { parts: Map<Part, GainNode>; out: GainNode } {
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -10; limit.ratio.value = 8; limit.attack.value = 0.003; limit.release.value = 0.12;
  const out = ctx.createGain();
  out.gain.value = 0.62;
  limit.connect(out).connect(ctx.destination);
  return { out, parts: new Map(beat.lanes.map((l) => { const g = ctx.createGain(); g.connect(limit); return [l.part, g]; })) };
}

export function playBeat(ctx: AudioContext, beat: Beat, { muted, onStep }: { muted?: ReadonlySet<Part>; onStep?: (step: number) => void } = {}): Playing {
  const { parts, out } = mixer(ctx, beat);
  const mute = (part: Part, off: boolean) => { parts.get(part)?.gain.setTargetAtTime(off ? 0 : 1, ctx.currentTime, 0.012); };
  for (const p of muted ?? []) mute(p, true);
  const sixteenth = 60 / beat.bpm / 4;
  let step = 0;
  let at = ctx.currentTime + 0.06;
  const due: { step: number; at: number }[] = [];
  // A little ahead of the clock, so a busy page never makes the beat stumble.
  const fill = () => {
    if (at < ctx.currentTime) at = ctx.currentTime + 0.02;
    while (at < ctx.currentTime + 0.18) {
      stepAt(ctx, parts, beat, step, at);
      due.push({ step, at });
      at += sixteenth;
      step = (step + 1) % 16;
    }
  };
  fill();
  const timer = setInterval(fill, 45);
  let frame = 0;
  const watch = () => {
    let now: number | null = null;
    while (due.length && due[0].at <= ctx.currentTime) now = due.shift()!.step;
    if (now !== null) onStep?.(now);
    frame = requestAnimationFrame(watch);
  };
  if (onStep) watch();
  return {
    mute,
    stop: () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      setTimeout(() => out.disconnect(), 120);
    },
  };
}
