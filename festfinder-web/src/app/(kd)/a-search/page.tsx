import { directoryMetadata } from '@/components/seo-meta';
import { directoryRoute } from '@/kd/web/directory/page';
import { langOf } from '@/kd/copy';

// /a with a filter in its address (next.config.ts rewrites ?q, ?role, ?style, ?city, ?booking and
// ?upcoming here): the list those name, rendered on request, in the language its ?lang= names.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return directoryMetadata(() => 'all', langOf((await searchParams).lang))({ params: Promise.resolve({}) });
}

const scope = () => ({});
export default directoryRoute(scope, 'query', { query: true });
