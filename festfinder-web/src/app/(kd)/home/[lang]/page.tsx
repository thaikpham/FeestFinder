import { homeMetadata } from '@/components/seo-meta';
import { everyLineLang, headIn, pageIn } from '@/kd/lang-route';
import { HomePage } from '@/kd/web/list/page';

// /?lang=<any language but Vietnamese and English>, rewritten here in next.config.ts. The same page for
// every visitor: the search, a style or a branch in the address are read in the browser. One city's page,
// /?city=<slug>, is in/[city].
export const generateStaticParams = everyLineLang;
export const generateMetadata = headIn((lang) => () => homeMetadata(lang));

// The listing changes as events are added and approved; a minute is fresh enough.
export const revalidate = 60;

export default pageIn((lang) => () => <HomePage lang={lang} />);
