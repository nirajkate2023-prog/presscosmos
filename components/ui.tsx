import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import type { Card } from '@/lib/data';
import { formatDate, isRtl, SITE } from '@/lib/site';
import { industryName } from '@/content/industries';
import type { Faq } from '@/content/faqs';
import { jsonLd } from '@/lib/text.mjs';

export function Logo() {
  return (
    <Link href="/" className="logo">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 21a12.5 12.5 0 0 1 24 0Z" fill="#ff7a3d" /><path d="M4 24.5h24" stroke="#f1eee8" strokeWidth="2.2" strokeLinecap="round" /><circle cx="24" cy="7.5" r="1.7" fill="#9cc4ff" /></svg>
      {SITE.name}
    </Link>
  );
}

export const JsonLd = ({ data }: { data: unknown }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;

export const Aurora = () => <div className="aurora" aria-hidden="true"><i /><i /><i /></div>;

/** Star field: two layers of points that drift and twinkle, drawn in CSS only. */
export const Stars = () => <div className="stars" aria-hidden="true"><i /><i /></div>;

export const Split = ({ text, from = 0 }: { text: string; from?: number }) => (
  <span className="split">{text.split(' ').map((w, i) => [<span key={i} style={{ '--i': i + from } as CSSProperties}>{w}</span>, ' '])}</span>
);

export const StarButton = ({ href, children }: { href: string; children: ReactNode }) => (
  <span className="star"><Link href={href} className="btn">{children}</Link></span>
);

export function Meta({ r }: { r: Card }) {
  return (
    <span className="meta">
      {r.plan === 'featured' && <span className="feat">Featured</span>}
      <b>{industryName(r.industry)}</b><span>{r.company}</span>
      <time dateTime={new Date(r.published_at!).toISOString()}>{formatDate(r.published_at)}</time>
    </span>
  );
}
const langProps = (l: string) => ({ lang: l, dir: isRtl(l) ? 'rtl' : undefined });

export function LeadStory({ r }: { r: Card }) {
  return (
    <Link href={`/news/${r.slug}`} className="lead-story">
      {r.image_id && <img className="pic" src={`/media/${r.image_id}`} alt={r.image_alt} width={1200} height={675} loading="lazy" />}
      <Meta r={r} /><h3 {...langProps(r.language)}>{r.title}</h3><p className="lead" {...langProps(r.language)}>{r.summary}</p>
    </Link>
  );
}
export function ReleaseList({ rows, animate }: { rows: Card[]; animate?: boolean }) {
  return (
    <ul className={`items${animate ? ' pop' : ''}`}>
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/news/${r.slug}`} className="item">
            <div><Meta r={r} /><h3 {...langProps(r.language)}>{r.title}</h3><p {...langProps(r.language)}>{r.summary}</p></div>
            {r.image_id && <img src={`/media/${r.image_id}`} alt="" width={132} height={99} loading="lazy" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Crumbs({ trail }: { trail: [string, string][] }) {
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        {[['Home', '/'], ...trail].map(([n, h], i, a) => i < a.length - 1
          ? <span key={h}><Link href={h}>{n}</Link> /</span> : <span key={h} aria-current="page">{n}</span>)}
      </nav>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...trail].map(([name, h], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + h })) }} />
    </>
  );
}
export function PageHead({ title, lead, trail, children }: { title: string; lead?: string; trail: [string, string][]; children?: ReactNode }) {
  return <div className="page-head"><Stars /><div className="wrap"><Crumbs trail={trail} /><h1><Split text={title} /></h1>{lead && <p className="lead">{lead}</p>}{children}</div></div>;
}

export const FaqList = ({ items }: { items: Faq[] }) => (
  <div className="faq">{items.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
);
export const faqLd = (items: Faq[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const Cta = ({ title = 'Your news deserves its own page.', text = 'Create an account, confirm your email and submit your first release.' }) => (
  <section className="wrap section tight"><div className="cta fade"><Stars /><h2>{title}</h2><p>{text}</p><Link className="btn" href="/submit">Submit a press release</Link></div></section>
);
export const Tag = ({ status, label }: { status: string; label: string }) => <span className={`tag ${status}`}>{label}</span>;
