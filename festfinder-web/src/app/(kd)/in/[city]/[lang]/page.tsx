import { homeMetadata } from '@/components/seo-meta';
import { headIn, pageIn } from '@/kd/lang-route';
import { cityPage } from '@/kd/web/list/city';

// /?city=<slug>&lang=<language> while nothing else narrows the list, rewritten here in next.config.ts.
// Rendered on the first visit, then served from cache.
export const revalidate = 60;

export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn((lang) => () => homeMetadata(lang));
export default pageIn(cityPage);
