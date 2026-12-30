# Press Cosmos

A press release publishing website: companies create a verified account, submit a release, an editor reviews it, and it goes live on a fast page that search engines and AI assistants can read.

Built with Next.js, MySQL and Better Auth. Everything runs on one Hostinger web or cloud plan: the website, the database and the email.

## Launch on Hostinger

1. **Add the website.** In Hostinger, open Websites > Add website > I need a new site > Web app. Choose a temporary domain first, so the current website stays untouched.
2. **Import this repository** from GitHub. Choose Node.js 22. The build command is `npm run build`.
3. **Add the database.** Open the new website's dashboard > Databases, create a Hostinger MySQL database and click Add to app. This fills in `DATABASE_URL`.
4. **Fill in the other settings** below as environment variables.
5. **Redeploy.** The website creates its own tables and adds four starter guides when it starts.
6. **Create your admin account.** Sign up on the website with the address in `ADMIN_EMAILS` and confirm it. The admin panel is at `/admin`.

| Setting | What to enter |
| --- | --- |
| `SITE_URL` | The address of the website, such as `https://presscosmos.com`. Change it when you move from the temporary domain, then redeploy |
| `BETTER_AUTH_SECRET` | A long random string that you keep private |
| `ADMIN_EMAILS` | Your email address. Separate several with commas |
| `SMTP_HOST`, `SMTP_PORT` | `smtp.hostinger.com` and `465` for a Hostinger mailbox |
| `SMTP_USER`, `SMTP_PASS` | The mailbox address and its password |
| `MAIL_FROM` | The sender people see, such as `Press Cosmos <hello@presscosmos.com>` |

Never commit these values. While the site uses a temporary `hostingersite.com` address, search engines are asked to stay away.

## Work on it locally

```bash
npm install
cp .env.example .env     # set DATABASE_URL (MySQL or MariaDB) and BETTER_AUTH_SECRET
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
