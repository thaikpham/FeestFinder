import { stageMetadata, stageParams, stageRoute } from '@/kd/web/learn/page';

// /blog/hoc/<stage>?lang=en, rewritten here in next.config.ts.
export const revalidate = 60;

export const generateStaticParams = stageParams;
export const generateMetadata = stageMetadata('en');
export default stageRoute('en');
