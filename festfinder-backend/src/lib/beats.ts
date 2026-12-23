import { BRANCHES } from './branches.ts';

/*
 * One bar of each branch of the EDM tree (the course, owner 2026-12-23): what a newcomer takes apart
 * layer by layer on the branch's page and tells from the others by ear. They are our own patterns, not
 * a record's: the page's synth plays them (festfinder-web kd/web/learn/synth.ts), so nothing loads from
 * anywhere and no artist's preview becomes a game.
 *
 * Five parts, always in this order, so two branches compare row by row. Sixteen steps to the bar, four
 * to a beat: `.` rests; `x` strikes a drum (`o` opens the hi-hat); a bass or a synth writes how many
 * semitones above `root` it plays, in hex (`0`, `3`, `7`, `c` for the octave). A part a genre goes
 * without is left out: gabber has no bass, its kick is the bass.
 */

export const PARTS = ['kick', 'snare', 'hats', 'bass', 'synth'] as const;
export type Part = (typeof PARTS)[number];
export const VOICES = {
  kick: ['soft', 'punch', '808', 'hard', 'gabber'],
  snare: ['snap', 'clap'],
  hats: ['metal', 'shaker'],
  bass: ['sub', '808', 'octave', 'pluck', 'log', 'rumble', 'roll', 'wobble', 'reverse', 'reese'],
  synth: ['pad', 'keys', 'arp', 'bell', 'acid', 'saws', 'lead', 'hoover'],
} as const satisfies Record<Part, readonly string[]>;

export interface Lane { part: Part; voice: string; steps: string }
export interface Beat {
  bpm: number;
  /** How late every second sixteenth comes, as a share of its length: the skip of UK garage. */
  swing?: number;
  /** The MIDI note `0` stands for, in the bass; the synth plays two octaves over it. */
  root: number;
  lanes: Lane[];
}

const FOUR = 'x...x...x...x...';
const BACK = '....x.......x...';
const OFF = '..o...o...o...o.';

const lane = (part: Part, voice: string, steps: string): Lane => ({ part, voice, steps });

