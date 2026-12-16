import type { Metadata } from 'next';
import { treeMetadata, TreeRoute } from '@/kd/web/edm/page';

// /edm?lang=th, rewritten here in next.config.ts.
export const revalidate = 60;

export const metadata: Metadata = treeMetadata('th');

export default function Page() {
  return <TreeRoute lang="th" />;
}
