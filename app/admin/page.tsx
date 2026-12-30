import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { formatDate, planName } from '@/lib/site';
import type { Release } from '@/lib/data';
export default async function Admin() {
  await requireAdmin();
  const [n, queue] = await Promise.all([
    one<Record<string, number>>(`select (select count(*)::int from pc_releases where status='submitted') waiting, (select count(*)::int from pc_releases where status='published') live,
      (select coalesce(sum(views),0)::int from pc_releases) views, (select count(*)::int from pc_user where "emailVerified") users, (select count(*)::int from pc_messages where not handled) messages`),
    q<Release>("select * from pc_releases where status='submitted' order by (plan='featured') desc, submitted_at limit 10"),
  ]);
  return <>
    <div className="stats"><Link href="/admin/releases"><b>{n!.waiting}</b>Waiting for review</Link><Link href="/admin/releases?status=published"><b>{n!.live}</b>Published releases</Link><div><b>{n!.views.toLocaleString('en')}</b>Release views</div><Link href="/admin/users"><b>{n!.users}</b>Verified users</Link><Link href="/admin/messages"><b>{n!.messages}</b>Open messages</Link></div>
    <div className="row"><Link className="btn sm" href="/admin/releases/new">Write a release</Link><Link className="btn ghost sm" href="/admin/posts/new">Write a blog post</Link></div>
    <section className="stack"><h2>Review next</h2>{queue.length ? <div className="scroll"><table><thead><tr><th>Headline</th><th>Company</th><th>Plan</th><th>Submitted</th></tr></thead><tbody>{queue.map((r) => <tr key={r.id}><td><Link href={`/admin/releases/${r.id}`}>{r.title}</Link></td><td>{r.company}</td><td>{planName(r.plan)}</td><td style={{ whiteSpace: 'nowrap' }}>{formatDate(r.submitted_at, true)}</td></tr>)}</tbody></table></div> : <p className="muted">Nothing is waiting for review.</p>}</section>
  </>;
}