export const BEATS: Record<string, Beat> = {
  downtempo: { bpm: 88, root: 33, lanes: [
    lane('kick', 'soft', 'x.......x.x.....'), lane('snare', 'snap', BACK), lane('hats', 'metal', 'x.x.x.x.x.x.x.x.'),
    lane('bass', 'sub', '0.......0..3....'), lane('synth', 'pad', '0...............'),
  ] },
  retro: { bpm: 124, root: 33, lanes: [
    lane('kick', 'punch', FOUR), lane('snare', 'clap', BACK), lane('hats', 'metal', OFF),
    lane('bass', 'octave', '0c0c0c0c3f3f3f3f'), lane('synth', 'keys', '0.....0.3.....3.'),
  ] },
  house: { bpm: 124, root: 33, lanes: [
    lane('kick', 'punch', FOUR), lane('snare', 'clap', BACK), lane('hats', 'metal', OFF),
    lane('bass', 'pluck', '0..0..0....3..5.'), lane('synth', 'keys', '..0..0....0..0..'),
  ] },
  breaks: { bpm: 126, root: 33, lanes: [
    lane('kick', '808', 'x.....x...x.....'), lane('snare', 'clap', BACK), lane('hats', 'metal', 'x.xxx.xxx.xxx.xx'),
    lane('bass', '808', '0.....0...3.....'), lane('synth', 'lead', '0...3...7..5..3.'),
  ] },
  techno: { bpm: 136, root: 31, lanes: [
    lane('kick', 'punch', FOUR), lane('hats', 'metal', 'xxoxxxoxxxoxxxox'),
    lane('bass', 'rumble', '..00..00..00..00'), lane('synth', 'bell', '0..0..0.0..0..3.'),
  ] },
  'global-bass': { bpm: 112, root: 33, lanes: [
    lane('kick', 'soft', FOUR), lane('snare', 'snap', '......x.......x.'), lane('hats', 'shaker', 'xxxxxxxxxxxxxxxx'),
    lane('bass', 'log', '...0..0...3..5..'), lane('synth', 'keys', '0.......3.......'),
  ] },
  trance: { bpm: 138, root: 33, lanes: [
    lane('kick', 'punch', FOUR), lane('snare', 'clap', BACK), lane('hats', 'metal', OFF),
    lane('bass', 'pluck', '..0...0...0...0.'), lane('synth', 'arp', '0.3.7.a.c.a.7.3.'),
  ] },
  psytrance: { bpm: 145, root: 31, lanes: [
    lane('kick', 'punch', FOUR), lane('hats', 'metal', OFF),
    lane('bass', 'roll', '.000.000.000.000'), lane('synth', 'acid', '0..03.0.7..0a.3.'),
  ] },
  hardcore: { bpm: 180, root: 33, lanes: [
    lane('kick', 'gabber', FOUR), lane('hats', 'metal', OFF), lane('synth', 'hoover', '..0..0....3..0..'),
  ] },
  hardstyle: { bpm: 155, root: 33, lanes: [
    lane('kick', 'hard', FOUR), lane('snare', 'clap', BACK), lane('hats', 'metal', '..x...x...x...x.'),
    lane('bass', 'reverse', '..0...0...0...0.'), lane('synth', 'lead', '0...3...7...5.3.'),
  ] },
  'drum-and-bass': { bpm: 174, root: 31, lanes: [
    lane('kick', 'punch', 'x.x.......x.....'), lane('snare', 'snap', '....x..x.x..x...'), lane('hats', 'metal', 'x.x.x.x.x.x.x.x.'),
    lane('bass', 'reese', '0.......3.....0.'), lane('synth', 'pad', '0...............'),
  ] },
  'uk-garage': { bpm: 134, swing: 0.32, root: 33, lanes: [
    lane('kick', 'punch', 'x.........x.....'), lane('snare', 'snap', BACK), lane('hats', 'metal', '..x..xx...x..xx.'),
    lane('bass', 'sub', '0..0...3....0...'), lane('synth', 'keys', '...0......0..0..'),
  ] },
  dubstep: { bpm: 140, root: 29, lanes: [
    lane('kick', 'punch', 'x.....x.....x...'), lane('snare', 'snap', '........x.......'), lane('hats', 'metal', 'x..x..x...x..x..'),
    lane('bass', 'wobble', '0.......0...3...'),
  ] },
  'future-bass': { bpm: 145, root: 33, lanes: [
    lane('kick', '808', 'x.....x.........'), lane('snare', 'clap', '........x.......'), lane('hats', 'metal', 'x.x.x.x.xxxxx.x.'),
    lane('bass', '808', '0.....0...3.....'), lane('synth', 'saws', '0..0..0.5..5..5.'),
  ] },
};

/** The beats' own checks, run by the course's test: every branch once, inside its own tempo, sixteen steps that say something the synth can play. */
export function beatProblems(): string[] {
  const out: string[] = [];
  const keys = BRANCHES.map((b) => b.key);
  for (const k of keys) if (!BEATS[k]) out.push(`${k} has no beat`);
  const seen = new Map<string, string>();
  for (const [k, beat] of Object.entries(BEATS)) {
    const b = BRANCHES.find((x) => x.key === k);
    if (!b) { out.push(`${k} is no branch`); continue; }
    if (beat.bpm < b.bpm.min || beat.bpm > b.bpm.max) out.push(`${k}: ${beat.bpm} BPM is outside its tempo`);
    const order = beat.lanes.map((l) => PARTS.indexOf(l.part));
    if (order.some((n, i) => n < 0 || (i > 0 && n <= order[i - 1]))) out.push(`${k}: its parts are out of order`);
    for (const l of beat.lanes) {
      if (!(VOICES[l.part] as readonly string[]).includes(l.voice)) out.push(`${k}: no ${l.part} called ${l.voice}`);
      const ok = l.part === 'hats' ? /^[.xo]{16}$/ : l.part === 'kick' || l.part === 'snare' ? /^[.x]{16}$/ : /^[.0-9a-f]{16}$/;
      if (!ok.test(l.steps) || !/[^.]/.test(l.steps)) out.push(`${k}: ${l.part} "${l.steps}"`);
    }
    // Told apart by ear, so no two are one bar at one tempo.
    const id = JSON.stringify([beat.bpm, beat.lanes]);
    if (seen.has(id)) out.push(`${k} plays what ${seen.get(id)} plays`);
    seen.set(id, k);
  }
  return out;
}
