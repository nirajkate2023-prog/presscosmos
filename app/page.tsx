import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CountUp, Feed, FlapBoard, Globe, Rotating } from '@/components/motion';
import { Beams, Dome, IndustryBento, Plans, StackSteps, VelocityRows } from '@/components/sections';
import { Aurora, Cta, FaqList, JsonLd, LeadStory, ReleaseList, Split, StarButton, Stars, faqLd } from '@/components/ui';
import { HOME_FAQS } from '@/content/faqs';
import { INDUSTRIES, industryName } from '@/content/industries';
import { frontReleases, livePosts, totals } from '@/lib/data';
import { formatDate, LANGUAGES } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  const [news, posts, sum] = await Promise.all([frontReleases(12), livePosts(3), totals()]);
  const strip = news.length >= 4
    ? news.map((r) => ({ href: `/news/${r.slug}`, tag: industryName(r.industry), text: r.title }))
    : INDUSTRIES.map((i) => ({ href: `/industry/${i.slug}`, tag: i.name, text: i.angles[0] }));
  const [lead, ...rest] = news;
  const latin = news.filter((r) => r.language === 'en').slice(0, 8).map((r) => r.title);
  const board = latin.length >= 4 ? latin : INDUSTRIES.map((i) => i.angles[0]);
  return (
    <main>
      <section className="hero">
        <Aurora /><Stars />
        <div className="wrap">
          <div className="hero-copy">
            <h1><Split text="Your" /> <Rotating words={INDUSTRIES.slice(0, 8).map((i) => i.word)} /> <span className="rest"><Split text="news, ready for the world to read." from={2} /></span></h1>
            <p className="lead">Press Cosmos publishes press releases from companies in any country. An editor checks each one, then it gets a permanent page that people, search engines and AI assistants can read.</p>
            <div className="row"><StarButton href="/submit">Submit a press release</StarButton><Link className="btn ghost" href="/news">Read the latest news</Link></div>
          </div>
          <Globe />
        </div>
      </section>

      <div className="ticker" role="region" aria-label={news.length >= 4 ? 'Latest headlines' : 'Industries we publish'}>
        <div className="ticker-view"><div className="ticker-track" style={{ '--time': `${strip.length * 7}s` } as CSSProperties}>
          {[0, 1].map((copy) => (
            <ul key={copy} className="t" aria-hidden={copy === 1}>{strip.map((s) => <li key={s.href}><Link href={s.href} prefetch={false} tabIndex={copy ? -1 : undefined}><b>{s.tag}</b>{s.text}</Link></li>)}</ul>
          ))}
        </div></div>
        <label className="pause"><input type="checkbox" aria-label="Pause moving headlines" />
          <svg className="stop" width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" /></svg>
          <svg className="play" width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3 1l10 6-10 6z" /></svg>
        </label>
      </div>

      <section className="wrap section">
        <div className="head-row"><h2>Latest news</h2><Link className="link" href="/news">See all news</Link></div>
        {lead ? (
          <div className={`front${rest.length ? '' : ' single'}`}><LeadStory r={lead} />{rest.length > 0 && <ReleaseList rows={rest.slice(0, 4)} animate />}</div>
        ) : (
          <div className="first fade">
            <div><h3>The first releases are on their way</h3><p className="muted">Published announcements will appear here, newest first. These are the kinds of news each industry can send us. Yours could be the first one.</p><Link className="btn sm" href="/submit">Submit a press release</Link></div>
            <Feed items={INDUSTRIES.map((i) => [i.name, i.angles[0]])} />
          </div>
        )}
      </section>

      <section className="wrap section reach" style={{ paddingTop: 0 }}>
        <div className="fade">
          <div className="stack">
            <h2>Publish once. Be readable everywhere.</h2>
            <p className="lead">Every release is written into the page as clean text with structured data, then listed in our news sitemap, feeds and your company newsroom. Search engines and AI assistants can read it without guessing.</p>
          </div>
          <div className="counts">
            {sum.releases > 0 && <div><CountUp to={sum.releases} /><span>{sum.releases === 1 ? 'release' : 'releases'} published</span></div>}
            <div><CountUp to={INDUSTRIES.length} /><span>industries</span></div>
            <div><CountUp to={Object.keys(LANGUAGES).length} /><span>languages</span></div>
          </div>
        </div>
        <Beams />
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="board-row"><div className="head fade"><h2>Written for the people in your industry</h2><p className="lead">Each industry has its own news page, with advice on what editors expect from a release.</p></div><FlapBoard lines={board} /></div>
        <IndustryBento />
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <StackSteps title="From draft to live page"><p className="lead">Four steps, and an editor is involved in every release we publish.</p><Link className="link" href="/how-it-works">See how it works</Link></StackSteps>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="head fade"><h2>Pay per release, or buy ten</h2><p className="lead">You pay after an editor accepts your release. If we cannot publish it, you owe nothing.</p></div>
        <Plans />
      </section>

      <Dome rows={news} />

      {posts.length > 0 && <section className="wrap section" style={{ paddingTop: 0 }}>
        <div className="head-row"><h2>Guides for better releases</h2><Link className="link" href="/blog">See all articles</Link></div>
        <div className="cards pop">{posts.map((p) => <Link key={p.id} href={`/blog/${p.slug}`} className="card spot"><span className="muted small">{formatDate(p.published_at)}</span><h3>{p.title}</h3><p className="muted">{p.summary}</p></Link>)}</div>
      </section>}

      <section className="wrap section aside-head" style={{ paddingTop: 0 }}><div className="stack"><h2>Questions people ask first</h2><Link className="link" href="/faq">See all questions</Link></div><FaqList items={HOME_FAQS} /></section>
      <VelocityRows />
      <Cta />
      <JsonLd data={faqLd(HOME_FAQS)} />
    </main>
  );
}
