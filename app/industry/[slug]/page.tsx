import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cta, PageHead, ReleaseList } from '@/components/ui';
import { INDUSTRIES, industry } from '@/content/industries';
import { findReleases } from '@/lib/data';
export const revalidate = 300;
export const generateStaticParams = () => INDUSTRIES.map(({ slug }) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = industry((await params).slug); if (!i) return {};
  return { title: `${i.name} press releases`, description: i.intro.slice(0, 300), alternates: { canonical: `/industry/${i.slug}` } };
}
export default async function Page({ params }: P) {
  const i = industry((await params).slug); if (!i) notFound();
  const { rows, total } = await findReleases({ industry: i.slug });
  return (
    <main>
      <PageHead title={`${i.name} press releases`} lead={i.intro} trail={[['Industries', '/industries'], [i.name, `/industry/${i.slug}`]]} />
      <div className="wrap section tight with-side">
        <section className="stack"><h2>Latest news</h2>
          {rows.length ? <ReleaseList rows={rows} /> : <div className="empty"><h3>No {i.name.toLowerCase()} releases yet</h3><p className="muted">The first one published will appear here.</p><Link className="btn sm" href="/submit">Submit a press release</Link></div>}
          {total > rows.length && <Link className="link" href={`/news?industry=${i.slug}&page=2`}>See older releases</Link>}
        </section>
        <aside>
          <section className="panel"><h2 style={{ fontSize: '1.15rem' }}>News that fits here</h2><ul className="ticks">{i.angles.map((a) => <li key={a}>{a}</li>)}</ul></section>
          <section className="panel"><h2 style={{ fontSize: '1.15rem' }}>What to include</h2><ul className="ticks">{i.include.map((a) => <li key={a}>{a}</li>)}</ul></section>
          <section className="panel"><h2 style={{ fontSize: '1.15rem' }}>Take care with</h2><p className="muted">{i.caution}</p></section>
        </aside>
      </div>
      <Cta title={`Have ${i.word} news to share?`} />
    </main>
  );
}
