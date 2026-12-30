import Link from 'next/link';
import { Tag } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import type { Post } from '@/lib/data';
import { q } from '@/lib/db';
import { formatDate } from '@/lib/site';
export default async function Posts() {
  await requireAdmin(); const rows = await q<Post>('select * from pc_posts order by updated_at desc limit 500');
  return <><div><Link className="btn sm" href="/admin/posts/new">Write a blog post</Link></div>{rows.length ? <div className="scroll"><table><thead><tr><th>Title</th><th>Status</th><th>Author</th><th>Updated</th></tr></thead><tbody>{rows.map((p) => <tr key={p.id}><td><Link href={`/admin/posts/${p.id}`}>{p.title}</Link></td><td><Tag status={p.status} label={p.status === 'published' ? 'Published' : 'Draft'} /></td><td>{p.author}</td><td style={{ whiteSpace: 'nowrap' }}>{formatDate(p.updated_at)}</td></tr>)}</tbody></table></div> : <p className="muted">No articles yet.</p>}</>;
}
