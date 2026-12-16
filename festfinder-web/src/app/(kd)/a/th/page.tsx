import { directoryMetadataRoute, directoryRoute } from '@/kd/web/directory/page';

// /a?lang=th, rewritten here in next.config.ts (its filters go to /a-search). Built ahead of time, refreshed each minute (loadDir's 60 s fetch is the shortest).
export const revalidate = 60;

const scope = () => ({});
export const generateMetadata = directoryMetadataRoute(() => 'all', 'th');
export default directoryRoute(scope, 'th');
