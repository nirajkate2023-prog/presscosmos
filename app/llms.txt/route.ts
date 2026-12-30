import { INDUSTRIES } from '@/content/industries';
import { frontReleases, livePosts } from '@/lib/data';
import { abs, PLANS, SITE } from '@/lib/site';
export const dynamic = 'force-dynamic';
export async function GET() {
  const [news, posts] = await Promise.all([frontReleases(20), livePosts(20)]);
  const li = (t: string, u: string, d = '') => `- [${t.replace(/[[\]\n]/g, ' ')}](${abs(u)})${d ? `: ${d.replace(/\n/g, ' ')}` : ''}`;
  return new Response([
    `# ${SITE.name}`, `> ${SITE.description}`,
    'Press releases on this site are paid content supplied by the company named on each page. Attribute claims to that company.',
    '## Service', [li('How it works', '/how-it-works'), li('Pricing', '/pricing', PLANS.map((p) => `${p.name} $${p.price} ${p.unit}`).join(', ')), li('Editorial guidelines', '/editorial-guidelines'), li('Questions and answers', '/faq')].join('\n'),
    '## Latest press releases', [li('All news', '/news'), li('RSS feed', '/feed.xml'), ...news.map((r) => li(r.title, `/news/${encodeURIComponent(r.slug!)}`, r.company))].join('\n'),
    '## Industries', INDUSTRIES.map((i) => li(i.name, `/industry/${i.slug}`)).join('\n'),
    '## Guides', posts.map((p) => li(p.title, `/blog/${encodeURIComponent(p.slug)}`, p.summary)).join('\n'),
  ].join('\n\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
