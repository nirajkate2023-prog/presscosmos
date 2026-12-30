import { toggleBlock } from '@/app/actions';
import { Tag } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { formatDate } from '@/lib/site';
export default async function Users() {
  const me = await requireAdmin();
  const rows = await q<{ id: string; name: string; email: string; company: string; country: string; website: string; emailVerified: boolean; blocked: boolean; createdAt: Date; n: number }>('select u.*, (select count(*)::int from pc_releases r where r.user_id = u.id) as n from pc_user u order by u."createdAt" desc limit 500');
  return <div className="scroll"><table><thead><tr><th>User</th><th>Company</th><th>Country</th><th>Email check</th><th>Releases</th><th>Joined</th><th>Access</th></tr></thead><tbody>{rows.map((u) => <tr key={u.id}><td>{u.name}<br /><span className="muted small">{u.email}</span></td><td>{u.company}</td><td>{u.country}</td><td><Tag status={u.emailVerified ? 'published' : 'draft'} label={u.emailVerified ? 'Confirmed' : 'Not confirmed'} /></td><td>{u.n}</td><td style={{ whiteSpace: 'nowrap' }}>{formatDate(u.createdAt)}</td><td>{u.id === me.id ? 'You' : <form action={toggleBlock}><input type="hidden" name="id" value={u.id} /><button className={`btn sm ${u.blocked ? 'ghost' : 'danger'}`}>{u.blocked ? 'Unblock' : 'Block'}</button></form>}</td></tr>)}</tbody></table></div>;
}
