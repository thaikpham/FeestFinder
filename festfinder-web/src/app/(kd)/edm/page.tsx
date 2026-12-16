import type { Metadata } from 'next';
import { treeMetadata, TreeRoute } from '@/kd/web/edm/page';

// The EDM tree (owner, 2026-12-11): the fourteen branches of electronic music, slowest first.
export const revalidate = 60;

export const metadata: Metadata = treeMetadata('vi');

export default function Page() {
  return <TreeRoute lang="vi" />;
}
