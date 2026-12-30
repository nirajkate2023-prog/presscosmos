import type { NextConfig } from 'next';

const site = (process.env.SITE_URL || '').replace(/\/+$/, '');
const dev = process.env.NODE_ENV === 'development';
const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self'", `connect-src 'self'${dev ? ' ws:' : ''}`, "object-src 'none'",
  "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');

// Addresses from the previous website, so old links keep working.
const old: Record<string, string> = {
  index: '/', newsroom: '/news', pricing: '/pricing', submit: '/submit', 'how-it-works': '/how-it-works', about: '/about',
  contact: '/contact', faq: '/faq', blog: '/blog', resources: '/blog', industries: '/industries', privacy: '/privacy',
  terms: '/terms', refunds: '/refunds', cookies: '/privacy', gdpr: '/privacy', 'editorial-guidelines': '/editorial-guidelines',
  services: '/how-it-works', distribution: '/how-it-works', 'ai-visibility': '/how-it-works', 'seo-pr': '/how-it-works',
  'how-to-write-a-press-release': '/blog/how-to-write-a-press-release', 'aeo-geo-llmo-explained': '/blog/seo-aeo-geo-llmo-explained',
  technology: '/industry/technology', saas: '/industry/technology', healthcare: '/industry/healthcare', education: '/industry/education',
  finance: '/industry/finance', 'real-estate': '/industry/real-estate', 'ecommerce-retail': '/industry/consumer',
  'travel-hospitality': '/industry/travel', automotive: '/industry/automotive', entertainment: '/industry/entertainment',
  'press-release-pricing-guide': '/pricing', 'press-release-seo-guide': '/blog/seo-aeo-geo-llmo-explained', 'ai-search-pr-2026': '/blog/seo-aeo-geo-llmo-explained',
  'newsroom-hosting': '/how-it-works', journalists: '/news', startups: '/industry/technology', agencies: '/faq', dmca: '/contact', glossary: '/blog',
};

export default {
  poweredByHeader: false,
  serverExternalPackages: ['mysql2', 'sharp', 'nodemailer', 'sanitize-html', 'disposable-email-domains'],
  experimental: { serverActions: { bodySizeLimit: '7mb' } },
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'Content-Security-Policy', value: csp },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
    ],
  }],
  redirects: async () => [
    // One address for everyone: logins only work on the main one.
    ...(site.startsWith('https://') ? [{ source: '/:path*', has: [{ type: 'host' as const, value: `www.${new URL(site).hostname}` }], destination: `${site}/:path*`, permanent: true }] : []),
    ...Object.entries(old).map(([k, destination]) => ({ source: `/${k}.html`, destination, permanent: true })),
  ],
} satisfies NextConfig;
