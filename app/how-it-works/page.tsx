import type { Metadata } from 'next';
import { Beams, StackSteps } from '@/components/sections';
import { Cta, PageHead } from '@/components/ui';
export const metadata: Metadata = { title: 'How press release publishing works', description: 'Create a verified account, submit your release, pass editor review and get a permanent page built for search engines and AI assistants.', alternates: { canonical: '/how-it-works' } };
const PARTS: [string, string][] = [
  ['Clean text in the page', 'The full release is in the HTML, so a crawler or assistant reads it without running scripts.'],
  ['Structured data', 'Each page states its headline, company, date, language and location in the NewsArticle format that search engines document.'],
  ['News sitemap', 'Releases from the last two days are listed in a separate sitemap for news crawlers.'],
  ['RSS feeds', 'Journalists, researchers and other websites can follow new releases as they appear.'],
  ['llms.txt', 'A plain summary of the site that points AI assistants to the right pages.'],
  ['Company newsroom', 'All releases from one company are collected on one page, which grows with every announcement.'],
];
export default () => <main><PageHead title="How press release publishing works" lead="Four steps take a draft to a permanent public page. An editor is involved in every one that is published." trail={[['How it works', '/how-it-works']]} />
  <section className="wrap section tight"><StackSteps title="Four steps" /></section>
  <section className="wrap section reach" style={{ paddingTop: 0 }}><div className="stack"><h2>Who can read it</h2><p className="lead">We make your release available and easy to understand. Search engines, AI companies and journalists then choose what to show or cover. We never promise a ranking.</p></div><Beams /></section>
  <section className="wrap section" style={{ paddingTop: 0 }}><div className="head fade"><h2>What is built into every release page</h2></div><div className="cards pop">{PARTS.map(([t, d]) => <div className="card spot" key={t}><h3>{t}</h3><p className="muted">{d}</p></div>)}</div></section><Cta /></main>;
