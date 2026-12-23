/** The head of a page of the EDM tree, the blog's front and the course: a file of its own, so a page that needs it does not send another page's parts to the browser. */
import type { Metadata } from 'next';
import { everyLang, OG_LOCALE } from '@/components/seo-meta';
import type { Lang } from '@/lib/api';

const at = (path: string, lang: Lang) => (lang === 'vi' ? path : path + '?lang=' + lang);

export function head(path: string, title: string, description: string, lang: Lang): Metadata {
  const url = at(path, lang);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: everyLang(path) },
    openGraph: { type: 'website', url, siteName: 'FeestFinder', title, description, locale: OG_LOCALE[lang], images: [{ url: '/ui/assets/og.png', alt: 'FeestFinder' }] },
  };
}
