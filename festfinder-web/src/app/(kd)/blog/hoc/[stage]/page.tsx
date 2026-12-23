import { stageMetadata, stageParams, stageRoute } from '@/kd/web/learn/page';

// A stage of the course: its lessons, test and words.
export const revalidate = 60;

export const generateStaticParams = stageParams;
export const generateMetadata = stageMetadata('vi');
export default stageRoute('vi');
