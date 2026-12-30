import 'server-only';
import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { emailProblem } from './email-check';
import { hasDb, one, pool } from './db';
import { sendMail } from './mail';
import { SITE } from './site';

export const auth = betterAuth({
  appName: SITE.name,
  baseURL: SITE.url,
  secret: process.env.BETTER_AUTH_SECRET || (process.env.NEXT_PHASE === 'phase-production-build' || !hasDb ? 'x'.repeat(40) : undefined),
  database: pool,
  user: {
    modelName: 'pc_user',
    additionalFields: {
      company: { type: 'string', required: false },
      website: { type: 'string', required: false },
      country: { type: 'string', required: false },
      blocked: { type: 'boolean', required: false, defaultValue: false, input: false },
    },
  },
  session: { modelName: 'pc_session' },
  account: { modelName: 'pc_account' },
  verification: { modelName: 'pc_verification' },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 10,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      after(() => sendMail(user.email, 'Reset your Press Cosmos password',
        [`Hello ${user.name},`, 'Use this link to choose a new password. It works for one hour. If you did not ask for it, you can ignore this email.'],
        { label: 'Choose a new password', url }));
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      after(() => sendMail(user.email, 'Confirm your email for Press Cosmos',
        [`Hello ${user.name},`, 'Confirm this email address to finish creating your account. The link works for one hour.'],
        { label: 'Confirm my email', url }));
    },
  },
  rateLimit: {
    enabled: true, storage: 'database', modelName: 'pc_rate_limit', window: 60, max: 60,
    customRules: {
      '/sign-up/email': { window: 3600, max: 6 },
      '/sign-in/email': { window: 60, max: 6 },
      '/request-password-reset': { window: 3600, max: 5 },
      '/send-verification-email': { window: 3600, max: 5 },
    },
  },
  // Hostinger's proxy sets x-real-ip itself. x-forwarded-for can be sent by the visitor, so it is not used.
  advanced: { ipAddress: { ipAddressHeaders: ['x-real-ip'] } },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/sign-up/email') return;
      const body = ctx.body ?? {};
      const problem = await emailProblem(String(body.email ?? ''));
      if (problem) throw new APIError('BAD_REQUEST', { message: problem });
      for (const k of ['name', 'company', 'website', 'country']) {
        if (String(body[k] ?? '').length > 200) throw new APIError('BAD_REQUEST', { message: `The ${k} is too long.` });
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const u = await one<{ blocked: boolean }>('select blocked from pc_user where id=$1', [session.userId]);
          if (u?.blocked) throw new APIError('FORBIDDEN', { message: 'This account is suspended. Contact us if you think this is a mistake.' });
        },
      },
    },
  },
});

export type User = { id: string; name: string; email: string; emailVerified: boolean; company?: string | null; website?: string | null; country?: string | null; blocked?: boolean | null };

const admins = () => (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
export const isAdmin = (u: User) => u.emailVerified && admins().includes(u.email.toLowerCase());

export async function currentUser(): Promise<User | null> {
  if (!hasDb) { await headers(); return null; }
  const s = await auth.api.getSession({ headers: await headers() });
  const u = s?.user as User | undefined;
  return u && u.emailVerified && !u.blocked ? u : null;
}
export async function requireUser(next = '/dashboard') {
  return (await currentUser()) ?? redirect(`/login?next=${encodeURIComponent(next)}`);
}
export async function requireAdmin() {
  const u = await requireUser('/admin');
  if (!isAdmin(u)) redirect('/dashboard');
  return u;
}
