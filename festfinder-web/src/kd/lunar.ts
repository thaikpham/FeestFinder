/**
 * The Vietnamese lunar calendar (owner, 2026-12-31: "lịch vạn niên"): any day's lunar date, its can
 * chi, its solar term and its auspicious hours. Reckoned at UTC+7, Vietnam's meridian, so Tết falls
 * on Vietnam's day where China's differs (1985, 2007, 2030): Intl's Chinese calendar cannot say it.
 *
 * A lunar month starts on the day of the new moon; month 11 is the one that holds the winter
 * solstice; in a year of thirteen months, the first after it with no principal solar term is the
 * leap one. The new moon and the sun's longitude are the truncated series of Jean Meeus,
 * "Astronomical Algorithms", good to a few minutes over 1900–2100. Pure, with no imports: the API's
 * tests read it as it is (festfinder-backend/test/lunar.test.ts).
 */
export const FIRST_YEAR = 1900, LAST_YEAR = 2100;

export interface Lunar {
  d: number; m: number; y: number;
  /** The second of two months with the same number. */
  leap: boolean;
  /** The days in its month: 29 or 30. */
  days: number;
}

const DAY = 86_400_000, RAD = Math.PI / 180, ZONE = 7 / 24;
const sin = (deg: number) => Math.sin(deg * RAD);
/** The Julian day number of a calendar day. */
export const julian = (iso: string) => Date.parse(iso + 'T00:00:00Z') / DAY + 2440588;
const isoOf = (jd: number) => new Date((jd - 2440588) * DAY).toISOString().slice(0, 10);

/** The day, in Vietnam, of the k-th new moon since January 1900. */
function newMoon(k: number): number {
  const t = k / 1236.85, t2 = t * t, t3 = t2 * t;
  const sun = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const moon = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const node = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  const mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3 + 0.00033 * sin(166.56 + 132.87 * t - 0.009173 * t2);
  const off = (0.1734 - 0.000393 * t) * sin(sun) + 0.0021 * sin(2 * sun) - 0.4068 * sin(moon) + 0.0161 * sin(2 * moon) - 0.0004 * sin(3 * moon)
    + 0.0104 * sin(2 * node) - 0.0051 * sin(sun + moon) - 0.0074 * sin(sun - moon) + 0.0004 * sin(2 * node + sun) - 0.0004 * sin(2 * node - sun)
    - 0.0006 * sin(2 * node + moon) + 0.001 * sin(2 * node - moon) + 0.0005 * sin(2 * moon + sun);
  const clock = -0.000278 + 0.000265 * t + 0.000262 * t2;
  return Math.floor(mean + off - clock + 0.5 + ZONE);
}

/** The sun's longitude, in degrees, as a day begins in Vietnam. */
function sunAt(jd: number): number {
  const t = (jd - 0.5 - ZONE - 2451545) / 36525, t2 = t * t;
  const m = 357.5291 + 35999.0503 * t - 0.0001559 * t2;
  const l = 280.46645 + 36000.76983 * t + 0.0003032 * t2
    + (1.9146 - 0.004817 * t - 0.000014 * t2) * sin(m) + (0.019993 - 0.000101 * t) * sin(2 * m) + 0.00029 * sin(3 * m)
    - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * t);
  return ((l % 360) + 360) % 360;
}

/** The number of the new moon that starts month 11 of a year: the last on or before its winter solstice. */
function eleventh(y: number): number {
  const k = Math.floor((julian(`${y}-12-31`) - 2415021) / 29.530588853);
  return Math.floor(sunAt(newMoon(k)) / 30) >= 9 ? k - 1 : k;
}

