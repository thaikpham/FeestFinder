/**
 * How close a map may go over a place (the home page's map, an event's venue). Pure, so the server's
 * pages, the browser's and the screen checks ask the same rule (no imports, as kd/lang-pref.ts).
 */
type Box = [west: number, south: number, east: number, north: number];

/**
 * `near` inside one listed city, where the streets are drawn; elsewhere only as far as the world's own
 * archive is drawn whole (zoom 6: sea, borders, main roads), since past it there is nothing but a
 * black ground (a festival in Phuket, 2026-12-16). Without the list of cities, `near`.
 */
export const closest = (box: Box, cities: (Box | null)[], near: number) =>
  !cities.length || cities.some((c) => c && box[0] >= c[0] && box[1] >= c[1] && box[2] <= c[2] && box[3] <= c[3]) ? near : 6;
