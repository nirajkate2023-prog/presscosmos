import { randomUUID } from 'node:crypto';
import mysql from 'mysql2/promise';
import { posts } from '../content/posts.mjs';
import { connection } from './connect.mjs';
import { tables } from './schema.mjs';

/** Creates missing tables, and adds the starter guides the first time. Runs when the server starts. */
export async function setup() {
  const settings = connection();
  if (!settings) { console.error('No database settings found. See .env.example.'); return false; }
  const db = await mysql.createConnection(settings);
  try {
    // The host may start several copies at once. Only one of them prepares the database.
    const [[lock]] = await db.query("select get_lock('pc_setup', 30) as ok");
    if (!lock.ok) throw new Error('Another copy is still preparing the database.');
    const [found] = await db.query("show tables like 'pc\\_posts'");
    for (const t of tables) await db.query(t);
    if (!found.length) {
      for (const p of posts) {
        await db.query("insert into pc_posts (id, slug, title, summary, body, status, published_at, created_at, updated_at) values (?, ?, ?, ?, ?, 'published', utc_timestamp(3), utc_timestamp(3), utc_timestamp(3))",
          [randomUUID(), p.slug, p.title, p.summary, p.body.trim()]);
      }
    }
    await db.query("select release_lock('pc_setup')");
    console.log('Database is ready.');
    return true;
  } finally { await db.end(); }
}
