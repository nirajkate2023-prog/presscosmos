import type { MetadataRoute } from 'next';
import { abs, SITE } from '@/lib/site';
// AI crawlers are welcome: being readable by assistants is part of the service.
// A temporary Hostinger address is for checking the site, so search engines are kept out until the real domain is set.
const temporary = /\.hostingersite\.com$/.test(new URL(SITE.url).hostname);
export default (): MetadataRoute.Robots => temporary ? { rules: { userAgent: '*', disallow: '/' } } : ({ rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin', '/dashboard'] }, sitemap: [abs('/sitemap.xml'), abs('/news-sitemap.xml')] });
