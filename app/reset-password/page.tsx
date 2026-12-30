import Link from 'next/link';
import { ResetForm } from '@/components/auth-forms';
import { AuthShell } from '@/components/auth-shell';
export const metadata = { title: 'Choose a new password', robots: { index: false }, referrer: 'no-referrer' as const };
export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <AuthShell>{token ? <ResetForm token={token} /> : <div className="stack"><h1>This link has expired</h1><p><Link className="btn" href="/forgot-password">Send a new link</Link></p></div>}</AuthShell>;
}
