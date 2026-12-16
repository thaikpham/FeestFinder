import { branchMetadata, branchParams, branchRoute } from '@/kd/web/edm/page';

// /edm/<branch>?lang=th, rewritten here in next.config.ts.
export const revalidate = 60;

export const generateStaticParams = branchParams;
export const generateMetadata = branchMetadata('th');
export default branchRoute('th');
