import { directoryMetadata } from '@/components/seo-meta';
import { headIn, pageIn } from '@/kd/lang-route';
import { directoryRoute } from '@/kd/web/directory/page';

export const revalidate = 300;

// /a/style/<style>?lang=<language>, rewritten here in next.config.ts. Rendered on the first visit, then served from cache.
export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn((lang) => directoryMetadata((slug) => `style:${slug}`, lang));
export default pageIn((lang) => directoryRoute((slug) => ({ style: slug }), lang));
