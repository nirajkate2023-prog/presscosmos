import 'server-only';
import pg from 'pg';

const g = globalThis as unknown as { pcPool?: pg.Pool };
export const hasDb = !!process.env.DATABASE_URL;
export const pool = (g.pcPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));

export async function q<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  // Without a database the public pages still open, but empty, so a preview can be looked at.
  if (!hasDb) {
    if (!/^\s*select/i.test(text)) throw new Error('DATABASE_URL is not set');
    console.error('DATABASE_URL is not set. Showing empty content.');
    return [];
  }
  return (await pool.query(text, params)).rows as T[];
}
export const one = async <T = any>(text: string, params: unknown[] = []) => (await q<T>(text, params))[0] as T | undefined;
