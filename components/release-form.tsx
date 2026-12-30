'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useRef, useState, type ReactNode } from 'react';
import { saveRelease, submitRelease } from '@/app/actions';
import { isRtl, LANGUAGES, PLANS } from '@/lib/site';
import { ImageField } from './image-field';

const Editor = dynamic(() => import('./editor'), { ssr: false, loading: () => <div className="editor" style={{ minHeight: 380 }} /> });
export type ReleaseInput = { title: string; summary: string; body: string; language: string; industry: string; city: string; country: string; company: string; website: string; about: string; contact_name: string; contact_email: string; contact_phone: string; image_id: string | null; image_alt: string; plan: string };
const STEPS = ['Company', 'Release', 'Image', 'Plan and send'];

function FoldSend({ state, children }: { state: 'idle' | 'busy' | 'sent'; children: ReactNode }) {
  return <button className="btn send" data-state={state} disabled={state !== 'idle'}>{children}
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path className="page" d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4" /><path className="plane" d="M21 3 3 10.5l7 3 3 7zM21 3 10 13.5" /></svg></button>;
}

export function ReleaseForm({ id: first, initial, industries, countries, admin }: { id: string | null; initial: ReleaseInput; industries: [string, string][]; countries: string[]; admin?: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(first); const [d, setD] = useState(initial); const [step, setStep] = useState(0);
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle'); const [error, setError] = useState(''); const [saved, setSaved] = useState('');
  const top = useRef<HTMLHeadingElement>(null); const agreed = useRef<HTMLInputElement>(null); const saving = useRef<Promise<string | null> | null>(null);
  const set = (v: Partial<ReleaseInput>) => { setSaved(''); setD((x) => ({ ...x, ...v })); };

  // Saves run one after another, so a new release is never created twice.
  const idRef = useRef(first);
  const save = () => {
    const run = async (): Promise<string | null> => {
      setSaved('Saving');
      try {
        const r = await saveRelease(idRef.current, d);
        if (!r.ok) { setError(r.error); setSaved(''); return null; }
        if (!idRef.current) { idRef.current = r.id; setId(r.id); history.replaceState(null, '', admin ? `/admin/releases/${r.id}` : `/dashboard/${r.id}`); }
        setSaved('Saved'); return r.id;
      } catch { setError('We could not save. Check your connection and try again.'); setSaved(''); return null; }
    };
    return (saving.current = (saving.current ?? Promise.resolve(null)).then(run));
  };
  const go = (n: number) => { setError(''); if (d.title || d.body || d.company) void save(); setStep(n); requestAnimationFrame(() => top.current?.focus()); };
  const submit = async () => {
    setError('');
    if (admin) { setState('busy'); const ok = await save(); setState('idle'); if (ok) { router.push(`/admin/releases/${ok}`); router.refresh(); } return; }
    if (!agreed.current?.checked) return setError('Confirm that the release is accurate and yours to publish.');
    setState('busy');
    const rid = await save(); if (!rid) return setState('idle');
    try {
      const r = await submitRelease(rid);
      if (!r.ok) { setState('idle'); setError(r.error); if (r.step !== undefined) setStep(r.step); return; }
      setState('sent'); setTimeout(() => { router.push(`/dashboard/${rid}?sent=1`); router.refresh(); }, 950);
    } catch { setState('idle'); setError('We could not send it. Your draft is saved. Try again.'); }
  };
  const I = (k: keyof ReleaseInput, label: string, p: React.InputHTMLAttributes<HTMLInputElement> & { hint?: string } = {}) => { const { hint, ...rest } = p; return <div className="field"><label htmlFor={k}>{label}</label><input className="input" id={k} value={(d[k] as string) ?? ''} onChange={(e) => set({ [k]: e.target.value })} aria-describedby={hint ? `${k}-h` : undefined} {...rest} />{hint && <span className="hint" id={`${k}-h`}>{hint}</span>}</div>; };
  const S = (k: keyof ReleaseInput, label: string, opts: [string, string][], blank?: string) => <div className="field"><label htmlFor={k}>{label}</label><select className="input" id={k} value={(d[k] as string) ?? ''} onChange={(e) => set({ [k]: e.target.value })}>{blank && <option value="">{blank}</option>}{opts.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div>;
  const words = d.body.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const dir = isRtl(d.language) ? 'rtl' : undefined;

  return (
    <form className="stack" style={{ gap: '1.75rem', maxWidth: 860 }} noValidate onSubmit={(e) => { e.preventDefault(); if (step === 3) void submit(); else go(step + 1); }}>
      <nav className="stepper" aria-label="Steps">{STEPS.map((s, i) => <button type="button" key={s} className={i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>{i + 1}. {s}</button>)}</nav>
      {error && <p className="note bad" role="alert">{error}</p>}
      <div className="form pane" key={step}>
        <h2 ref={top} tabIndex={-1} style={{ outline: 'none' }}>{['Who is the news from?', 'Write the release', 'Add an image', admin ? 'Choose a plan' : 'Choose a plan and send'][step]}</h2>
        {step === 0 && <>
          <div className="two">{I('company', 'Company or organisation', { maxLength: 120, hint: 'Agencies: enter your client here.' })}{I('website', 'Company website', { inputMode: 'url', placeholder: 'https://' })}</div>
          <div className="two">{I('city', 'City', { maxLength: 80 })}{S('country', 'Country', countries.map((c) => [c, c]), 'Choose a country')}</div>
          <div className="field"><label htmlFor="about">About the company</label><textarea className="input" id="about" maxLength={800} value={d.about} dir={dir} onChange={(e) => set({ about: e.target.value })} /><span className="hint">Two or three sentences shown beside the release.</span></div>
          <h3>Media contact</h3><p className="hint">These details are public, so journalists can reach you.</p>
          <div className="two">{I('contact_name', 'Name')}{I('contact_email', 'Email', { type: 'email' })}{I('contact_phone', 'Phone (optional)', { type: 'tel' })}</div></>}
        {step === 1 && <>
          <div className="two">{S('industry', 'Industry', industries)}{S('language', 'Language', Object.entries(LANGUAGES))}</div>
          {I('title', 'Headline', { maxLength: 160, dir, hint: `Say who did what. ${d.title.length} characters; under 90 fits best in search results.` })}
          <div className="field"><label htmlFor="summary">Summary</label><textarea className="input" id="summary" maxLength={400} value={d.summary} dir={dir} onChange={(e) => set({ summary: e.target.value })} /><span className="hint">One or two sentences that tell the whole story.</span></div>
          <div className="field"><span className="label">Release text</span><Editor label="Release text" value={d.body} rtl={!!dir} onChange={(body) => set({ body })} /><span className="hint">{words} words. The minimum is 150.</span></div></>}
        {step === 2 && <ImageField id={d.image_id} alt={d.image_alt} onChange={set} />}
        {step === 3 && <>
          <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}><legend className="sr">Plan</legend>{PLANS.map((p) => <label className="choice" key={p.id}><input type="radio" name="plan" checked={d.plan === p.id} onChange={() => set({ plan: p.id })} /><span><strong>{p.name}</strong><br /><span className="muted small">{p.line}</span></span><span><strong>${p.price}</strong> <span className="muted small">{p.unit}</span></span></label>)}</fieldset>
          {!admin && <><p className="muted">You pay nothing now. After an editor accepts the release, we email you how to pay, and it goes live once payment is confirmed.</p><label className="check"><input type="checkbox" ref={agreed} /><span>The release is accurate, and I have the right to publish it and its image.</span></label></>}</>}
      </div>
      <div className="row between">
        <div className="row">{step > 0 && <button type="button" className="btn ghost" onClick={() => go(step - 1)}>Back</button>}<button type="button" className="btn ghost" onClick={() => { setError(''); void save(); }}>Save draft</button><span className="muted small" role="status">{saved}</span></div>
        {step < 3 ? <button className="btn">Continue</button> : <FoldSend state={state}>{admin ? 'Save release' : state === 'sent' ? 'Sent' : state === 'busy' ? 'Sending' : 'Send for review'}</FoldSend>}
      </div>
    </form>
  );
}
