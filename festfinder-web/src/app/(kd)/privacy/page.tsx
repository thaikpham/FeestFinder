import type { Metadata } from 'next';
import { PRIVACY } from '@/kd/web/privacy/copy';
import { langOf, sitePageMetadata, type SearchProps } from '@/kd/web/about/meta';
import { PrivacyPage } from '@/kd/web/privacy/page';

// /privacy, and /privacy?lang=en in English.
export async function generateMetadata({ searchParams }: SearchProps): Promise<Metadata> {
  return sitePageMetadata('/privacy', PRIVACY.title, PRIVACY.metaDesc, await langOf(searchParams));
}

export default async function Page({ searchParams }: SearchProps) {
  return <PrivacyPage lang={await langOf(searchParams)} />;
}
