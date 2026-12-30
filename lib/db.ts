import 'server-only';
import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { connection } from '@/db/connect.mjs';

const g = globalThis as unknown as { pcPool?: mysql.Pool };
const settings = connection();
export const hasDb = !!settings;
export const pool = (g.pcPool ??= mysql.createPool({ ...settings, connectionLimit: 8 }));

/** Queries use $1, $2 for values, so one value can appear in several places. */
function prepare(text: string, params: unknown[]) {
  const values: unknown[] = [];
  const sql = text.replace(/\$(\d+)/g, (_, n) => { values.push(params[Number(n) - 1] ?? null); return '?'; });
  return { sql, values, typeCast: (f: any, next: () => unknown) => (f.type === 'TINY' && f.length === 1 ? f.string() === '1' : next()) };
}

export async function q<T = any>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!hasDb) {
    // Without a database the public pages still open, but empty.
    console.error('No database settings found. Showing empty content.');
    return [];
  }
  return (await pool.query(prepare(text, params) as mysql.QueryOptions))[0] as T[];
}
export const one = async <T = any>(text: string, params: unknown[] = []) => (await q<T>(text, params))[0] as T | undefined;

/** For changes. Returns how many rows matched. */
export async function run(text: string, params: unknown[] = []): Promise<number> {
  if (!hasDb) throw new Error('No database settings found.');
  return ((await pool.query(prepare(text, params) as mysql.QueryOptions))[0] as ResultSetHeader).affectedRows;
}
