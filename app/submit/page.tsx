import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Steps } from '@/components/sections';
import { PageHead, StarButton } from '@/components/ui';
import { currentUser } from '@/lib/auth';
import { PLANS } from '@/lib/site';
export const metadata: Metadata = { title: 'Submit a press release', description: `Publish your press release from $${PLANS[0].price}. Create a verified account, write or paste your release, and an editor reviews it.`, alternates: { canonical: '/submit' } };
export default async function Submit({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: wanted } = await searchParams; const chosen = PLANS.find((p) => p.id === wanted);
  const next = `/dashboard/new${chosen ? `?plan=${chosen.id}` : ''}`;
  if (await currentUser()) redirect(next);
  const q = `?next=${encodeURIComponent(next)}`;
  return <main><PageHead title="Submit a press release" lead={`${chosen ? `You chose ${chosen.name}. ` : ''}Create a free account and confirm your email, then write or paste your release. You pay only after an editor accepts it.`} trail={[['Submit a press release', '/submit']]}><div className="row"><StarButton href={`/signup${q}`}>Create an account</StarButton><Link className="btn ghost" href={`/login${q}`}>Log in</Link></div></PageHead>
    <section className="wrap section tight"><Steps /></section>
    <section className="wrap section tight" style={{ paddingTop: 0 }}><div className="panel aside-head"><div className="stack"><h2>What to have ready</h2><Link className="link" href="/blog/how-to-write-a-press-release">Read how to write a press release</Link></div><ul className="ticks"><li>A headline and a one or two sentence summary</li><li>At least 150 words of release text</li><li>A media contact with a name and email address</li><li>An image you have the right to use (optional)</li></ul></div></section></main>;
}
