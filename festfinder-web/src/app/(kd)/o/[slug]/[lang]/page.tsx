import { notFound } from 'next/navigation';
import { seoMetadata } from '@/components/seo-meta';
import { headIn, pageIn } from '@/kd/lang-route';
import { OrgPage, loadOrg } from '@/kd/web/org/page';

export const revalidate = 300;

// /o/<slug>?lang=<language>, rewritten here in next.config.ts.
// Rendered on the first visit, then served from cache and refreshed in the background.
export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn((lang) => seoMetadata('organizers', lang));

export default pageIn<{ slug: string }>((lang) => async ({ params }) => {
  const data = await loadOrg((await params).slug, lang);
  if (!data) notFound();
  return <OrgPage org={data.org} seo={data.seo} lang={lang} />;
});
