import Link from 'next/link';
import { notFound } from 'next/navigation';
import { decide } from '@/app/actions';
import { ReleaseBody } from '@/components/release-body';
import { ReleaseForm } from '@/components/release-form';
import { Tag } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { COUNTRIES } from '@/lib/countries';
import type { Release } from '@/lib/data';
import { one } from '@/lib/db';
import { blankRelease, industries, toInput } from '@/lib/release-input';
import { PLANS, planName, STATUS } from '@/lib/site';
export default async function Review({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; edit?: string }> }) {
  const admin = await requireAdmin(); const { id } = await params; const s = await searchParams;
  if (id === 'new') return <><h2>Write a release</h2><ReleaseForm admin id={null} initial={blankRelease(admin)} industries={industries} countries={COUNTRIES} /></>;
  const r = /^[0-9a-f-]{36}$/.test(id) ? await one<Release & { email: string | null; uname: string | null }>('select r.*, u.email, u.name as uname from pc_releases r left join pc_user u on u.id = r.user_id where r.id = $1', [id]) : undefined;
  if (!r) notFound();
  if (s.edit) return <><Link className="link" href={`/admin/releases/${id}`}>Back to review</Link><ReleaseForm admin id={id} initial={toInput(r)} industries={industries} countries={COUNTRIES} /></>;
  const plan = PLANS.find((p) => p.id === r.plan);
  return <>
    <div className="row between"><div className="row"><Tag status={r.status} label={STATUS[r.status]} /><span className="muted" style={{ overflowWrap: 'anywhere' }}>From {r.uname ?? 'a deleted user'}{r.email && `, ${r.email}`}</span></div><div className="row">{r.status === 'published' && <Link className="btn ghost sm" href={`/news/${encodeURIComponent(r.slug!)}`}>Open live page</Link>}<Link className="btn ghost sm" href={`/admin/releases/${id}?edit=1`}>Edit</Link></div></div>
    {s.error && <p className="note bad" role="alert">{s.error}</p>}
    {r.review_note && <div className="note warn"><strong>Last note sent</strong><p style={{ whiteSpace: 'pre-wrap' }}>{r.review_note}</p></div>}
    <form action={decide} className="panel"><input type="hidden" name="id" value={id} />
      <div className="row between"><p><strong>{planName(r.plan)}</strong>{plan && `, $${plan.price} ${plan.unit}`}. {r.paid ? 'Payment received.' : 'Payment not received yet.'}</p><button className="btn ghost sm" name="act" value="paid">{r.paid ? 'Mark as not paid' : 'Mark as paid'}</button></div>
      <div className="field"><label htmlFor="note">Note to the customer</label><textarea className="input" id="note" name="note" maxLength={2000} /><span className="hint">Required for everything except publishing. For payment, include a payment link or bank details. It is emailed to the customer.</span></div>
      <div className="row">{r.status !== 'published' && <button className="btn" name="act" value="publish">{r.paid ? 'Publish' : 'Publish without payment'}</button>}{r.status === 'submitted' && <>{!r.paid && <button className="btn ghost" name="act" value="accept">Accept and ask for payment</button>}<button className="btn ghost" name="act" value="changes">Ask for changes</button><button className="btn danger" name="act" value="rejected">Decline</button></>}{r.status === 'published' && <button className="btn danger" name="act" value="removed">Take down</button>}</div></form>
    <div className="sheet" style={{ borderRadius: 14, padding: 'clamp(1.2rem,4vw,3rem)' }}><ReleaseBody r={r} /></div>
  </>;
}
