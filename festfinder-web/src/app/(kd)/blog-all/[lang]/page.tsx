import { everyLineLang, headIn, pageIn } from '@/kd/lang-route';
import { blogMetadata, BlogPage } from '@/kd/web/blog/page';

// /blog?lang=<any language but Vietnamese and English>, rewritten here in next.config.ts; held apart from
// /blog, where /blog/<word> is a post. The EDM tree over the posts (owner, 2026-12-16).
export const revalidate = 60;

export const generateStaticParams = everyLineLang;
export const generateMetadata = headIn((lang) => () => blogMetadata(lang));
export default pageIn((lang) => () => <BlogPage lang={lang} />);
