'use client';
import { useActionState } from 'react';
import { sendMessage } from '@/app/actions';
export function ContactForm() {
  const [s, act, busy] = useActionState(sendMessage, {});
  if (s.ok) return <div className="note ok" role="status"><strong>Message sent.</strong> We will reply to your email address.</div>;
  return <form className="form" action={act}>
    <div className="two"><div className="field"><label htmlFor="name">Your name</label><input className="input" id="name" name="name" autoComplete="name" required /></div><div className="field"><label htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" autoComplete="email" required /></div></div>
    <div className="field"><label htmlFor="topic">Topic</label><select className="input" id="topic" name="topic"><option>Publishing a release</option><option>Payment</option><option>Correction or complaint</option><option>Privacy request</option><option>Something else</option></select></div>
    <div className="field"><label htmlFor="message">Message</label><textarea className="input" id="message" name="message" rows={7} minLength={10} required /></div>
    <div className="trap" aria-hidden="true"><label>Company URL<input name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
    {s.error && <p className="note bad" role="alert">{s.error}</p>}
    <button className="btn" disabled={busy} style={{ justifySelf: 'start' }}>{busy ? 'Sending' : 'Send message'}</button>
  </form>;
}
