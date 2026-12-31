'use client';
/**
 * What the home page's calendar opens (owner, 2026-12-31: "lịch vạn niên"), loaded with the first day
 * or month one opens: a day's almanac (its holidays, its lunar date, the can chi of the day, the month
 * and the year, the solar term, the auspicious hours) and the picker that goes to any month from
 * 1900 to 2100. Reckoned by ../../lunar.ts on the device; nothing is asked of the API.
 */
import { useState } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import { fill, pick, type Dict, type Lang } from '../../copy';
import { cx } from '../../cx';
import { monthShort } from '../../format';
import { dayCanChi, FIRST_YEAR, holidaysOf, LAST_YEAR, luckyDay, luckyHours, lunarOf, monthCanChi, solarTerm, yearCanChi } from '../../lunar';
import { Chip, IconButton } from '../../ui/actions';
import { Input } from '../../ui/forms';
import { canChi, holidayName, LUNAR, monthNo } from './lunar-copy';

const COPY = {
  lunarDate: { en: 'Lunar date', vi: 'Âm lịch' },
  dayOf: { en: 'Day', vi: 'Ngày' },
  monthOf: { en: 'Month', vi: 'Tháng' },
  yearOf: { en: 'Year', vi: 'Năm' },
  prevYear: { en: 'Previous year', vi: 'Năm trước' },
  nextYear: { en: 'Next year', vi: 'Năm sau' },
  term: { en: 'Solar term', vi: 'Tiết khí' },
  hours: { en: 'Auspicious hours', vi: 'Giờ hoàng đạo' },
  lucky: { en: '{x} · auspicious', vi: '{x} · hoàng đạo' },
  /** b the branch, h its two hours. */
  hour: { en: '{h}', vi: '{b} {h}' },
  /** From the spring equinox. */
  terms: {
    en: 'Spring Equinox|Pure Brightness|Grain Rain|Start of Summer|Grain Buds|Grain in Ear|Summer Solstice|Minor Heat|Major Heat|Start of Autumn|End of Heat|White Dew|Autumn Equinox|Cold Dew|Frost’s Descent|Start of Winter|Minor Snow|Major Snow|Winter Solstice|Minor Cold|Major Cold|Start of Spring|Rain Water|Awakening of Insects',
    vi: 'Xuân phân|Thanh minh|Cốc vũ|Lập hạ|Tiểu mãn|Mang chủng|Hạ chí|Tiểu thử|Đại thử|Lập thu|Xử thử|Bạch lộ|Thu phân|Hàn lộ|Sương giáng|Lập đông|Tiểu tuyết|Đại tuyết|Đông chí|Tiểu hàn|Đại hàn|Lập xuân|Vũ thủy|Kinh trập',
  },
} satisfies Dict;

/** A branch's two hours: Tý is 23–1. */
const clock = (b: number) => `${(b * 2 + 23) % 24}–${b * 2 + 1}`;

/** A day's almanac, as label and value rows. */
export function DayAlmanac({ day, lang }: { day: string; lang: Lang }) {
  const T = pick(COPY, lang), L = pick(LUNAR, lang);
  const l = lunarOf(day);
  const branches = L.branches.split('|');
  const dayName = canChi(dayCanChi(day), lang);
  const rows: [string, string][] = [
    [T.lunarDate, `${l.d}/${monthNo(l, lang)}`],
    [T.dayOf, luckyDay(day) ? fill(T.lucky, { x: dayName }) : dayName],
    [T.monthOf, canChi(monthCanChi(l), lang)],
    [T.yearOf, canChi(yearCanChi(l.y), lang, 'yearName')],
    [T.term, T.terms.split('|')[solarTerm(day).term]],
    [T.hours, luckyHours(day).map((b) => fill(T.hour, { b: branches[b], h: clock(b) })).join(', ')],
  ];
  return (
    <div className="flex flex-col gap-2">
      {holidaysOf(day, l).map((i) => <p key={i} className="kd-t font-semibold text-info">{holidayName(i, lang)}</p>)}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="kd-s">{label}</dt>
            <dd className="kd-s kd-num text-fg-1">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Any month: the year, typed or stepped, over its twelve months. */
export function MonthPicker({ ym, lang, onPick }: { ym: string; lang: Lang; onPick: (ym: string) => void }) {
  const T = pick(COPY, lang);
  const [year, setYear] = useState(ym.slice(0, 4));
  const y = Number(year);
  const ok = y >= FIRST_YEAR && y <= LAST_YEAR;
  const step = (n: number) => setYear(String(Math.min(LAST_YEAR, Math.max(FIRST_YEAR, (ok ? y : +ym.slice(0, 4)) + n))));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <IconButton label={T.prevYear} disabled={ok && y === FIRST_YEAR} onClick={() => step(-1)}><CaretLeftIcon size={18} aria-hidden="true" /></IconButton>
        <Input
          aria-label={T.yearOf} inputMode="numeric" boxClass="min-w-0 flex-1" className="kd-num text-center" invalid={year.length === 4 && !ok}
          value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
        />
        <IconButton label={T.nextYear} disabled={ok && y === LAST_YEAR} onClick={() => step(1)}><CaretRightIcon size={18} aria-hidden="true" /></IconButton>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 12 }, (_, i) => {
          const at = `${year}-${String(i + 1).padStart(2, '0')}`;
          return <Chip key={i} on={at === ym} disabled={!ok} className={cx('justify-center', !ok && 'opacity-50')} onClick={() => onPick(at)}>{ok ? monthShort(at + '-01', lang) : monthShort(`2000-${String(i + 1).padStart(2, '0')}-01`, lang)}</Chip>;
        })}
      </div>
    </div>
  );
}
