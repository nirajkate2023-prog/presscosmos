'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export function AdminTabs() {
  const p = usePathname();
  return <nav className="tabs" aria-label="Admin">{[['Overview', '/admin'], ['Releases', '/admin/releases'], ['Blog', '/admin/posts'], ['Users', '/admin/users'], ['Messages', '/admin/messages']].map(([n, h]) => <Link key={h} href={h} aria-current={(h === '/admin' ? p === h : p.startsWith(h)) ? 'page' : undefined}>{n}</Link>)}</nav>;
}
