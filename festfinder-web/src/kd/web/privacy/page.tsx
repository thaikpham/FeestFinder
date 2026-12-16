/**
 * /privacy (and ?lang=…) in Kính đêm: the privacy policy, one column of the copy in copy.ts. Built
 * from the about page's parts (the heads, the body at the reading width). The section ids name
 * the policy's parts, and the Google sign-in section is the one Google's consent screen links to.
 * Server-rendered; the nav and footer add the personal layer.
 */
import { fill, INTL, pick, type Lang } from '../../copy';
import { KdProvider } from '../../runtime';
import { InLang } from '@/kd/ui/in-lang';
import { WebFooter, WebNav } from '../chrome';
import { WEB } from '../copy';
import { PRIVACY } from './copy';

/** The day the text was last changed; change it with the copy. */
const UPDATED = new Date('2026-12-16T00:00:00Z');

type Line = keyof typeof PRIVACY;

/** The policy's parts, in reading order: a heading, then its lines (a list when `list`). */
const SECTIONS: readonly { id: string; title: Line; items: readonly Line[]; list?: true }[] = [
  { id: 'who', title: 'who_h', items: ['who_1', 'who_2'] },
  { id: 'collect', title: 'collect_h', list: true, items: ['collect_1', 'collect_2', 'collect_3', 'collect_chat', 'collect_4', 'collect_5', 'collect_6', 'collect_7', 'collect_8'] },
  { id: 'use', title: 'use_h', list: true, items: ['use_1', 'use_2', 'use_3', 'use_4', 'use_5', 'use_6'] },
  { id: 'storage', title: 'storage_h', list: true, items: ['storage_1', 'storage_2', 'storage_3'] },
  { id: 'analytics', title: 'analytics_h', list: true, items: ['analytics_1', 'analytics_2', 'analytics_3', 'analytics_4'] },
  { id: 'friends', title: 'friends_h', list: true, items: ['friends_1', 'friends_2'] },
  { id: 'tickets', title: 'tickets_h', list: true, items: ['tickets_1', 'tickets_2', 'tickets_3', 'tickets_4'] },
  { id: 'processors', title: 'processors_h', list: true, items: ['processors_1', 'processors_2', 'processors_3', 'processors_4', 'processors_5', 'processors_6', 'processors_7', 'processors_8', 'processors_9'] },
  { id: 'google', title: 'google_h', items: ['google_1'] },
  { id: 'retention', title: 'retention_h', items: ['retention_1', 'retention_chat'] },
  { id: 'rights', title: 'rights_h', list: true, items: ['rights_1', 'rights_2'] },
  { id: 'changes', title: 'changes_h', items: ['changes_1'] },
];

export function PrivacyPage({ lang }: { lang: Lang }) {
  const T = pick(PRIVACY, lang);
  const W = pick(WEB, lang);
  const otherLang = lang === 'vi' ? { href: '/privacy?lang=en', label: W.english } : { href: '/privacy', label: W.vietnamese };
  const date = new Intl.DateTimeFormat(INTL[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(UPDATED);

  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} />
          <main id="main" className="kd-wrap flex flex-col pt-10">
            <header className="flex max-w-read flex-col gap-4">
              <h1 className="kd-d1">{T.headline}</h1>
              <p className="kd-t">{T.lede}</p>
              <p className="kd-s">{fill(T.updated, { d: date })}</p>
            </header>

            {SECTIONS.map(({ id, title, items, list }) => (
              <section key={id} aria-labelledby={`pv-${id}`} className="mt-12 flex max-w-read flex-col gap-4">
                <h2 id={`pv-${id}`} className="kd-d3">{T[title]}</h2>
                {list ? (
                  <ul className="kd-t flex list-disc flex-col gap-2 pl-5">
                    {items.map((k) => <li key={k}>{T[k]}</li>)}
                  </ul>
                ) : items.map((k) => <p key={k} className="kd-t">{T[k]}</p>)}
              </section>
            ))}
          </main>
          <div className="mt-auto"><WebFooter lang={lang} otherLang={otherLang} /></div>
        </div>
      </KdProvider>
    </InLang>
  );
}
