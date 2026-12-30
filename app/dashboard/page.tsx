import Link from 'next/link';
import { LogoutButton } from '@/components/auth-forms';
import { Tag } from '@/components/ui';
import { isAdmin, requireUser } from '@/lib/auth';
import type { Release } from '@/lib/data';
import { q } from '@/lib/db';
import { formatDate, planName, STATUS } from '@/lib/site';
export default async function Dashboard() {
  const u = await requireUser();
  const rows = await q<Release>('select * from pc_releases where user_id = $1 order by updated_at desc limit 200', [u.id]);
  const live = rows.filter((r) => r.status === 'published');
  return <>
    <div className="row between"><div><h1>Your releases</h1><p className="muted" style={{ overflowWrap: 'anywhere' }}>{u.email}</p></div><div className="row">{isAdmin(u) && <Link className="btn ghost sm" href="/admin">Admin panel</Link>}<LogoutButton /><Link className="btn sm" href="/dashboard/new">New release</Link></div></div>
    {rows.length > 0 && <div className="stats"><div><b>{live.length}</b>Published</div><div><b>{rows.filter((r) => r.status === 'submitted').length}</b>In review</div><div><b>{live.reduce((n, r) => n + r.views, 0).toLocaleString('en')}</b>Total views</div></div>}
    {rows.length ? <div className="scroll"><table><thead><tr><th>Headline</th><th>Status</th><th>Plan</th><th>Views</th><th>Updated</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td><Link href={`/dashboard/${r.id}`}>{r.title || 'Untitled draft'}</Link></td><td><Tag status={r.status} label={STATUS[r.status]} /></td><td>{planName(r.plan)}</td><td>{r.status === 'published' ? r.views.toLocaleString('en') : ''}</td><td style={{ whiteSpace: 'nowrap' }}>{formatDate(r.updated_at)}</td></tr>)}</tbody></table></div>
      : <div className="empty"><h2>Write your first release</h2><p className="muted">It takes four short steps, and your draft is saved as you go.</p><Link className="btn" href="/dashboard/new">Start a release</Link></div>}
  </>;
}
