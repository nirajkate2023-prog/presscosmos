import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ViewPing } from '@/components/motion';
import { ReleaseBody } from '@/components/release-body';
import { Crumbs, JsonLd, ReleaseList } from '@/components/ui';
import { industryName } from '@/content/industries';
import { findReleases, releaseBySlug } from '@/lib/data';
import { abs, SITE } from '@/lib/site';
import { plainText, wordCount } from '@/lib/text.mjs';

export const revalidate = 300;
export const generateStaticParams = async () => [];
type P = { params: Promise<{ slug: string }> };
const load = cache(async (p: P['params']) => { const { slug } = await p; let s = slug; try { s = decodeURIComponent(slug); } catch {} return releaseBySlug(s); });

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await load(params); if (!r) return { title: 'Release not found' };
  return {
    title: r.title, description: r.summary.slice(0, 300), alternates: { canonical: `/news/${r.slug}` },
    openGraph: { type: 'article', title: r.title, description: r.summary, publishedTime: r.published_at!.toISOString?.() ?? String(r.published_at), images: [r.image_id ? `/media/${r.image_id}` : '/og'] },
  };
}
export default async function ReleasePage({ params }: P) {
  const r = await load(params); if (!r) notFound();
  const more = (await findReleases({ industry: r.industry })).rows.filter((x) => x.id !== r.id).slice(0, 3);
  const url = abs(`/news/${encodeURIComponent(r.slug!)}`);
  return (
    <main>
      <div className="sheet"><div className="wrap stack" style={{ gap: '2rem' }}>
        <Crumbs trail={[['News', '/news'], [industryName(r.industry), `/industry/${r.industry}`]]} />
        <ReleaseBody r={r} />
      </div></div>
      <ViewPing id={r.id} />
      {more.length > 0 && <section className="wrap section tight"><div className="head-row"><h2>More in {industryName(r.industry)}</h2><Link className="link" href={`/industry/${r.industry}`}>See all</Link></div><ReleaseList rows={more} /></section>}
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'NewsArticle', headline: r.title.slice(0, 110), description: r.summary, inLanguage: r.language,
        datePublished: r.published_at, dateModified: r.updated_at > r.published_at! ? r.updated_at : r.published_at, mainEntityOfPage: url, url,
        ...(r.image_id ? { image: [abs(`/media/${r.image_id}`)] } : {}), articleSection: industryName(r.industry), wordCount: wordCount(r.body), articleBody: plainText(r.body),
        author: { '@type': 'Organization', name: r.company, ...(r.website ? { url: r.website } : {}) },
        publisher: { '@type': 'Organization', '@id': `${SITE.url}/#org`, name: SITE.name }, isAccessibleForFree: true,
        ...(r.country ? { contentLocation: { '@type': 'Place', name: [r.city, r.country].filter(Boolean).join(', ') } } : {}),
      }} />
    </main>
  );
}
