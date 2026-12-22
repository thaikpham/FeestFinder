import { notFound } from 'next/navigation';
import { seoMetadata } from '@/components/seo-meta';
import { headIn, pageIn } from '@/kd/lang-route';
import { EventPage, loadEvent } from '@/kd/web/event/page';

export const revalidate = 60;

// /e/<slug>?lang=<language>, rewritten here in next.config.ts.
// Rendered on the first visit, then served from cache and refreshed in the background.
export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn((lang) => seoMetadata('events', lang));

export default pageIn<{ slug: string }>((lang) => async ({ params }) => {
  const data = await loadEvent((await params).slug, lang);
  if (!data) notFound();
  return <EventPage ev={data.ev} seo={data.seo} lang={lang} />;
});
