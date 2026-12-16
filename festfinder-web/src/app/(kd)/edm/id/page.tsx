import type { Metadata } from 'next';
import { treeMetadata, TreeRoute } from '@/kd/web/edm/page';

// /edm?lang=id, rewritten here in next.config.ts.
export const revalidate = 60;

export const metadata: Metadata = treeMetadata('id');

export default function Page() {
  return <TreeRoute lang="id" />;
}
