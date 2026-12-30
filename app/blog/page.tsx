import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { livePosts } from '@/lib/data';
import { formatDate } from '@/lib/site';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Blog: writing and publishing press releases', description: 'Practical guides to writing press releases, getting found in search and AI answers, and timing an announcement.', alternates: { canonical: '/blog' } };
export default async function Blog() {
  const posts = await livePosts();
  return <main><PageHead title="Blog" lead="Practical guides to writing, timing and publishing company news." trail={[['Blog', '/blog']]} /><div className="wrap section tight">
    {posts.length ? <div className={`cards${posts.length % 3 === 1 ? ' pairs' : ''}`}>{posts.map((p) => <Link key={p.id} className="card spot" href={`/blog/${p.slug}`}>{p.image_id && <img className="pic" src={`/media/${p.image_id}`} alt="" loading="lazy" />}<span className="muted small">{formatDate(p.published_at)}</span><h2 style={{ fontSize: '1.4rem', lineHeight: 1.2 }}>{p.title}</h2><p className="muted">{p.summary}</p></Link>)}</div> : <div className="empty"><p>No articles yet.</p></div>}
  </div></main>;
}
