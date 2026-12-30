'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const LINKS = [['News', '/news'], ['Industries', '/industries'], ['How it works', '/how-it-works'], ['Pricing', '/pricing'], ['Blog', '/blog']];
const PUBLISH = [['Submit a press release', '/submit'], ['Pricing', '/pricing'], ['How it works', '/how-it-works'], ['Editorial guidelines', '/editorial-guidelines']];
const READ = [['Latest news', '/news'], ['Blog', '/blog'], ['Questions and answers', '/faq'], ['Contact', '/contact']];

/** Card navigation: the menu opens into three cards on every screen size. */
export function Header({ logo, industries }: { logo: ReactNode; industries: [string, string][] }) {
  const path = usePathname(); const [open, set] = useState(false); const bar = useRef<HTMLElement>(null); const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => set(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) set(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { set(false); btn.current?.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const card = (i: number, title: string, links: string[][], cls = '') => (
    <section className={`nav-card ${cls}`} style={{ '--i': i } as CSSProperties}><h2>{title}</h2><ul className="links">{links.map(([n, h]) => <li key={h}><Link href={h} prefetch={false} onClick={() => set(false)} aria-current={path === h ? 'page' : undefined}>{n}</Link></li>)}</ul></section>
  );
  return (
    <header className="top" ref={bar}>
      <div className="wrap">
        {logo}
        <nav className="nav" aria-label="Main">{LINKS.map(([n, h]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined}>{n}</Link>)}</nav>
        <div className="acts">
          <Link className="btn ghost sm login" href="/login" prefetch={false}>Account</Link>
          <Link className="btn sm" href="/submit" prefetch={false}><span>Submit<span className="xs-hide"> news</span></span></Link>
          <button ref={btn} className="menu-btn" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => set(!open)}>
            <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 6h16" /><path d="M2 14h16" /></svg>
          </button>
        </div>
      </div>
      <nav id="menu" className="card-nav" aria-label="All pages" hidden={!open}>
        <div className="wrap">
          {card(0, 'Publish', PUBLISH, 'warm')}
          {card(1, 'Read', READ)}
          {card(2, 'Industries', [...industries, ['All industries', '/industries']], 'many')}
          <Link className="btn ghost login-m" href="/login" prefetch={false} onClick={() => set(false)}>Account</Link>
        </div>
      </nav>
    </header>
  );
}
