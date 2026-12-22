import type { Metadata } from 'next';
import { blogMetadata, BlogPage } from '@/kd/web/blog/page';

// The EDM tree over the blog's posts (owner, 2026-12-16); /edm redirects here.
export const revalidate = 60;

export const metadata: Metadata = blogMetadata('vi');

export default function Page() {
  return <BlogPage lang="vi" />;
}
