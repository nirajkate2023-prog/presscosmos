'use server';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import sharp from 'sharp';
import { INDUSTRIES } from '@/content/industries';
import { currentUser, isAdmin, requireAdmin } from '@/lib/auth';
import { COUNTRIES } from '@/lib/countries';
import type { Release } from '@/lib/data';
import { one, run } from '@/lib/db';
import { sendMail } from '@/lib/mail';
import { abs, LANGUAGES, PLANS } from '@/lib/site';
import { cleanHtml, safeUrl, slugify, wordCount } from '@/lib/text.mjs';

export type Result = { ok: true; id: string } | { ok: false; error: string; step?: number };
const fail = (error: string, step?: number): Result => ({ ok: false, error, step });
const UUID = /^[0-9a-f-]{36}$/;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '');
const pick = (v: unknown, list: string[], fallback: string) => (typeof v === 'string' && list.includes(v) ? v : fallback);

const FIELDS = ['title', 'summary', 'body', 'language', 'industry', 'city', 'country', 'company', 'company_slug', 'website', 'about', 'contact_name', 'contact_email', 'contact_phone', 'image_id', 'image_alt', 'plan'] as const;

function readRelease(d: Record<string, unknown>) {
  const company = str(d.company, 120);
  return {
    title: str(d.title, 160), summary: str(d.summary, 400), body: cleanHtml(typeof d.body === 'string' ? d.body.slice(0, 60000) : ''),
    language: pick(d.language, Object.keys(LANGUAGES), 'en'), industry: pick(d.industry, INDUSTRIES.map((i) => i.slug), 'technology'),
    city: str(d.city, 80), country: pick(d.country, COUNTRIES, ''), company, company_slug: slugify(company),
    website: safeUrl(str(d.website, 300)), about: str(d.about, 800), contact_name: str(d.contact_name, 100), contact_email: str(d.contact_email, 160),
    contact_phone: str(d.contact_phone, 40), image_id: typeof d.image_id === 'string' && UUID.test(d.image_id) ? d.image_id : null,
    image_alt: str(d.image_alt, 250), plan: pick(d.plan, PLANS.map((p) => p.id), 'standard'),
  };
}

function problem(r: Release): Result | null {
  if (!r.company || !r.company_slug) return fail('Add the company name.', 0);
  if (!r.country) return fail('Choose the country the news comes from.', 0);
  if (!r.contact_name || !EMAIL.test(r.contact_email)) return fail('Add a media contact with a name and a valid email address.', 0);
  if (r.title.length < 15) return fail('Write a headline of at least 15 characters.', 1);
  if (r.summary.length < 40) return fail('Write a summary of at least 40 characters.', 1);
  // Chinese, Japanese and Thai do not put spaces between words, so length is measured in characters.
  const dense = ['zh', 'ja', 'th'].includes(r.language);
  if (dense ? r.body.length < 300 : wordCount(r.body) < 150) return fail(dense ? 'The release is too short. Write at least 300 characters.' : `The release has ${wordCount(r.body)} words. Write at least 150.`, 1);
  if (r.image_id && !r.image_alt) return fail('Describe the image in a few words.', 2);
  return null;
}

export async function saveRelease(id: string | null, data: Record<string, unknown>): Promise<Result> {
  const user = await currentUser();
  if (!user) return fail('Your login has expired. Log in again in another tab, then save.');
  const admin = isAdmin(user);
  const v = readRelease(data);
  if (v.image_id && !(await one('select 1 from pc_images where id = $1 and ($2 or user_id = $3)', [v.image_id, admin, user.id]))) v.image_id = null;
  const vals = FIELDS.map((f) => v[f]);
  if (!id) {
    const n = await one<{ n: number }>("select count(*) as n from pc_releases where user_id = $1 and created_at > utc_timestamp(3) - interval 1 day", [user.id]);
    if (!admin && n!.n >= 20) return fail('You have started 20 releases today. Finish one of those, or try again tomorrow.');
    const fresh = randomUUID();
    await run(`insert into pc_releases (id, user_id, created_at, updated_at, ${FIELDS.join(', ')}) values ($1, $2, utc_timestamp(3), utc_timestamp(3), ${FIELDS.map((_, i) => `$${i + 3}`).join(', ')})`, [fresh, user.id, ...vals]);
    return { ok: true, id: fresh };
  }
  if (!UUID.test(id)) return fail('Release not found.');
  const changed = await run(
    `update pc_releases set ${FIELDS.map((f, i) => `${f} = $${i + 4}`).join(', ')}, updated_at = utc_timestamp(3)
     where id = $1 and ($2 or (user_id = $3 and status in ('draft', 'changes')))`, [id, admin, user.id, ...vals]);
  if (!changed) return fail('This release can no longer be edited here.');
  if (admin) revalidatePath('/', 'layout');
  return { ok: true, id };
}

