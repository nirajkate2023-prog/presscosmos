import type { ReleaseInput } from '@/components/release-form';
import { INDUSTRIES } from '@/content/industries';
import type { User } from './auth';
import type { Release } from './data';
export const industries = INDUSTRIES.map((i) => [i.slug, i.name] as [string, string]);
export const blankRelease = (u: User, plan = 'standard'): ReleaseInput => ({ title: '', summary: '', body: '', language: 'en', industry: 'technology', city: '', country: u.country || '', company: u.company || '', website: u.website || '', about: '', contact_name: u.name, contact_email: u.email, contact_phone: '', image_id: null, image_alt: '', plan });
export const toInput = (r: Release): ReleaseInput => ({ title: r.title, summary: r.summary, body: r.body, language: r.language, industry: r.industry, city: r.city, country: r.country, company: r.company, website: r.website, about: r.about, contact_name: r.contact_name, contact_email: r.contact_email, contact_phone: r.contact_phone, image_id: r.image_id, image_alt: r.image_alt, plan: r.plan });
