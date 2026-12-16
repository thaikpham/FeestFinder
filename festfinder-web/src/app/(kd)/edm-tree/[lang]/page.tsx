import { everyLineLang, headIn, pageIn } from '@/kd/lang-route';
import { treeMetadata, TreeRoute } from '@/kd/web/edm/page';

// /edm?lang=<language>, rewritten here in next.config.ts; beside /edm, where /edm/<word> is a branch.
export const revalidate = 60;

export const generateStaticParams = everyLineLang;
export const generateMetadata = headIn((lang) => () => treeMetadata(lang));
export default pageIn((lang) => () => <TreeRoute lang={lang} />);
