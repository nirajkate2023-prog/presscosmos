import Link from 'next/link';
import { ReleaseForm } from '@/components/release-form';
import { requireUser } from '@/lib/auth';
import { COUNTRIES } from '@/lib/countries';
import { blankRelease, industries } from '@/lib/release-input';
import { PLANS } from '@/lib/site';
export default async function New({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const plan = (await searchParams).plan;
  const chosen = PLANS.some((p) => p.id === plan) ? plan! : 'standard';
  const u = await requireUser(`/dashboard/new?plan=${chosen}`);
  return <><div><Link className="link" href="/dashboard">Your releases</Link><h1>New release</h1></div><ReleaseForm id={null} initial={blankRelease(u, chosen)} industries={industries} countries={COUNTRIES} /></>;
}
