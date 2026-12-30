import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteDraft } from '@/app/actions';
import { ReleaseBody } from '@/components/release-body';
import { ReleaseForm } from '@/components/release-form';
import { Tag } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { COUNTRIES } from '@/lib/countries';
import type { Release } from '@/lib/data';
import { one } from '@/lib/db';
import { industries, toInput } from '@/lib/release-input';
import { STATUS } from '@/lib/site';
export default async function Mine({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { id } = await params; const u = await requireUser(`/dashboard/${id}`);
  const r = /^[0-9a-f-]{36}$/.test(id) ? await one<Release>('select * from pc_releases where id = $1 and user_id = $2', [id, u.id]) : undefined;
  if (!r) notFound();
  const editable = r.status === 'draft' || r.status === 'changes';
  return <>
    <div><Link className="link" href="/dashboard">Your releases</Link><div className="row between"><h1>{editable ? 'Edit release' : 'Your release'}</h1><Tag status={r.status} label={STATUS[r.status]} /></div></div>
    {(await searchParams).sent && r.status === 'submitted' && <p className="note ok" role="status"><strong>Sent for review.</strong> We will email {u.email} when an editor has read it.</p>}
    {r.review_note && r.status !== 'published' && <div className="note warn"><strong>Note from the editor</strong><p style={{ whiteSpace: 'pre-wrap' }}>{r.review_note}</p></div>}
    {r.status === 'published' && <div className="stats"><div><b>{r.views.toLocaleString('en')}</b>Views</div><Link href={`/news/${encodeURIComponent(r.slug!)}`}><b style={{ fontSize: '1.2rem' }}>Open the live page</b>Share this address with your audience</Link></div>}
    {editable ? <ReleaseForm id={r.id} initial={toInput(r)} industries={industries} countries={COUNTRIES} /> : <div className="sheet" style={{ borderRadius: 14, padding: 'clamp(1.2rem,4vw,3rem)' }}><ReleaseBody r={r} /></div>}
    {(editable || r.status === 'rejected') && <details><summary className="muted" style={{ cursor: 'pointer', minHeight: 44 }}>Delete this release</summary><form action={deleteDraft} className="row"><input type="hidden" name="id" value={r.id} /><p>This cannot be undone.</p><button className="btn danger sm">Delete permanently</button></form></details>}
  </>;
}
