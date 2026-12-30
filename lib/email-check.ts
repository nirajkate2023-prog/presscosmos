import 'server-only';
import { resolve4, resolveMx } from 'node:dns/promises';
import disposable from 'disposable-email-domains';

const blocked = new Set<string>(disposable as string[]);
const gone = (e: unknown) => ['ENOTFOUND', 'ENODATA'].includes((e as NodeJS.ErrnoException).code ?? '');

/** Returns a reason the address can't be used, or null. Lookup failures on our side never block anyone. */
export async function emailProblem(email: string): Promise<string | null> {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return 'Enter a valid email address.';
  if (blocked.has(domain)) return 'Temporary email addresses are not accepted. Use your work or personal address.';
  if (process.env.SKIP_MX_CHECK) return null;
  const lookup = (async () => {
    try { return (await resolveMx(domain)).some((r) => r.exchange) ? null : 'bad'; }
    catch (e) {
      if (!gone(e)) return null;
      try { await resolve4(domain); return null; } catch (e2) { return gone(e2) ? 'bad' : null; }
    }
  })();
  const result = await Promise.race([lookup, new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
  return result ? `${domain} cannot receive email. Check the address for a typo.` : null;
}
