import type { Metadata } from 'next';
import { pageIn } from '@/kd/lang-route';
import { directoryRoute } from '@/kd/web/directory/page';

// Rendered on request, like /a.
export const dynamic = 'force-dynamic';

// The names events list that nobody runs yet (lineups, Feest Radar), apart from the
// directory (D13). Kept out of search engines: the artist pages themselves are indexed.
export const metadata: Metadata = { title: { absolute: 'Not run by anyone yet · Artists · FeestFinder' }, robots: { index: false, follow: true } };

export default pageIn((lang) => directoryRoute(() => ({ unclaimed: true }), lang, { query: true }));
