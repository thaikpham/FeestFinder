import type { Metadata } from 'next';
import { treeMetadata, TreeRoute } from '@/kd/web/edm/page';

// /edm?lang=ja, rewritten here in next.config.ts.
export const revalidate = 60;

export const metadata: Metadata = treeMetadata('ja');

export default function Page() {
  return <TreeRoute lang="ja" />;
}
