import { industryName } from '@/content/industries';
import { q } from '@/lib/db';
import type { Release } from '@/lib/data';
import { abs, SITE } from '@/lib/site';
import { escapeXml as x } from '@/lib/text.mjs';
export const dynamic = 'force-dynamic';
export async function GET() {
  const rows = await q<Release>("select * from pc_releases where status='published' order by published_at desc limit 50");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>${SITE.name}</title><link>${SITE.url}</link><description>Latest press releases</description><atom:link href="${abs('/feed.xml')}" rel="self" type="application/rss+xml"/>${rows.map((r) => { const u = x(abs(`/news/${encodeURIComponent(r.slug!)}`)); return `<item><title>${x(r.title)}</title><link>${u}</link><guid isPermaLink="true">${u}</guid><pubDate>${r.published_at!.toUTCString()}</pubDate><dc:creator>${x(r.company)}</dc:creator><category>${x(industryName(r.industry))}</category><description>${x(r.summary)}</description></item>`; }).join('')}</channel></rss>`, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}
