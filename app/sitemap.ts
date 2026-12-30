import type { MetadataRoute } from 'next';
import { DOCS } from '@/content/legal';
import { INDUSTRIES } from '@/content/industries';
import { q } from '@/lib/db';
import { abs } from '@/lib/site';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [rel, posts, cos] = await Promise.all([
    q<{ slug: string; updated_at: Date }>("select slug, updated_at from pc_releases where status='published' order by published_at desc limit 45000"),
    q<{ slug: string; updated_at: Date }>("select slug, updated_at from pc_posts where status='published' limit 2000"),
    q<{ company_slug: string; u: Date }>("select company_slug, max(updated_at) as u from pc_releases where status='published' and company_slug <> '' group by 1 order by u desc limit 2000"),
  ]);
  return [
    ...['/', '/news', '/industries', '/pricing', '/how-it-works', '/submit', '/blog', '/about', '/faq', '/contact', ...DOCS.map((d) => `/${d.slug}`), ...INDUSTRIES.map((i) => `/industry/${i.slug}`)].map((p) => ({ url: abs(p) })),
    ...rel.map((r) => ({ url: abs(`/news/${encodeURIComponent(r.slug)}`), lastModified: r.updated_at })),
    ...posts.map((r) => ({ url: abs(`/blog/${encodeURIComponent(r.slug)}`), lastModified: r.updated_at })),
    ...cos.map((r) => ({ url: abs(`/company/${encodeURIComponent(r.company_slug)}`), lastModified: r.u })),
  ];
}
