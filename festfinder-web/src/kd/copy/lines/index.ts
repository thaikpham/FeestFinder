import 'server-only';
/**
 * The public pages' lines in every language but Vietnamese and English (design v2 phase 10; twelve
 * languages since 2026-12-16). Only the server reads these: a page in one of them sends its own
 * dictionary to the browser (kd/ui/in-lang.tsx), so a page in Vietnamese or English carries none of
 * it. The server components know every language from the start, as they render before the page's
 * lines reach its client components.
 */
import { learn, type Lang } from '..';
import type { LineLang } from '../../langs';
import { ZH } from './zh';
import { KO } from './ko';
import { JA } from './ja';
import { TH } from './th';
import { ID } from './id';
import { FR } from './fr';
import { DE } from './de';
import { ES } from './es';
import { NL } from './nl';
import { RU } from './ru';

export const LINES: Record<LineLang, Record<string, string>> = { zh: ZH, ko: KO, ja: JA, th: TH, id: ID, fr: FR, de: DE, es: ES, nl: NL, ru: RU };
for (const [lang, lines] of Object.entries(LINES)) learn(lang as Lang, lines);
