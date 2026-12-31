/** The lunar calendar's names on the home page's month (../../lunar.ts): the years, the holidays, what a day's button says. */
import { fill, pick, type Dict, type Lang } from '../../copy';
import { yearCanChi, type CanChi, type Lunar } from '../../lunar';

export const LUNAR = {
  /** The ten stems and the twelve branches, Giáp and Tý first. */
  stems: { en: 'Jia|Yi|Bing|Ding|Wu|Ji|Geng|Xin|Ren|Gui', vi: 'Giáp|Ất|Bính|Đinh|Mậu|Kỷ|Canh|Tân|Nhâm|Quý' },
  branches: { en: 'Zi|Chou|Yin|Mao|Chen|Si|Wu|Wei|Shen|You|Xu|Hai', vi: 'Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi' },
  animals: { en: 'Rat|Ox|Tiger|Cat|Dragon|Snake|Horse|Goat|Monkey|Rooster|Dog|Pig', vi: 'Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi' },
  /** s the stem, b the branch, z the animal: a day's or a month's name, a year's. */
  canChi: { en: '{s} {b}', vi: '{s} {b}' },
  yearName: { en: '{z}', vi: '{s} {b}' },
  /** The lunar months a month covers: "11–12 · Bính Ngọ". */
  span: { en: 'Lunar month {m}', vi: 'Âm lịch tháng {m}' },
  short: { en: 'lunar {d}/{m}', vi: 'âm lịch {d}/{m}' },
  leap: { en: '{m} (leap)', vi: '{m} nhuận' },
  pickMonth: { en: 'Choose a month', vi: 'Chọn tháng' },
  /** In the order of lunar.ts's HOLIDAYS, the eve of Tết last. */
  holidays: {
    en: 'New Year’s Day|Valentine’s Day|Reunification Day|Labour Day|National Day|Halloween|Christmas Eve|New Year’s Eve|Lunar New Year|Lunar New Year, day 2|Lunar New Year, day 3|First Full Moon|Hùng Kings’ Day|Mid-Year Festival|Ghost Festival|Mid-Autumn Festival|Kitchen Gods’ Day|Lunar New Year’s Eve',
    vi: 'Tết Dương lịch|Valentine|Giải phóng miền Nam|Quốc tế Lao động|Quốc khánh|Halloween|Đêm Giáng sinh|Giao thừa dương lịch|Tết Nguyên Đán|Mùng 2 Tết|Mùng 3 Tết|Rằm tháng Giêng|Giỗ Tổ Hùng Vương|Tết Đoan Ngọ|Vu Lan|Tết Trung thu|Ông Công Ông Táo|Giao thừa',
  },
} satisfies Dict;

const at = (names: string, i: number) => names.split('|')[i];
/** A can chi in the page's language, by the pattern it goes in. */
export function canChi([s, b]: CanChi, lang: Lang, pattern: 'canChi' | 'yearName' = 'canChi'): string {
  const T = pick(LUNAR, lang);
  return fill(T[pattern], { s: at(T.stems, s), b: at(T.branches, b), z: at(T.animals, b) });
}
export const holidayName = (i: number, lang: Lang) => at(pick(LUNAR, lang).holidays, i);
/** "6", or "6 nhuận" for a leap month. */
export const monthNo = (l: Pick<Lunar, 'm' | 'leap'>, lang: Lang) => (l.leap ? fill(pick(LUNAR, lang).leap, { m: l.m }) : String(l.m));

/** The lunar months from one day to another: "Âm lịch tháng 11–12 · Bính Ngọ", or "… 12 · Bính Ngọ – 1 · Đinh Mùi" over Tết. */
export function lunarSpan(a: Lunar, b: Lunar, lang: Lang): string {
  const year = (l: Lunar) => canChi(yearCanChi(l.y), lang, 'yearName');
  const same = a.m === b.m && a.leap === b.leap;
  const m = a.y !== b.y ? `${monthNo(a, lang)} · ${year(a)} – ${monthNo(b, lang)} · ${year(b)}`
    : `${monthNo(a, lang)}${same ? '' : '–' + monthNo(b, lang)} · ${year(a)}`;
  return fill(pick(LUNAR, lang).span, { m });
}