export async function submitRelease(id: string): Promise<Result> {
  const user = await currentUser();
  if (!user) return fail('Your login has expired. Log in again, then submit.');
  if (!UUID.test(id)) return fail('Release not found.');
  const r = await one<Release>("select * from pc_releases where id = $1 and user_id = $2 and status in ('draft', 'changes')", [id, user.id]);
  if (!r) return fail('This release has already been submitted.');
  const bad = problem(r); if (bad) return bad;
  const done = await run("update pc_releases set status = 'submitted', submitted_at = utc_timestamp(3), updated_at = utc_timestamp(3) where id = $1 and status in ('draft', 'changes')", [id]);
  if (!done) return fail('This release has already been submitted.');
  await sendMail(user.email, 'We received your press release', [`Hello ${user.name},`, `“${r.title}” is with our editors. We will email you when it is reviewed.`], { label: 'See its status', url: abs(`/dashboard/${id}`) });
  for (const to of (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean)) {
    await sendMail(to, `New release to review: ${r.title}`, [`${r.company} submitted a release on the ${r.plan} plan.`], { label: 'Review it', url: abs(`/admin/releases/${id}`) });
  }
  revalidatePath('/dashboard'); revalidatePath('/admin', 'layout');
  return { ok: true, id };
}

export async function deleteDraft(form: FormData) {
  const user = await currentUser(); const id = String(form.get('id'));
  if (user && UUID.test(id)) await run("delete from pc_releases where id = $1 and user_id = $2 and status in ('draft', 'changes', 'rejected')", [id, user.id]);
  redirect('/dashboard');
}

export async function uploadImage(form: FormData): Promise<Result> {
  const user = await currentUser(); if (!user) return fail('Your login has expired. Log in again.');
  const file = form.get('file');
  if (!(file instanceof File) || !file.size) return fail('Choose an image file.');
  if (file.size > 4_000_000) return fail('The image is larger than 4 MB. Choose a smaller one.');
  const n = await one<{ n: number }>("select count(*) as n from pc_images where user_id = $1 and created_at > utc_timestamp(3) - interval 1 day", [user.id]);
  if (n!.n >= 40) return fail('You have uploaded 40 images today. Try again tomorrow.');
  try {
    const img = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const meta = await img.metadata();
    if (!['jpeg', 'png', 'webp', 'avif', 'heif'].includes(meta.format ?? '')) return fail('Use a JPG, PNG or WebP image.');
    // Re-encoding shrinks the file and removes hidden data such as GPS location.
    const { data, info } = await img.rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer({ resolveWithObject: true });
    const id = randomUUID();
    await run('insert into pc_images (id, user_id, data, width, height, created_at) values ($1, $2, $3, $4, $5, utc_timestamp(3))', [id, user.id, data, info.width, info.height]);
    return { ok: true, id };
  } catch { return fail('That file could not be read as an image. Try a JPG or PNG.'); }
}

/* Admin */
export async function decide(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id')); const act = String(form.get('act')); const note = str(form.get('note'), 2000);
  if (!UUID.test(id)) return;
  const r = await one<Release & { email: string | null; name: string | null }>('select r.*, u.email, u.name from pc_releases r left join pc_user u on u.id = r.user_id where r.id = $1', [id]);
  if (!r) return;
  const back = `/admin/releases/${id}`;
  const mail = (subject: string, line: string, url: string, label: string) => r.email && sendMail(r.email, subject, [`Hello ${r.name},`, line, ...(note ? [note] : [])], { label, url });
  if (act === 'paid') await run('update pc_releases set paid = not paid, updated_at = utc_timestamp(3) where id = $1', [id]);
  else if (act === 'accept' && r.status === 'submitted') {
    if (!note) redirect(`${back}?error=${encodeURIComponent('Write how to pay in the note, such as a payment link or bank details.')}`);
    await run('update pc_releases set review_note = $2, updated_at = utc_timestamp(3) where id = $1', [id, note]);
    await mail('Your press release is accepted: payment details', `We accepted “${r.title}”. It goes live once your payment is confirmed. Here is how to pay:`, abs(`/dashboard/${id}`), 'Open the release');
  } else if (act === 'publish') {
    const bad = problem(r); if (bad && !bad.ok) redirect(`${back}?error=${encodeURIComponent(bad.error)}`);
    const slug = r.slug || `${slugify(r.title) || 'release'}-${id.slice(0, 6)}`;
    await run("update pc_releases set status = 'published', slug = $2, review_note = '', published_at = coalesce(published_at, utc_timestamp(3)), updated_at = utc_timestamp(3) where id = $1", [id, slug]);
    if (r.status !== 'published') await mail('Your press release is live', `“${r.title}” is now published.`, abs(`/news/${encodeURIComponent(slug)}`), 'See the page');
  } else if (act === 'changes' || act === 'rejected' || act === 'removed') {
    if (!note) redirect(`${back}?error=${encodeURIComponent('Write a note so the customer knows the reason.')}`);
    await run('update pc_releases set status = $2, review_note = $3, updated_at = utc_timestamp(3) where id = $1', [id, act, note]);
    const [s, l] = { changes: ['Your press release needs a change', `Our editor reviewed “${r.title}” and asks for a change before it can be published.`], rejected: ['We cannot publish your press release', `We reviewed “${r.title}” and cannot publish it. You owe nothing for it.`], removed: ['Your press release was taken down', `“${r.title}” is no longer public.`] }[act];
    await mail(s, l, abs(`/dashboard/${id}`), 'Open the release');
  }
  revalidatePath('/', 'layout');
  redirect(back);
}

