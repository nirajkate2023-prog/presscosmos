import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deletePost } from '@/app/actions';
import { PostForm } from '@/components/post-form';
import { requireAdmin } from '@/lib/auth';
import type { Post } from '@/lib/data';
import { one } from '@/lib/db';
export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params;
  if (id === 'new') return <><h2>Write a blog post</h2><PostForm id={null} published={false} initial={{ slug: '', title: '', summary: '', body: '', author: 'Press Cosmos editorial team', image_id: null, image_alt: '' }} /></>;
  const p = /^[0-9a-f-]{36}$/.test(id) ? await one<Post>('select * from pc_posts where id = $1', [id]) : undefined; if (!p) notFound();
  return <><div className="row between"><h2>Edit blog post</h2>{p.status === 'published' ? <Link className="btn ghost sm" href={`/blog/${encodeURIComponent(p.slug)}`}>Open live page</Link> : <form action={deletePost}><input type="hidden" name="id" value={id} /><button className="btn danger sm">Delete draft</button></form>}</div>
    <PostForm key={p.id} id={p.id} published={p.status === 'published'} initial={{ slug: p.slug, title: p.title, summary: p.summary, body: p.body, author: p.author, image_id: p.image_id, image_alt: p.image_alt }} /></>;
}
