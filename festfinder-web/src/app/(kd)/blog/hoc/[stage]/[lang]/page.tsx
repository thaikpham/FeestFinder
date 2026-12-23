import { headIn, pageIn } from '@/kd/lang-route';
import { stageMetadata, stageRoute } from '@/kd/web/learn/page';

// /blog/hoc/<stage>?lang=<language>, rewritten here in next.config.ts. Rendered on the first visit, then served from cache.
export const revalidate = 60;

export async function generateStaticParams() {
  return [];
}

export const generateMetadata = headIn(stageMetadata);
export default pageIn(stageRoute);
