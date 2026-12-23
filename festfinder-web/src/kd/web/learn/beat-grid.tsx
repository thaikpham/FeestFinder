/** A bar drawn: sixteen cells a part, in groups of four beats, the struck ones lit. Two paths a row, so three bars side by side stay light. */
import type { Lane, Part } from './data';

/** The parts' names, the same in every language: what a DJ calls them. */
export const PART_NAME: Record<Part, string> = { kick: 'Kick', snare: 'Snare', hats: 'Hi-hat', bass: 'Bass', synth: 'Synth' };

const CELLS = [...'x'.repeat(16)].map((_, i) => i);
const cell = (i: number) => `M${i * 10 + (i % 4 ? 1 : 2.5)} 0h${i % 4 ? 8 : 6.5}v10h-${i % 4 ? 8 : 6.5}z`;
const EMPTY = CELLS.map(cell).join('');

export function BeatRow({ steps }: { steps: string }) {
  return (
    <svg viewBox="0 0 160 10" preserveAspectRatio="none" aria-hidden="true" className="kd-beat-row">
      <path d={EMPTY} />
      <path d={CELLS.filter((i) => steps[i] !== '.').map(cell).join('')} className="kd-beat-on" />
    </svg>
  );
}

/** A whole bar, small: the ear question's three. */
export function BeatGrid({ lanes }: { lanes: Lane[] }) {
  return <span className="kd-beat-mini">{lanes.map((l) => <BeatRow key={l.part} steps={l.steps} />)}</span>;
}