export async function savePost(id: string | null, d: Record<string, unknown>, publish: boolean | null): Promise<Result> {
  const user = await currentUser(); if (!user || !isAdmin(user)) return fail('Your admin login has expired. Log in again in another tab.');
  const title = str(d.title, 160); const summary = str(d.summary, 400); const body = cleanHtml(typeof d.body === 'string' ? d.body.slice(0, 100000) : '', { sponsored: false });
  if (title.length < 5) return fail('Write a title.');
  if (publish && (!summary || wordCount(body) < 20)) return fail('Add a summary and the article text before publishing.');
  const slug = slugify(str(d.slug, 100) || title); if (!slug) return fail('Write a web address using letters or numbers.');
  const image = typeof d.image_id === 'string' && UUID.test(d.image_id) ? d.image_id : null;
  if (image && publish && !str(d.image_alt, 250)) return fail('Describe the image in a few words.');
  const vals = [slug, title, summary, body, str(d.author, 100) || 'Press Cosmos editorial team', image, str(d.image_alt, 250)];
  try {
    const existing = id && UUID.test(id) ? id : null;
    const target = existing ?? randomUUID();
    if (existing) {
      const state = publish === null ? '' : publish ? ", status = 'published', published_at = coalesce(published_at, utc_timestamp(3))" : ", status = 'draft'";
      const n = await run(`update pc_posts set slug=$1, title=$2, summary=$3, body=$4, author=$5, image_id=$6, image_alt=$7, updated_at=utc_timestamp(3)${state} where id=$8`, [...vals, target]);
      if (!n) return fail('Article not found.');
    } else {
      await run(`insert into pc_posts (slug, title, summary, body, author, image_id, image_alt, id, status, published_at, created_at, updated_at)
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, ${publish ? 'utc_timestamp(3)' : 'null'}, utc_timestamp(3), utc_timestamp(3))`, [...vals, target, publish ? 'published' : 'draft']);
    }
    revalidatePath('/', 'layout');
    return { ok: true, id: target };
  } catch (e) {
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') return fail('Another article already uses that web address. Change it.');
    throw e;
  }
}
export async function deletePost(form: FormData) {
  await requireAdmin(); const id = String(form.get('id'));
  if (UUID.test(id)) await run("delete from pc_posts where id = $1 and status = 'draft'", [id]);
  revalidatePath('/', 'layout'); redirect('/admin/posts');
}
export async function toggleBlock(form: FormData) {
  const me = await requireAdmin(); const id = String(form.get('id'));
  if (id === me.id) return;
  await run('update pc_user set blocked = not blocked where id = $1', [id]);
  const u = await one<{ blocked: boolean }>('select blocked from pc_user where id = $1', [id]);
  if (u?.blocked) await run('delete from pc_session where userId = $1', [id]);
  revalidatePath('/admin/users');
}
export async function toggleHandled(form: FormData) {
  await requireAdmin(); const id = String(form.get('id'));
  if (UUID.test(id)) await run('update pc_messages set handled = not handled where id = $1', [id]);
  revalidatePath('/admin', 'layout');
}

/* Contact form */
export async function sendMessage(_: { ok?: boolean; error?: string }, form: FormData): Promise<{ ok?: boolean; error?: string }> {
  if (form.get('company_url')) return { ok: true };
  const name = str(form.get('name'), 100); const email = str(form.get('email'), 160); const topic = str(form.get('topic'), 60); const message = str(form.get('message'), 5000);
  if (!name || !EMAIL.test(email) || message.length < 10) return { error: 'Fill in your name, a valid email address and a message of at least 10 characters.' };
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const key = `contact:${ip}`.slice(0, 200); const now = Date.now(); const old = now - 3_600_000;
  await run(
    `insert into pc_rate_limit (id, \`key\`, count, lastRequest) values ($1, $1, 1, $2)
     on duplicate key update count = if(lastRequest < $3, 1, count + 1), lastRequest = if(lastRequest < $3, $2, lastRequest)`, [key, now, old]);
  const hit = await one<{ count: number }>('select count from pc_rate_limit where `key` = $1', [key]);
  if (hit!.count > 5) return { error: 'You have sent several messages in the last hour. Please try again later.' };
  await run('insert into pc_messages (id, name, email, topic, message, created_at) values ($1, $2, $3, $4, $5, utc_timestamp(3))', [randomUUID(), name, email, topic, message]);
  return { ok: true };
}
