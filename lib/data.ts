import 'server-only';
import { one, q } from './db';

export type Release = {
  id: string; slug: string | null; user_id: string | null; title: string; summary: string; body: string; language: string;
  industry: string; city: string; country: string; company: string; company_slug: string; website: string; about: string;
  contact_name: string; contact_email: string; contact_phone: string; image_id: string | null; image_alt: string;
  plan: string; paid: boolean; status: string; review_note: string; views: number;
  submitted_at: Date | null; published_at: Date | null; created_at: Date; updated_at: Date;
};
export type Post = {
  id: string; slug: string; title: string; summary: string; body: string; author: string; image_id: string | null;
  image_alt: string; status: string; published_at: Date | null; updated_at: Date;
};
export type Card = Pick<Release, 'id' | 'slug' | 'title' | 'summary' | 'industry' | 'company' | 'image_id' | 'image_alt' | 'plan' | 'published_at' | 'language'>;

const CARD = 'id, slug, title, summary, industry, company, image_id, image_alt, plan, published_at, language';
const LIVE = "status = 'published'";
export const PER_PAGE = 15;

/** Home page: Featured releases from the last 14 days first, then newest. */
export const frontReleases = (n: number) => q<Card>(
  `select ${CARD} from pc_releases where ${LIVE}
   order by (plan = 'featured' and published_at > utc_timestamp(3) - interval 14 day) desc, published_at desc limit $1`, [n]);

export async function findReleases(f: { query?: string; industry?: string; country?: string; company?: string; page?: number }) {
  const where = [LIVE]; const params: unknown[] = [];
  const add = (sql: string, v: unknown) => { params.push(v); where.push(sql.replace('?', `$${params.length}`)); };
  for (const word of (f.query ?? '').split(/\s+/).filter(Boolean).slice(0, 6)) add("concat(title, ' ', summary, ' ', company) like ?", `%${word.replace(/[\\%_]/g, '\\$&')}%`);
  if (f.industry) add('industry = ?', f.industry);
  if (f.country) add('country = ?', f.country);
  if (f.company) add('company_slug = ?', f.company);
  const w = where.join(' and ');
  const page = Math.max(1, f.page || 1);
  const [rows, total] = await Promise.all([
    q<Card>(`select ${CARD} from pc_releases where ${w} order by published_at desc limit ${PER_PAGE} offset ${(page - 1) * PER_PAGE}`, params),
    one<{ n: number }>(`select count(*) as n from pc_releases where ${w}`, params),
  ]);
  return { rows, total: total?.n ?? 0, page, pages: Math.max(1, Math.ceil((total?.n ?? 0) / PER_PAGE)) };
}
export const mostRead = () => q<Card>(
  `select ${CARD} from pc_releases where ${LIVE} and published_at > utc_timestamp(3) - interval 30 day and views > 0 order by views desc limit 5`);
export const liveCountries = async () =>
  (await q<{ country: string }>(`select distinct country from pc_releases where ${LIVE} and country <> '' order by 1`)).map((r) => r.country);
export const releaseBySlug = (slug: string) => one<Release>(`select * from pc_releases where slug = $1 and ${LIVE}`, [slug]);
export const totals = async () => (await one<{ releases: number; companies: number }>(
  `select count(*) as releases, count(distinct company_slug) as companies from pc_releases where ${LIVE}`)) ?? { releases: 0, companies: 0 };

export const livePosts = (n = 100) => q<Post>("select * from pc_posts where status = 'published' order by published_at desc, title limit $1", [n]);
export const postBySlug = (slug: string) => one<Post>("select * from pc_posts where slug = $1 and status = 'published'", [slug]);
