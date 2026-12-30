import Link from 'next/link';
import { Tag } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import type { Release } from '@/lib/data';
import { q } from '@/lib/db';
import { formatDate, planName, STATUS } from '@/lib/site';
export default async function Releases({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin(); const s = await searchParams; const status = s.status && s.status in STATUS ? s.status : ''; const term = typeof s.q === 'string' ? s.q.slice(0, 100) : '';
  const rows = await q<Release>(`select * from pc_releases where ($1 = '' or status = $1) and ($2 = '' or instr(lower(concat(title, ' ', company)), lower($2)) > 0) order by (status='submitted') desc, (status='submitted' and plan='featured') desc, updated_at desc limit 200`, [status, term]);
  return <><form className="filters" style={{ gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr) auto' }}><div className="field"><label htmlFor="q">Search</label><input className="input" id="q" name="q" defaultValue={term} /></div><div className="field"><label htmlFor="status">Status</label><select className="input" id="status" name="status" defaultValue={status}><option value="">All</option>{Object.entries(STATUS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div><button className="btn">Filter</button></form>
    <div><Link className="btn sm" href="/admin/releases/new">Write a release</Link></div>
    {rows.length ? <div className="scroll"><table><thead><tr><th>Headline</th><th>Company</th><th>Status</th><th>Plan</th><th>Payment</th><th>Updated</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td><Link href={`/admin/releases/${r.id}`}>{r.title || 'Untitled draft'}</Link></td><td>{r.company}</td><td><Tag status={r.status} label={STATUS[r.status]} /></td><td>{planName(r.plan)}</td><td>{r.paid ? 'Paid' : 'Not paid'}</td><td style={{ whiteSpace: 'nowrap' }}>{formatDate(r.updated_at)}</td></tr>)}</tbody></table></div> : <p className="muted">No releases match.</p>}</>;
}
