import type { Metadata } from 'next';
import { blogMetadata, BlogPage } from '@/kd/web/blog/page';

// /blog?lang=id, rewritten here in next.config.ts.
export const revalidate = 60;

export const metadata: Metadata = blogMetadata('id');

export default function Page() {
  return <BlogPage lang="id" />;
}
