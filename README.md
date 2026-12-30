# Press Cosmos

A press release publishing website: companies create a verified account, submit a release, an editor reviews it, and it goes live on a fast page that search engines and AI assistants can read.

Built with Next.js, PostgreSQL (Supabase works) and Better Auth.

## What you need to launch

| Setting | Where it comes from |
| --- | --- |
| `SITE_URL` | Your address, `https://presscosmos.com` |
| `DATABASE_URL` | Supabase: Project > Connect > Session pooler |
| `BETTER_AUTH_SECRET` | A long random string. Run `openssl rand -base64 32` |
| `ADMIN_EMAILS` | Your email address. Separate several with commas |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | The mailbox that sends confirmation emails |

Put these in the host's environment variable settings. Never commit them.

1. **Create the tables.** Copy `.env.example` to `.env`, fill in `DATABASE_URL`, then run `npm install` and `npm run setup`. This also adds four starter guides. It never touches tables from the previous website.
2. **Deploy as a Node.js app** (Node 22 or 24). Build command `npm run build`, start command `npm start`.
3. **Create your admin account.** Sign up on the website with an address listed in `ADMIN_EMAILS` and confirm it. The admin panel is at `/admin`.

This is not a static website, so GitHub Pages and a plain `public_html` folder cannot run it. On Hostinger, add it as a Node.js web app.

## Work on it locally

```bash
npm install
cp .env.example .env     # set DATABASE_URL and BETTER_AUTH_SECRET
npm run setup
npm run dev
```

Without SMTP settings, emails are written to the `.mail` folder in development.

Checks: `npm test`, `npm run typecheck`, `npm run build`.

## Where to change things

| To change | Edit |
| --- | --- |
| Plans, prices, site description | `lib/site.ts` |
| Industry pages | `content/industries.ts` |
| Questions and answers | `content/faqs.ts` |
| Policies | `content/legal.ts` (ask a lawyer to review them) |
| Colours, type, animations | `app/globals.css`, `components/motion.tsx` |
| Blog posts and releases | The admin panel |

## How releases move

Draft > In review > Accepted, waiting for payment > Published. An editor can also ask for changes, decline, or take a page down. Payment is recorded by hand in the admin panel; no payment provider is connected.
