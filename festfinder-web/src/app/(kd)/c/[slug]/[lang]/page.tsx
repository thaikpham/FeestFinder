import { notFound } from 'next/navigation';
import { seoMetadata } from '@/components/seo-meta';
import { headIn, pageIn } from '@/kd/lang-route';
import { CollectionPage, loadCollection } from '@/kd/web/collection/page';

export const revalidate = 300;

// /c/<slug>?lang=<language>, rewritten here in next.config.ts.
// Rendered on the first visit, then served from cache and refreshed in the background.
export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn((lang) => seoMetadata('collections', lang));

export default pageIn<{ slug: string }>((lang) => async ({ params }) => {
  const data = await loadCollection((await params).slug, lang);
  if (!data) notFound();
  return <CollectionPage col={data.col} seo={data.seo} lang={lang} />;
});
