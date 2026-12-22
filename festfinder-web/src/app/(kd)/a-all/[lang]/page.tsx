import { everyLineLang, headIn, pageIn } from '@/kd/lang-route';
import { directoryMetadataRoute, directoryRoute } from '@/kd/web/directory/page';

// /a?lang=<language>, rewritten here in next.config.ts (its filters go to /a-search); beside /a, where /a/<word> is an
// artist. Built ahead of time, refreshed each minute (loadDir's 60 s fetch is the shortest).
export const revalidate = 60;

export const generateStaticParams = everyLineLang;
export const generateMetadata = headIn((lang) => directoryMetadataRoute(() => 'all', lang));
export default pageIn((lang) => directoryRoute(() => ({}), lang));
