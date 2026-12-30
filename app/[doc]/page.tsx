import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHead } from '@/components/ui';
import { DOCS } from '@/content/legal';
export const dynamicParams = false;
export const generateStaticParams = () => DOCS.map((d) => ({ doc: d.slug }));
type P = { params: Promise<{ doc: string }> };
const get = async (p: P['params']) => { const { doc } = await p; return DOCS.find((d) => d.slug === doc); };
export async function generateMetadata({ params }: P): Promise<Metadata> { const d = await get(params); return d ? { title: d.title, description: d.summary, alternates: { canonical: `/${d.slug}` } } : {}; }
export default async function Doc({ params }: P) {
  const d = await get(params); if (!d) notFound();
  return <main><PageHead title={d.title} lead={d.summary} trail={[[d.title, `/${d.slug}`]]} /><div className="sheet"><div className="wrap"><div className="prose cols" dangerouslySetInnerHTML={{ __html: d.html }} /></div></div></main>;
}
