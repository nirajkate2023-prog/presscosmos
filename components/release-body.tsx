import Link from 'next/link';
import type { Release } from '@/lib/data';
import { industryName } from '@/content/industries';
import { formatDate, isRtl, LANGUAGES } from '@/lib/site';
import { cleanHtml } from '@/lib/text.mjs';

/** The release as readers see it. Also used for previews in the dashboard and admin panel. */
export function ReleaseBody({ r }: { r: Release }) {
  const lang = { lang: r.language, dir: isRtl(r.language) ? 'rtl' as const : undefined };
  const live = r.status === 'published';
  return (
    <article className="article">
      <div>
        <header>
          <div className="meta"><b>{industryName(r.industry)}</b><span>Press release</span>{r.published_at && <time dateTime={new Date(r.published_at).toISOString()}>{formatDate(r.published_at, true)}</time>}</div>
          <h1 {...lang}>{r.title || 'Untitled release'}</h1>
          <p className="sum" {...lang}>{r.summary}</p>
        </header>
        {r.image_id && <figure><img src={`/media/${r.image_id}`} alt={r.image_alt} fetchPriority="high" />{r.image_alt && <figcaption {...lang}>{r.image_alt}</figcaption>}</figure>}
        {(r.city || r.country) && <p className="prose" style={{ marginBottom: '1.1rem' }}><strong>{[r.city, r.country].filter(Boolean).join(', ')}</strong></p>}
        <div className="prose" {...lang} dangerouslySetInnerHTML={{ __html: cleanHtml(r.body) }} />
      </div>
      <aside className="side">
        <section><h2>Issued by</h2><p>{live ? <Link href={`/company/${encodeURIComponent(r.company_slug)}`}>{r.company}</Link> : r.company}</p>{r.about && <p {...lang}>{r.about}</p>}{r.website && <p><a href={r.website} rel="sponsored nofollow noopener" target="_blank">{r.website.replace(/^https?:\/\/(www\.)?|\/$/g, '')}</a></p>}</section>
        <section><h2>Media contact</h2><p>{r.contact_name}</p>{r.contact_email && <p><a href={`mailto:${r.contact_email}`}>{r.contact_email}</a></p>}{r.contact_phone && <p>{r.contact_phone}</p>}</section>
        <section><h2>About this page</h2><p>This is paid content supplied by {r.company || 'the company'}, which is responsible for its accuracy.</p>{r.language !== 'en' && <p>Language: {LANGUAGES[r.language]}</p>}{live && <p><Link href="/contact">Report a problem</Link></p>}</section>
      </aside>
    </article>
  );
}
