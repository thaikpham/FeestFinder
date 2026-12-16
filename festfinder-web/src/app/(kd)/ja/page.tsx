import type { Metadata } from 'next';
import { HomePage } from '@/kd/web/list/page';
import { homeMetadata } from '@/components/seo-meta';

// /?lang=ja, rewritten here in next.config.ts. The same page for every
// visitor: the search, a style or a branch in the address are read in the browser. One city's page,
// /?city=<slug>, is in/[city].
export const metadata: Metadata = homeMetadata('ja');

// The listing changes as events are added and approved; a minute is fresh enough.
export const revalidate = 60;

export default function Page() {
  return <HomePage lang="ja" />;
}
