import { toggleHandled } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { formatDate } from '@/lib/site';
export default async function Messages() {
  await requireAdmin(); const rows = await q<{ id: string; name: string; email: string; topic: string; message: string; handled: boolean; created_at: Date }>('select * from pc_messages order by handled, created_at desc limit 200');
  if (!rows.length) return <p className="muted">No messages yet. The contact form delivers here.</p>;
  return <div className="stack">{rows.map((m) => <article className="panel" key={m.id} style={{ opacity: m.handled ? .65 : 1 }}><div className="row between"><div><strong>{m.topic}</strong><br /><span className="muted small">{m.name}, <a href={`mailto:${m.email}`}>{m.email}</a>, {formatDate(m.created_at, true)}</span></div><form action={toggleHandled}><input type="hidden" name="id" value={m.id} /><button className="btn ghost sm">{m.handled ? 'Reopen' : 'Mark as done'}</button></form></div><p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.message}</p></article>)}</div>;
}
