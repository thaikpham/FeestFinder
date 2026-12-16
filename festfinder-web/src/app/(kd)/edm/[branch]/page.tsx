import { branchMetadata, branchParams, branchRoute } from '@/kd/web/edm/page';

// One branch of the EDM tree: its sub-genres, styles, coming nights and artists.
export const revalidate = 60;

export const generateStaticParams = branchParams;
export const generateMetadata = branchMetadata('vi');
export default branchRoute('vi');
