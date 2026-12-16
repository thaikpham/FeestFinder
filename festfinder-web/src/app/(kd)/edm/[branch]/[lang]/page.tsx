import { headIn, pageIn } from '@/kd/lang-route';
import { branchMetadata, branchRoute } from '@/kd/web/edm/page';

// /edm/<branch>?lang=<language>, rewritten here in next.config.ts. Rendered on the first visit, then served from cache.
export const revalidate = 60;

export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn(branchMetadata);
export default pageIn(branchRoute);
