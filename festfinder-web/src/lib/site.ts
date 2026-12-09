/** What every page of the site shares in its head, whichever look renders it. */
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/api';

import { SOCIAL } from '@/kd/social';

/** The brand's channels and the other ways people spell it (kd/social.ts; the API's `siteNodes` says the same). */
const SITE_SAME_AS = [SOCIAL.instagram, SOCIAL.facebook];
const SITE_ALT_NAMES = ['Feest Finder', 'Feestfinder', 'FeestFinder Asia', 'feestfinder.com'];

/** FeestFinder itself as a search engine reads it: the home page's JSON-LD, which names the site and the brand. */
export const siteGraph = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'FeestFinder', alternateName: SITE_ALT_NAMES, url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/ui/assets/apple-touch-icon.png`, width: 180, height: 180 },
      description: 'EDM club nights, raves and festivals in Vietnam and Asia.', email: 'hello@feestfinder.com', sameAs: SITE_SAME_AS,
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'FeestFinder', alternateName: SITE_ALT_NAMES, inLanguage: ['vi', 'en'], publisher: { '@id': `${SITE_URL}/#organization` } },
  ],
});

export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'FeestFinder — club, rave và lễ hội EDM', template: '%s · FeestFinder' },
  description:
    'Tìm club, rave và lễ hội EDM tối nay và cuối tuần này. EDM club nights, raves and festivals in Asia.',
  applicationName: 'FeestFinder',
  openGraph: { siteName: 'FeestFinder', locale: 'vi_VN', alternateLocale: ['en_US'], type: 'website' },
  // The ICO first with its size, so browsers that read SVG favicons still choose the SVG: the
  // logo pack v2 flag pole on its own dark tile, which reads on a light or a dark tab bar.
  icons: {
    icon: [
      { url: '/ui/assets/favicon.ico', sizes: '32x32' },
      { url: '/ui/assets/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: { url: '/ui/assets/apple-touch-icon.png', sizes: '180x180' },
  },
  // Installed from any page on an iPhone (growth plan card F): its name and the status bar over the dark page.
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'FeestFinder' },
};
