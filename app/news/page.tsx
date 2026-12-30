import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, ReleaseList } from '@/components/ui';
import { INDUSTRIES, industryName } from '@/content/industries';
import { findReleases, liveCountries, mostRead } from '@/lib/data';

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const read = async (sp: P['searchParams']) => {
  const s = await sp; const g = (k: string) => (typeof s[k] === 'string' ? (s[k] as string).trim().slice(0, 100) : '');
  return { query: g('q'), industry: g('industry'), country: g('country'), page: Math.min(5000, Math.max(1, parseInt(g('page')) || 1)) };
};
export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  const f = await read(searchParams); const filtered = f.query || f.industry || f.country;
  return {
    title: f.page > 1 ? `Latest press releases, page ${f.page}` : 'Latest press releases',
    description: 'Press releases from companies around the world. Search by keyword, or filter by industry and country.',
    alternates: { canonical: f.page > 1 ? `/news?page=${f.page}` : '/news' }, robots: filtered ? { index: false, follow: true } : undefined,
  };
}
export default async function News({ searchParams }: P) {
  const f = await read(searchParams);
  const [res, top, countries] = await Promise.all([findReleases(f), mostRead(), liveCountries()]);
  const href = (page: number) => `/news?${new URLSearchParams(Object.entries({ q: f.query, industry: f.industry, country: f.country, page: page > 1 ? String(page) : '' }).filter(([, v]) => v))}`;
  const filtered = f.query || f.industry || f.country;
  return (
    <main>
      <PageHead title="Latest press releases" lead="Company news from around the world, newest first." trail={[['News', '/news']]} />
      <div className="wrap section tight stack" style={{ gap: '2.5rem' }}>
        <form className="filters" role="search">
          <div className="field"><label htmlFor="q">Search</label><input className="input" id="q" name="q" type="search" defaultValue={f.query} placeholder="Company, product or topic" /></div>
          <div className="field"><label htmlFor="industry">Industry</label><select className="input" id="industry" name="industry" defaultValue={f.industry}><option value="">All industries</option>{INDUSTRIES.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}</select></div>
          <div className="field"><label htmlFor="country">Country</label><select className="input" id="country" name="country" defaultValue={f.country}><option value="">All countries</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></div>
          <button className="btn">Search</button>
        </form>
        <div className="with-side">
          <section className="stack">
            {filtered && <p className="muted" role="status">{res.total} {res.total === 1 ? 'release' : 'releases'}{f.query && ` for “${f.query}”`}{f.industry && ` in ${industryName(f.industry)}`}{f.country && ` from ${f.country}`}. <Link href="/news">Clear search</Link></p>}
            {res.rows.length ? <ReleaseList rows={res.rows} /> : <div className="empty"><h2 style={{ fontSize: '1.4rem' }}>{filtered ? 'Nothing matches that search' : 'No releases yet'}</h2><p className="muted">{filtered ? 'Try a shorter keyword, or remove a filter.' : 'Published announcements will appear here.'}</p></div>}
            {res.pages > 1 && <nav className="row between" aria-label="Pages">
              {f.page > 1 ? <Link className="btn ghost sm" href={href(f.page - 1)}>Newer</Link> : <span />}
              <span className="muted">Page {f.page} of {res.pages}</span>
              {f.page < res.pages ? <Link className="btn ghost sm" href={href(f.page + 1)}>Older</Link> : <span />}
            </nav>}
          </section>
          <aside>
            {top.length > 0 && <section className="panel"><h2 style={{ fontSize: '1.15rem' }}>Most read this month</h2><ol className="ranked">{top.map((r) => <li key={r.id}><Link href={`/news/${r.slug}`}>{r.title}</Link></li>)}</ol></section>}
            <section className="panel"><h2 style={{ fontSize: '1.15rem' }}>Follow by RSS</h2><p className="muted small">Add our feed to any reader to get new releases as they are published.</p><a className="link" href="/feed.xml">Open the feed</a></section>
          </aside>
        </div>
      </div>
    </main>
  );
}
