import { branchMetadata, branchParams, branchRoute } from '@/kd/web/edm/page';

// /edm/<branch>?lang=en, rewritten here in next.config.ts.
export const revalidate = 60;

export const generateStaticParams = branchParams;
export const generateMetadata = branchMetadata('en');
export default branchRoute('en');
