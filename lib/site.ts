export const SITE = {
  name: 'Press Cosmos',
  url: (process.env.SITE_URL || (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : 'https://presscosmos.com')).replace(/\/$/, ''),
  tagline: 'Press release publishing for companies anywhere in the world',
  description:
    'Publish a press release that people, search engines and AI assistants can read. Every release is checked by an editor and gets its own permanent page.',
};
export const abs = (path: string) => SITE.url + path;

export type Plan = {
  id: string; name: string; price: number; unit: string; line: string; features: string[]; best?: boolean;
};
// Change prices and features here. They update the pricing page, the submission form and structured data.
export const PLANS: Plan[] = [
  {
    id: 'standard', name: 'Standard', price: 49, unit: 'per release',
    line: 'One announcement, published properly.',
    features: ['Editor review before publishing', 'Permanent release page', 'One image and media contact', 'Listed in your industry and company newsroom', 'Included in news sitemap and RSS feeds', 'View count in your dashboard'],
  },
  {
    id: 'featured', name: 'Featured', price: 149, unit: 'per release', best: true,
    line: 'For news you want noticed first.',
    features: ['Everything in Standard', 'Placed at the front of the home page headlines', 'Featured label in the newsroom', 'First in the review queue', 'Headline and summary edit by our team'],
  },
  {
    id: 'newsroom', name: 'Newsroom', price: 399, unit: 'for 10 releases',
    line: 'For teams that announce regularly.',
    features: ['Ten Standard releases', 'Use them whenever you like', 'One company newsroom page for all of them', 'One invoice for the full pack'],
  },
];
export const planName = (id: string) => PLANS.find((p) => p.id === id)?.name ?? id;

export const STATUS: Record<string, string> = {
  draft: 'Draft', submitted: 'In review', changes: 'Changes requested',
  published: 'Published', rejected: 'Not accepted', removed: 'Taken down',
};

export const LANGUAGES: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French', de: 'German', pt: 'Portuguese', it: 'Italian', nl: 'Dutch',
  hi: 'Hindi', mr: 'Marathi', bn: 'Bengali', ta: 'Tamil', te: 'Telugu', gu: 'Gujarati', ur: 'Urdu',
  ar: 'Arabic', he: 'Hebrew', tr: 'Turkish', ru: 'Russian', pl: 'Polish', id: 'Indonesian', vi: 'Vietnamese',
  th: 'Thai', ja: 'Japanese', ko: 'Korean', zh: 'Chinese',
};
export const isRtl = (l: string) => ['ar', 'he', 'ur'].includes(l);

export function formatDate(d: Date | string | null, time = false) {
  if (!d) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    ...(time ? { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' } : {}),
  }).format(new Date(d));
}
