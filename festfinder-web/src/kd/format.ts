/**
 * Dates, times and prices the way Kính đêm writes them: "T7 19.09", "Thứ Bảy 19.09",
 * "16:00 – 02:00", "1.200.000₫". An event's days and times are already in its city's
 * timezone (startsOn, startTime…), so dates are read as calendar days, never as instants.
 * Every other language (design v2 phase 10) writes them its own way: "19 ก.ย.", "9月19日", "19 Sep", its names and
 * orders lines like any other (copy/lines), so a page carries its own language's only.
 */
import { fill, INTL, type Lang, tx } from './copy';

const DATES = {
  /** Sunday first. */
  dowShort: { en: 'Sun|Mon|Tue|Wed|Thu|Fri|Sat', vi: 'CN|T2|T3|T4|T5|T6|T7' },
  dowLong: { en: 'Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday', vi: 'Chủ nhật|Thứ Hai|Thứ Ba|Thứ Tư|Thứ Năm|Thứ Sáu|Thứ Bảy' },
  mon: { en: 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec', vi: 'Th1|Th2|Th3|Th4|Th5|Th6|Th7|Th8|Th9|Th10|Th11|Th12' },
  /** One day and a range within a month: d, a, b the days (dd, aa, bb two digits), m the month's number (mm two digits), mon its name. */
  day: { en: '{d} {mon}', vi: '{dd}.{mm}' },
  days: { en: '{a}–{b} {mon}', vi: '{aa}–{bb}.{mm}' },
};
const name = (names: { en: string; vi: string }, i: number, lang: Lang) => tx(names, lang).split('|')[i];
/** The languages that write a decimal comma. */
const COMMA = new Set<Lang>(['vi', 'id', 'fr', 'de', 'es', 'nl', 'ru']);

/** 'YYYY-MM-DD' as its parts and its weekday (0 = Sunday), without any timezone. */
export function day(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { y, m, d, dow };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "19.09" (vi) / "19 Sep" (en, id) / "19 ก.ย." (th) / "9月19日" (ja, zh) / "19. Sep" (de). */
export function dayMonth(iso: string, lang: Lang) {
  const x = day(iso);
  return fill(tx(DATES.day, lang), { d: x.d, dd: pad(x.d), m: x.m, mm: pad(x.m), mon: monthShort(iso, lang) });
}

export const weekdayShort = (iso: string, lang: Lang) => name(DATES.dowShort, day(iso).dow, lang);
export const weekdayLong = (iso: string, lang: Lang) => name(DATES.dowLong, day(iso).dow, lang);
export const monthShort = (iso: string, lang: Lang) => name(DATES.mon, day(iso).m - 1, lang);

interface Dated { startsOn: string | null; endsOn?: string | null; startTime?: string | null; endTime?: string | null }

/** "T7 19.09", or "24–25.10" / "T6 24 – CN 26.10" for an event over several days. */
export function whenShort(e: Dated, lang: Lang): string {
  if (!e.startsOn) return '';
  const end = e.endsOn && e.endsOn !== e.startsOn ? e.endsOn : null;
  if (!end) return `${weekdayShort(e.startsOn, lang)} ${dayMonth(e.startsOn, lang)}`;
  const a = day(e.startsOn), b = day(end);
  if (a.m === b.m && a.y === b.y) {
    return fill(tx(DATES.days, lang), { a: a.d, b: b.d, aa: pad(a.d), bb: pad(b.d), m: b.m, mm: pad(b.m), mon: monthShort(end, lang) });
  }
  return `${dayMonth(e.startsOn, lang)} – ${dayMonth(end, lang)}`;
}

/** "Thứ Bảy 19.09", or a range of days. */
export function whenLong(e: Dated, lang: Lang): string {
  if (!e.startsOn) return '';
  const end = e.endsOn && e.endsOn !== e.startsOn ? e.endsOn : null;
  const one = (iso: string) => `${weekdayLong(iso, lang)} ${dayMonth(iso, lang)}`;
  return end ? `${one(e.startsOn)} – ${one(end)}` : one(e.startsOn);
}

/** "16:00 – 02:00", or the one time there is. */
export function timeRange(e: Dated): string {
  return [e.startTime, e.endTime].filter(Boolean).join(' – ');
}

/** Today in a timezone, as 'YYYY-MM-DD'. */
export function todayIn(timezone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** Whole days from one calendar day to another. */
export function daysBetween(fromIso: string, toIso: string): number {
  const a = day(fromIso), b = day(toIso);
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
}

/** A price in whole units of its currency: 1.200.000₫, ¥5,000 (the API's formatMoney). */
export function money(n: number, currency?: string | null, lang: Lang = 'vi'): string {
  const locale = INTL[lang];
  if (!currency || currency === 'VND') return Number(n || 0).toLocaleString(locale) + '₫';
  return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n || 0);
}

/** A round amount in a few characters, for preset buttons: 50 triệu, 1 tỷ (dong in Vietnamese) / ₫50M, $25K. */
export function moneyCompact(n: number, currency: string, lang: Lang = 'vi'): string {
  if (currency === 'VND' && lang === 'vi') {
    const [v, unit] = n >= 1e9 ? [n / 1e9, 'tỷ'] : n >= 1e6 ? [n / 1e6, 'triệu'] : [n / 1e3, 'nghìn'];
    return `${v.toLocaleString(INTL.vi, { maximumFractionDigits: 1 })} ${unit}`;
  }
  return new Intl.NumberFormat(INTL[lang], { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

/** How Intl writes a VND amount in each language, cached: the sign and its place come from Intl, never typed in. */
const vndParts = new Map<Lang, Intl.NumberFormatPart[]>();
/** A VND amount with its short number in place of the figure: "350K ₫" (vi), "₫350K" (en). */
function vndWith(short: string, lang: Lang): string {
  let parts = vndParts.get(lang);
  if (!parts) {
    parts = new Intl.NumberFormat(INTL[lang], { style: 'currency', currency: 'VND' }).formatToParts(0);
    vndParts.set(lang, parts);
  }
  return parts.map((p) => (p.type === 'integer' ? short : p.value)).join('');
}

/** A short price for pins and tight rows: 350K ₫, 1,2TR ₫ (vi) / ₫350K, ₫1.2M (en). */
export function moneyShort(n: number, currency?: string | null, lang: Lang = 'vi'): string {
  if (currency && currency !== 'VND') return money(n, currency, lang);
  let short: string;
  if (n >= 1_000_000) {
    const v = (n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0);
    short = lang === 'vi' ? v.replace('.', ',') + 'TR' : (COMMA.has(lang) ? v.replace('.', ',') : v) + 'M';
  } else {
    short = Math.round(n / 1000) + 'K';
  }
  return vndWith(short, lang);
}

/** 12.400 / 12,400; and 12,4K / 12.4K from ten thousand up. */
export function count(n: number, lang: Lang): string {
  if (n >= 10_000) {
    const v = (Math.round(n / 100) / 10).toFixed(1).replace(/\.0$/, '');
    return (COMMA.has(lang) ? v.replace('.', ',') : v) + 'K';
  }
  return n.toLocaleString(INTL[lang]);
}

/** "0,8 km" / "0.8 km". */
export function km(n: number, lang: Lang): string {
  const v = n < 10 ? n.toFixed(1) : String(Math.round(n));
  return (COMMA.has(lang) ? v.replace('.', ',') : v) + ' km';
}

/** 2730 → "45:30", 3725 → "1:02:05". */
export const clock = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m)) + ':' + String(x).padStart(2, '0');
};
