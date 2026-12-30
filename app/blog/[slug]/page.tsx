import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Crumbs, JsonLd } from '@/components/ui';
import { livePosts, postBySlug } from '@/lib/data';
import { abs, formatDate, SITE } from '@/lib/site';
import { cleanHtml, wordCount } from '@/lib/text.mjs';
export const revalidate = 300;
export const generateStaticParams = async () => [];
type P = { params: Promise<{ slug: string }> };
const load = cache(async (p: P['params']) => { const { slug } = await p; let s = slug; try { s = decodeURIComponent(slug); } catch {} return postBySlug(s); });
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await load(params); if (!p) return {};
  return { title: p.title, description: p.summary.slice(0, 300), alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: 'article', title: p.title, description: p.summary, images: [p.image_id ? `/media/${p.image_id}` : '/og'] } };
}
export default async function PostPage({ params }: P) {
  const p = await load(params); if (!p) notFound();
  const more = (await livePosts(5)).filter((x) => x.id !== p.id).slice(0, 4);
  const url = abs(`/blog/${encodeURIComponent(p.slug)}`);
  return (
    <main><div className="sheet"><div className="wrap stack" style={{ gap: '2rem' }}>
      <Crumbs trail={[['Blog', '/blog'], [p.title, `/blog/${encodeURIComponent(p.slug)}`]]} />
      <article className="article"><div>
        <header><div className="meta"><span>{p.author}</span><time dateTime={new Date(p.published_at!).toISOString()}>{formatDate(p.published_at)}</time><span>{Math.max(1, Math.round(wordCount(p.body) / 220))} min read</span></div><h1>{p.title}</h1><p className="sum">{p.summary}</p></header>
        {p.image_id && <figure><img src={`/media/${p.image_id}`} alt={p.image_alt} fetchPriority="high" /></figure>}
        <div className="prose" dangerouslySetInnerHTML={{ __html: cleanHtml(p.body, { sponsored: false }) }} />
      </div><aside className="side">
        <section><h2>Ready to publish?</h2><p>Submit your release and an editor will review it.</p><p><Link href="/submit">Submit a press release</Link></p></section>
        {more.length > 0 && <section><h2>Read next</h2>{more.map((m) => <p key={m.id}><Link href={`/blog/${m.slug}`}>{m.title}</Link></p>)}</section>}
      </aside></article>
    </div></div>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title.slice(0, 110), description: p.summary, datePublished: p.published_at, dateModified: p.updated_at > p.published_at! ? p.updated_at : p.published_at, url, mainEntityOfPage: url, author: { '@type': 'Organization', name: p.author }, publisher: { '@type': 'Organization', '@id': `${SITE.url}/#org`, name: SITE.name }, ...(p.image_id ? { image: abs(`/media/${p.image_id}`) } : {}) }} /></main>
  );
}
