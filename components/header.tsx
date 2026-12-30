'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

const LINKS = [['News', '/news'], ['Industries', '/industries'], ['How it works', '/how-it-works'], ['Pricing', '/pricing'], ['Blog', '/blog']];
export function Header({ logo }: { logo: ReactNode }) {
  const path = usePathname(); const [open, set] = useState(false);
  useEffect(() => set(false), [path]);
  return (
    <header className="top" onKeyDown={(e) => e.key === 'Escape' && set(false)}>
      <div className="wrap">
        {logo}
        <nav id="nav" className={`nav${open ? ' open' : ''}`} aria-label="Main">
          {LINKS.map(([n, h]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined}>{n}</Link>)}
          <Link className="login-m" href="/login">Account</Link>
        </nav>
        <div className="acts">
          <Link className="btn ghost sm login" href="/login" prefetch={false}>Account</Link>
          <Link className="btn sm" href="/submit" prefetch={false}>Submit news</Link>
          <button className="menu-btn" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => set(!open)}>
            <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <path d="m4 4 12 12M16 4 4 16" /> : <path d="M2 6h16M2 14h16" />}</svg>
          </button>
        </div>
      </div>
    </header>
  );
}
