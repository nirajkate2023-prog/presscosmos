import { redirect } from 'next/navigation';
import { SignupForm } from '@/components/auth-forms';
import { AuthShell } from '@/components/auth-shell';
import { currentUser } from '@/lib/auth';
import { COUNTRIES } from '@/lib/countries';
import { safeNext } from '@/lib/next-path';
export const metadata = { title: 'Create an account', robots: { index: false } };
export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await currentUser()) redirect(next);
  return <AuthShell><SignupForm next={next} countries={COUNTRIES} /></AuthShell>;
}
