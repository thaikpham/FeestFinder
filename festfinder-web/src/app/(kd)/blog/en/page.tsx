import type { Metadata } from 'next';
import { blogMetadata, BlogPage } from '@/kd/web/blog/page';

// /blog?lang=en, rewritten here in next.config.ts.
export const revalidate = 60;

export const metadata: Metadata = blogMetadata('en');

export default function Page() {
  return <BlogPage lang="en" />;
}
