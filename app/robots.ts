import type { MetadataRoute } from 'next';
import { abs } from '@/lib/site';
// AI crawlers are welcome: being readable by assistants is part of the service.
export default (): MetadataRoute.Robots => ({ rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin', '/dashboard'] }, sitemap: [abs('/sitemap.xml'), abs('/news-sitemap.xml')] });
