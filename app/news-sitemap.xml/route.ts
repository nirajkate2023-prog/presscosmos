import { q } from '@/lib/db';
import { abs, SITE } from '@/lib/site';
import { escapeXml as x } from '@/lib/text.mjs';
export const dynamic = 'force-dynamic';
export async function GET() {
  const rows = await q<{ slug: string; title: string; language: string; published_at: Date }>("select slug, title, language, published_at from pc_releases where status='published' and published_at > utc_timestamp(3) - interval 2 day order by published_at desc limit 1000");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${rows.map((r) => `<url><loc>${x(abs(`/news/${encodeURIComponent(r.slug)}`))}</loc><news:news><news:publication><news:name>${x(SITE.name)}</news:name><news:language>${r.language === 'zh' ? 'zh-cn' : x(r.language)}</news:language></news:publication><news:publication_date>${r.published_at.toISOString()}</news:publication_date><news:title>${x(r.title)}</news:title></news:news></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
