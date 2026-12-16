import { notFound } from 'next/navigation';
import { seoMetadata } from '@/components/seo-meta';
import { headIn, pageIn } from '@/kd/lang-route';
import { ArtistPage, loadArtist } from '@/kd/web/artist/page';

export const revalidate = 300;

// /a/<slug>?lang=<language>, rewritten here in next.config.ts.
// Rendered on the first visit, then served from cache and refreshed in the background.
export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn((lang) => seoMetadata('artists', lang));

export default pageIn<{ slug: string }>((lang) => async ({ params }) => {
  const data = await loadArtist((await params).slug, lang);
  if (!data) notFound();
  return <ArtistPage data={data.data} seo={data.seo} lang={lang} />;
});
