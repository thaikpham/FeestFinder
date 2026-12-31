import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dayCanChi, holidaysOf, luckyDay, luckyHours, lunarOf, monthCanChi, solarTerm, yearCanChi } from '../../festfinder-web/src/kd/lunar.ts';

/*
 * The home page's perpetual calendar (owner, 2026-12-31; festfinder-web kd/lunar.ts): the Vietnamese
 * lunar date of any day from 1900 to 2100. Its screens are checked in e2e/next/map.spec.ts.
 */

const DAY = 86_400_000;
const short = (iso: string) => { const l = lunarOf(iso); return `${l.d}/${l.m}${l.leap ? ' nhuận' : ''}/${l.y}`; };
/** The names the screens give, read from their files (their modules resolve only in the Next app). */
const kd = '../../festfinder-web/src/kd/web/list/';
const text = ['lunar-copy.ts', 'almanac.tsx'].map((f) => readFileSync(new URL(kd + f, import.meta.url), 'utf8')).join('\n');
const listOf = (key: string, lang: 'en' | 'vi') => new RegExp(`${key}: \\{[^}]*?${lang}: '([^']+)'`).exec(text)![1].split('|');
const names = (iso: string) => holidaysOf(iso).map((i) => listOf('holidays', 'vi')[i]);

describe('the lunar calendar', () => {
  it('puts Tết on Vietnam’s day, also in the years China’s differs (1968, 1985, 2007, 2030)', () => {
    for (const day of ['1968-01-29', '1985-01-21', '2007-02-17', '2023-01-22', '2024-02-10', '2025-01-29', '2026-02-17', '2027-02-06', '2030-02-02']) {
      assert.equal(short(day), `1/1/${day.slice(0, 4)}`);
      const eve = new Date(Date.parse(day) - DAY).toISOString().slice(0, 10);
      assert.ok(names(eve).includes('Giao thừa'), `${eve} is the eve of Tết`);
    }
  });

  it('knows the leap months, and gives the day after them the next month', () => {
    assert.equal(short('2023-03-22'), '1/2 nhuận/2023');
    assert.equal(short('2025-07-25'), '1/6 nhuận/2025');
    assert.equal(short('2025-08-23'), '1/7/2025');
  });

  it('runs day by day over two centuries: every month 29 or 30 days, each day one after the last', () => {
    let last = lunarOf('1900-01-01');
    for (let t = Date.UTC(1900, 0, 2); t <= Date.UTC(2100, 11, 31); t += DAY) {
      const iso = new Date(t).toISOString().slice(0, 10), l = lunarOf(iso);
      if (l.d === 1) assert.ok(last.d === last.days && (last.days === 29 || last.days === 30), `${iso}: the month before had ${last.d} of ${last.days} days`);
      else assert.ok(l.d === last.d + 1 && l.m === last.m && l.leap === last.leap && l.y === last.y, `${iso} follows ${JSON.stringify(last)}`);
      last = l;
    }
  });

  it('names the can chi of the day, the month and the year, the solar term and the auspicious hours', () => {
    // 10 February 2024: ngày Giáp Thìn, tháng Bính Dần, năm Giáp Thìn.
    assert.deepEqual(dayCanChi('2024-02-10'), [0, 4]);
    assert.deepEqual(monthCanChi(lunarOf('2024-02-10')), [2, 2]);
    assert.deepEqual(yearCanChi(2024), [0, 4]);
    assert.deepEqual(yearCanChi(2027), [3, 7], 'Đinh Mùi');
    // A day of Tý: Tý, Sửu, Mão, Ngọ, Thân, Dậu. In the first month a day of Thìn is hoàng đạo, one of Dần is not.
    assert.deepEqual(dayCanChi('2024-02-18'), [8, 0]);
    assert.deepEqual(luckyHours('2024-02-18'), [0, 1, 3, 6, 8, 9]);
    assert.equal(luckyDay('2024-02-10'), true);
    assert.equal(luckyDay('2024-02-20'), false);
    const terms = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(from) + i * DAY).toISOString().slice(0, 10)).filter((d) => solarTerm(d).begins).map((d) => [d, solarTerm(d).term]);
    assert.deepEqual(terms('2026-12-15', 30), [['2026-12-22', 18], ['2027-01-05', 19]], 'the winter solstice, then tiểu hàn');
  });

  it('names Vietnam’s holidays, solar and lunar, and as many of them in every list', () => {
    assert.deepEqual(names('2026-12-31'), ['Giao thừa dương lịch']);
    assert.deepEqual(names('2026-04-26'), ['Giỗ Tổ Hùng Vương']);
    assert.deepEqual(names('2026-09-25'), ['Tết Trung thu']);
    assert.deepEqual(names('2026-09-02'), ['Quốc khánh']);
    assert.deepEqual(names('2026-06-10'), []);
    for (const [k, n] of [['stems', 10], ['branches', 12], ['animals', 12], ['holidays', 18], ['terms', 24]] as const) {
      assert.equal(listOf(k, 'vi').length, n, k);
      assert.equal(listOf(k, 'en').length, n, k);
    }
  });
});
