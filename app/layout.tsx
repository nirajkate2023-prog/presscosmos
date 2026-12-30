import type { Metadata, Viewport } from 'next';
import { Newsreader, Schibsted_Grotesk } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Header } from '@/components/header';
import { Intro } from '@/components/intro';
import { MotionSwitch, Reveal, Spotlight } from '@/components/motion';
import { JsonLd, Logo } from '@/components/ui';
import { INDUSTRIES } from '@/content/industries';
import { SITE } from '@/lib/site';
import './globals.css';

const sans = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const read = Newsreader({ subsets: ['latin'], variable: '--font-read', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
  openGraph: { siteName: SITE.name, type: 'website', locale: 'en', images: ['/og'] },
  twitter: { card: 'summary_large_image' },
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
};
export const viewport: Viewport = { themeColor: '#0a0b12' };

const COLS: [string, [string, string][]][] = [
  ['Publish', [['Submit a press release', '/submit'], ['Pricing', '/pricing'], ['How it works', '/how-it-works'], ['Editorial guidelines', '/editorial-guidelines']]],
  ['Read', [['Latest news', '/news'], ['Industries', '/industries'], ['Blog', '/blog'], ['RSS feed', '/feed.xml']]],
  ['Company', [['About', '/about'], ['Questions and answers', '/faq'], ['Contact', '/contact'], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Refunds', '/refunds']]],
];

/** Runs before the page is drawn. Animations: the visitor's saved choice wins, then the device setting.
    Intro: once per visit and on reload, but not on single articles, where people come to read, nor in the account area. */
const MOTION = "(function(){var d=document.documentElement.dataset,m=null;try{m=localStorage.getItem('motion')}catch(e){}d.motion=m==='full'||m==='calm'?m:matchMedia('(prefers-reduced-motion: reduce)').matches?'calm':'full';if(d.motion==='calm'||document.hidden||/^\\/((news|blog)\\/.|admin|dashboard)/.test(location.pathname))return;try{var n=performance.getEntriesByType('navigation')[0];if(sessionStorage.getItem('intro')&&!(n&&n.type==='reload'))return;sessionStorage.setItem('intro','1')}catch(e){return}d.intro='play'})()";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${read.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: MOTION }} />
        <a className="skip" href="#main">Skip to content</a>
        <Header logo={<Logo />} industries={INDUSTRIES.slice(0, 7).map((i) => [i.name, `/industry/${i.slug}`])} />
        <Intro />
        <div id="main">{children}</div>
        <footer className="foot">
          <div className="wrap stack" style={{ gap: '3rem' }}>
            <div className="cols">
              <div className="stack"><div><Logo /></div><p className="muted" style={{ maxWidth: '34ch' }}>Press releases from companies around the world, checked by an editor and easy to find.</p></div>
              {COLS.map(([t, links]) => (
                <nav key={t} aria-label={t}><h2>{t}</h2><ul className="links">{links.map(([n, h]) => <li key={h}>{h.endsWith('.xml') ? <a href={h}>{n}</a> : <Link href={h} prefetch={false}>{n}</Link>}</li>)}</ul></nav>
              ))}
            </div>
            <div className="row between"><p className="muted small">© {new Date().getUTCFullYear()} {SITE.name}. Releases are the responsibility of the companies that issue them.</p><MotionSwitch /></div>
          </div>
        </footer>
        <Spotlight /><Reveal /><MotionSwitch ask />
        <JsonLd data={[
          { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE.url}/#org`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/logo-512.png`, description: SITE.description },
          { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, publisher: { '@id': `${SITE.url}/#org` } },
        ]} />
      </body>
    </html>
  );
}
