import { directoryMetadataRoute, directoryRoute } from '@/kd/web/directory/page';

// The signed-out artist directory: built ahead of time and refreshed each minute (loadDir's 60 s fetch is the shortest) (ISR). Its filters in
// the address are /a-search (next.config.ts), rendered on request.
export const revalidate = 60;

// The artist directory: every artist, next show first.

const scope = () => ({});
export const generateMetadata = directoryMetadataRoute(() => 'all', 'vi');
export default directoryRoute(scope, 'vi');
