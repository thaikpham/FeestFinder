import type { Metadata } from 'next';
import { KdProvider } from '@/kd/runtime';
import { WebNav } from '@/kd/web/chrome';
import { FanProfile } from '@/kd/web/fan/page';
import { langOf } from '@/kd/copy';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// The signed-in person's own page: nothing here for a search engine.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const en = (await searchParams).lang === 'en';
  return { title: en ? 'My profile' : 'Hồ sơ của tôi', robots: { index: false, follow: false } };
}

export default async function Page({ searchParams }: Props) {
  const lang = langOf((await searchParams).lang);
  return (
    <KdProvider lang={lang}>
      <div className="flex min-h-dvh flex-col" lang={lang}>
        <WebNav lang={lang} current="me" />
        <main id="main" className="min-h-dvh"><FanProfile lang={lang} /></main>
      </div>
    </KdProvider>
  );
}
