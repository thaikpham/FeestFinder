/**
 * A branch's classic (owner, 2026-12-11; festfinder-backend lib/anthems.ts): the record that defined
 * it, for a newcomer's first listen. Our own tile (the year set large, the title, the artist) plays its
 * preview in place; nothing loads before then. Drawn on the server, its
 * words and icons too; only the button carries a script (anthem-play.tsx).
 * `AnthemCard` (a branch's page) adds the whole record's links, why it matters and three things to listen
 * for; `AnthemRow` (the tree, a genre guide) is one line.
 */
import { ArrowSquareOutIcon, PlayIcon } from '@phosphor-icons/react/ssr';
import { fill, pick, tx, type Lang } from '../../copy';
import { cx } from '../../cx';
import { AnthemPlay } from './anthem-play';
import { EDM } from './copy';
import type { Anthem } from './data';

const nameOf = (a: Anthem) => `${a.artist} – ${a.title}`;

/** The whole record on Apple Music, where its preview comes from. */
export function AppleLink({ a, className }: { a: Anthem; className?: string }) {
  return (
    <a href={a.apple} target="_blank" rel="noopener" aria-label={`Apple Music: ${nameOf(a)}`} className={cx('kd-s inline-flex items-center gap-1.5 hover:text-fg-1', className ?? 'kd-hit')}>
      Apple Music<ArrowSquareOutIcon size={14} aria-hidden="true" />
    </a>
  );
}

export function AnthemCard({ a, lang }: { a: Anthem; lang: Lang }) {
  const T = pick(EDM, lang);
  if (!a.preview) return null;
  return (
    <section aria-labelledby="edm-classic" className="flex max-w-read flex-col gap-4">
      <h2 id="edm-classic" className="kd-d3">{T.classic}</h2>
      <AnthemPlay src={a.preview} surface="edm" className="kd-anthem group">
        <span className="kd-anthem-year kd-num" aria-hidden="true">{a.year}</span>
        <span className="flex min-w-0 flex-1 flex-col gap-1 text-left">
          <span className="kd-d3 text-fg-1">{a.title}</span>
          <span className="kd-t">{a.artist} · <span className="kd-num">{a.year}</span></span>
        </span>
        <span className="kd-anthem-play" aria-hidden="true"><PlayIcon size={26} weight="fill" /></span>
        <span className="sr-only">{fill(T.play, { t: a.title })}</span>
      </AnthemPlay>
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <AppleLink a={a} />
        <a href={`https://www.youtube.com/watch?v=${a.youtube}`} target="_blank" rel="noopener" className="kd-s kd-hit inline-flex items-center gap-1.5 hover:text-fg-1">
          {T.openYoutube}<ArrowSquareOutIcon size={14} aria-hidden="true" />
        </a>
      </div>
      <p className="kd-t text-fg-1">{tx(a.why, lang)}</p>
      <div className="flex flex-col gap-2">
        <h3 className="kd-m">{T.listenFor}</h3>
        <ol className="flex flex-col gap-2">
          {a.listen.map((l, i) => (
            <li key={i} className="flex gap-3">
              <span className="kd-anthem-n kd-num" aria-hidden="true">{i + 1}</span>
              <span className="kd-t">{tx(l, lang)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The tree's line: the classic's name with a play button. */
export function AnthemRow({ a, lang }: { a: Anthem; lang: Lang }) {
  const T = pick(EDM, lang);
  if (!a.preview) return null;
  return (
    <div className="flex max-w-read flex-wrap items-center gap-x-4 gap-y-3">
      <AnthemPlay src={a.preview} surface="edm_tree" className="kd-hit group inline-flex min-w-0 items-center gap-2.5 text-left" credit={<AppleLink a={a} />}>
        <span className="kd-anthem-dot" aria-hidden="true"><PlayIcon size={14} weight="fill" /></span>
        <span className="kd-s min-w-0">
          <span className="text-fg-3">{T.classic} · </span>
          <span className="text-fg-1 group-hover:text-info">{nameOf(a)}</span>
          <span className="kd-num"> · {a.year}</span>
        </span>
      </AnthemPlay>
    </div>
  );
}