interface Month { from: number; m: number; y: number; leap: boolean }
const years = new Map<number, Month[]>();
/** The months from month 11 of the year before to the one before month 11 of this year. */
function monthsOf(y: number): Month[] {
  let out = years.get(y);
  if (out) return out;
  const a = eleventh(y - 1), n = eleventh(y) - a;
  const from = Array.from({ length: n + 1 }, (_, i) => newMoon(a + i));
  const sector = (i: number) => Math.floor(sunAt(from[i]) / 30);
  const leap = n === 13 ? from.findIndex((_, i) => i > 0 && i < n && sector(i) === sector(i + 1)) : -1;
  out = [];
  for (let i = 0, m = 11, year = y - 1; i < n; i++) {
    if (i > 0 && i !== leap) { m = (m % 12) + 1; if (m === 1) year = y; }
    out.push({ from: from[i], m, y: year, leap: i === leap });
  }
  years.set(y, out);
  return out;
}

/** The lunar date of a calendar day ('YYYY-MM-DD'). */
export function lunarOf(iso: string): Lunar {
  const jd = julian(iso), y = +iso.slice(0, 4);
  const all = [...monthsOf(y), ...monthsOf(y + 1)];
  let i = all.length - 1;
  while (all[i].from > jd) i--;
  const { from, m, y: year, leap } = all[i];
  return { d: jd - from + 1, m, y: year, leap, days: (all[i + 1]?.from ?? from + 30) - from };
}

/** Can chi as [stem 0–9, branch 0–11], Giáp and Tý first. */
export type CanChi = readonly [number, number];
export const yearCanChi = (y: number): CanChi => [(y + 6) % 10, (y + 8) % 12];
/** A leap month takes the name of the month it repeats. */
export const monthCanChi = (l: Pick<Lunar, 'm' | 'y'>): CanChi => [(l.y * 12 + l.m + 3) % 10, (l.m + 1) % 12];
export const dayCanChi = (iso: string): CanChi => [(julian(iso) + 9) % 10, (julian(iso) + 1) % 12];

/** The solar term a day is in, 0 the spring equinox, and whether it begins that day. */
export function solarTerm(iso: string): { term: number; begins: boolean } {
  const jd = julian(iso);
  const term = Math.floor(sunAt(jd + 1) / 15);
  return { term, begins: term !== Math.floor(sunAt(jd) / 15) };
}

/** Of twelve branches, the six under a lucky star (Thanh Long, Minh Đường, Kim Quỹ, Bảo Quang, Ngọc Đường, Tư Mệnh); the count starts at a branch the month, or the day, sets. */
const lucky = (branch: number) => [0, 1, 4, 5, 7, 10].map((i) => (((branch + 4) % 6) * 2 + i) % 12).sort((a, b) => a - b);
/** The day's six auspicious hours, as branches: 0 is Tý, 23:00–01:00. */
export const luckyHours = (iso: string): number[] => lucky(dayCanChi(iso)[1]);
/** "Ngày hoàng đạo": the day's branch is under a lucky star in its lunar month. */
export const luckyDay = (iso: string): boolean => lucky(monthCanChi(lunarOf(iso))[1]).includes(dayCanChi(iso)[1]);

/** Vietnam's days off and festivals, and the nights people go out: MM-DD, solar then lunar (`L`), in the order of their names (LUNAR.holidays, web/list/lunar-copy.ts). */
const HOLIDAYS = ['01-01', '02-14', '04-30', '05-01', '09-02', '10-31', '12-24', '12-31', 'L01-01', 'L01-02', 'L01-03', 'L01-15', 'L03-10', 'L05-05', 'L07-15', 'L08-15', 'L12-23'];
const two = (n: number) => String(n).padStart(2, '0');
/** The day's holidays, as places in LUNAR.holidays: the lunar one first; the eve of Tết, whatever its date, is the last. */
export function holidaysOf(iso: string, l = lunarOf(iso)): number[] {
  if (l.m === 12 && l.d === l.days && lunarOf(isoOf(julian(iso) + 1)).m === 1) return [HOLIDAYS.length, HOLIDAYS.indexOf(iso.slice(5))].filter((i) => i >= 0);
  return [l.leap ? -1 : HOLIDAYS.indexOf(`L${two(l.m)}-${two(l.d)}`), HOLIDAYS.indexOf(iso.slice(5))].filter((i) => i >= 0);
}
