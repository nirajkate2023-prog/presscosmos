'use client';
import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';
import { authClient } from '@/lib/auth-client';

type Err = { message?: string; status?: number } | null | undefined;
const text = (e: Err) => e?.status === 429 ? 'Too many attempts. Wait a little, then try again.' : e?.message || 'Something went wrong. Try again.';
function useForm(run: (d: Record<string, string>) => Promise<string | void>) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError('');
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try { setError((await run(d)) || ''); } catch { setError('We could not reach the server. Check your connection and try again.'); }
    setBusy(false);
  };
  return { busy, error, onSubmit };
}
const Field = ({ name, label, hint, ...p }: { name: string; label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="field"><label htmlFor={name}>{label}</label><input className="input" id={name} name={name} aria-describedby={hint ? `${name}-h` : undefined} {...p} />{hint && <span className="hint" id={`${name}-h`}>{hint}</span>}</div>
);
const Bad = ({ children }: { children: ReactNode }) => children ? <p className="note bad" role="alert">{children}</p> : null;

export function LoginForm({ next }: { next: string }) {
  const [unverified, setUnverified] = useState('');
  const f = useForm(async (d) => {
    const { error } = await authClient.signIn.email({ email: d.email, password: d.password, callbackURL: `/login?next=${encodeURIComponent(next)}` });
    if (error?.code === 'EMAIL_NOT_VERIFIED') { setUnverified(d.email); return; }
    if (error) return text(error);
    location.assign(next);
  });
  if (unverified) return <CheckInbox email={unverified} title="Confirm your email first" lead="You can log in once this address is confirmed. We have sent a new link to" />;
  return (
    <><div className="stack"><h1>Log in</h1><p className="muted">New here? <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link></p></div>
      <form className="form" onSubmit={f.onSubmit}>
        <Field name="email" label="Email" type="email" autoComplete="email" required />
        <Field name="password" label="Password" type="password" autoComplete="current-password" required />
        <Bad>{f.error}</Bad>
        <button className="btn" disabled={f.busy}>{f.busy ? 'Logging in' : 'Log in'}</button>
        <Link className="link" href="/forgot-password">Forgot your password?</Link>
      </form></>
  );
}

function CheckInbox({ email, title, lead }: { email: string; title: string; lead: string }) {
  return <div className="stack" role="status"><h1>{title}</h1><p className="lead">{lead} <strong style={{ color: 'var(--text)', overflowWrap: 'anywhere' }}>{email}</strong>.</p><p className="muted">Open the link within one hour. If you do not see the email, look in your spam folder.</p><div className="row"><Link className="btn ghost" href="/login" onClick={() => location.assign('/login')}>Go to log in</Link></div></div>;
}

export function SignupForm({ next, countries }: { next: string; countries: string[] }) {
  const [sent, setSent] = useState('');
  const f = useForm(async (d) => {
    if (d.nickname) { setSent(d.email); return; }
    const { error } = await authClient.signUp.email({ name: d.name.trim(), email: d.email.trim(), password: d.password, company: d.company.trim(), website: d.website.trim(), country: d.country, callbackURL: `/login?next=${encodeURIComponent(next)}` });
    if (error) return text(error);
    setSent(d.email);
  });
  if (sent) return <CheckInbox email={sent} title="Check your email" lead="To prove this address is yours, open the link we sent to" />;
  return (
    <><div className="stack"><h1>Create your account</h1><p className="muted">Already have one? <Link href={`/login?next=${encodeURIComponent(next)}`}>Log in</Link></p></div>
      <form className="form" onSubmit={f.onSubmit}>
        <div className="two"><Field name="name" label="Your name" autoComplete="name" maxLength={100} required /><Field name="company" label="Company or organisation" autoComplete="organization" maxLength={120} required /></div>
        <Field name="email" label="Email" type="email" autoComplete="email" hint="We send a link to confirm it. Temporary addresses are not accepted." required />
        <Field name="password" label="Password" type="password" autoComplete="new-password" minLength={10} maxLength={128} hint="At least 10 characters." required />
        <div className="two"><Field name="website" label="Website (optional)" autoComplete="url" inputMode="url" maxLength={200} />
          <div className="field"><label htmlFor="country">Country</label><select className="input" id="country" name="country" autoComplete="country-name" defaultValue="" required><option value="" disabled>Choose a country</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></div></div>
        <div className="trap" aria-hidden="true"><label>Nickname<input name="nickname" tabIndex={-1} autoComplete="off" /></label></div>
        <Bad>{f.error}</Bad>
        <button className="btn" disabled={f.busy}>{f.busy ? 'Creating account' : 'Create account'}</button>
        <p className="hint">By creating an account you accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p>
      </form></>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState('');
  const f = useForm(async (d) => { const { error } = await authClient.requestPasswordReset({ email: d.email, redirectTo: '/reset-password' }); if (error) return text(error); setSent(d.email); });
  if (sent) return <CheckInbox email={sent} title="Check your email" lead="If an account exists, a link to choose a new password is on its way to" />;
  return <><h1>Reset your password</h1><form className="form" onSubmit={f.onSubmit}><Field name="email" label="Email" type="email" autoComplete="email" required /><Bad>{f.error}</Bad><button className="btn" disabled={f.busy}>Send reset link</button></form></>;
}
export function ResetForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const f = useForm(async (d) => { const { error } = await authClient.resetPassword({ newPassword: d.password, token }); if (error) return text(error); setDone(true); });
  if (done) return <div className="stack" role="status"><h1>Password changed</h1><p><Link className="btn" href="/login">Log in</Link></p></div>;
  return <><h1>Choose a new password</h1><form className="form" onSubmit={f.onSubmit}><Field name="password" label="New password" type="password" autoComplete="new-password" minLength={10} maxLength={128} hint="At least 10 characters." required /><Bad>{f.error}</Bad><button className="btn" disabled={f.busy}>Save password</button></form></>;
}
export const LogoutButton = () => <button className="btn ghost sm" onClick={async () => { await authClient.signOut(); location.assign('/'); }}>Log out</button>;
