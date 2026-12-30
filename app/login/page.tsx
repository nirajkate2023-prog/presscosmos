import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/auth-forms';
import { AuthShell } from '@/components/auth-shell';
import { currentUser } from '@/lib/auth';
import { safeNext } from '@/lib/next-path';
export const metadata = { title: 'Log in', robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const s = await searchParams; const next = safeNext(s.next);
  if (await currentUser()) redirect(next);
  return <AuthShell>{s.error && <p className="note warn" role="alert">That link has expired or was already used. Log in below and we will send a new one if your email still needs confirming.</p>}<LoginForm next={next} /></AuthShell>;
}
