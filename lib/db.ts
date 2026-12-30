import 'server-only';
import pg from 'pg';

const g = globalThis as unknown as { pcPool?: pg.Pool };
export const hasDb = !!process.env.DATABASE_URL;
export const pool = (g.pcPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 8 }));

export async function q<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  // Lets the site build on a host that adds the database only at run time.
  if (!hasDb) {
    if (process.env.NEXT_PHASE === 'phase-production-build') return [];
    throw new Error('DATABASE_URL is not set');
  }
  return (await pool.query(text, params)).rows as T[];
}
export const one = async <T = any>(text: string, params: unknown[] = []) => (await q<T>(text, params))[0] as T | undefined;
