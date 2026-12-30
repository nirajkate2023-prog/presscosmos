import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { PageHead, ReleaseList } from '@/components/ui';
import { findReleases } from '@/lib/data';
export const revalidate = 300;
export const generateStaticParams = async () => [];
type P = { params: Promise<{ slug: string }> };
const load = cache(async (p: P['params']) => { const { slug } = await p; let s = slug; try { s = decodeURIComponent(slug); } catch {} return { s, ...(await findReleases({ company: s })) }; });
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { rows, s } = await load(params); if (!rows[0]) return {};
  return { title: `${rows[0].company} newsroom`, description: `Press releases and company news from ${rows[0].company}.`, alternates: { canonical: `/company/${s}` } };
}
export default async function Company({ params }: P) {
  const { rows, total, s } = await load(params); if (!rows[0]) notFound();
  return <main><PageHead title={rows[0].company} lead={`${total} ${total === 1 ? 'press release' : 'press releases'} on Press Cosmos.`} trail={[['News', '/news'], [rows[0].company, `/company/${encodeURIComponent(s)}`]]} /><div className="wrap section tight narrow"><ReleaseList rows={rows} /></div></main>;
}
