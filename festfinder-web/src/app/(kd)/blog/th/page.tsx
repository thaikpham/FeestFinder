import type { Metadata } from 'next';
import { blogMetadata, BlogPage } from '@/kd/web/blog/page';

// /blog?lang=th, rewritten here in next.config.ts.
export const revalidate = 60;

export const metadata: Metadata = blogMetadata('th');

export default function Page() {
  return <BlogPage lang="th" />;
}
