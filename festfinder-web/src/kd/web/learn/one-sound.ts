/** One sound at a time on a page: a classic's preview (web/edm/anthem-play.tsx) or a beat of the course. Whoever starts stops the other. */
let stopOther: (() => void) | null = null;

export function takeSound(stop: () => void) {
  const other = stopOther;
  stopOther = stop;
  if (other !== stop) other?.();
}
export function leaveSound(stop: () => void) {
  if (stopOther === stop) stopOther = null;
}
