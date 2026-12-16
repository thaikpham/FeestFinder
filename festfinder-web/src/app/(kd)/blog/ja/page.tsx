import type { Metadata } from 'next';
import { blogMetadata, BlogPage } from '@/kd/web/blog/page';

// /blog?lang=ja, rewritten here in next.config.ts.
export const revalidate = 60;

export const metadata: Metadata = blogMetadata('ja');

export default function Page() {
  return <BlogPage lang="ja" />;
}
