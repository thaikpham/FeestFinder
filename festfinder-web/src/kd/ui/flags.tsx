/**
 * The languages' flags (owner, 2026-10-20; one for each of the twelve since 2026-12-16): Vietnam's for Vietnamese, the
 * United States' for English, and the country each other language is named after. Drawn by theme.css (`kd-flag-…`)
 * in their own colours, so no picture is fetched and no script carries them; what stands around a
 * flag carries its language's name.
 */
import type { Lang } from '../copy';
import { cx } from '../cx';

const CLASS: Record<Lang, string> = {
  vi: 'kd-flag-vn', en: 'kd-flag-us', zh: 'kd-flag-cn', ko: 'kd-flag-kr', ja: 'kd-flag-jp', th: 'kd-flag-th', id: 'kd-flag-id',
  fr: 'kd-flag-fr', de: 'kd-flag-de', es: 'kd-flag-es', nl: 'kd-flag-nl', ru: 'kd-flag-ru',
};
export const Flag = ({ lang, className }: { lang: Lang; className?: string }) => <span className={cx('kd-flag-svg', CLASS[lang], className)} aria-hidden="true" />;
