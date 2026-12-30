// Creates the tables and adds the starter guides if the blog is empty.
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { posts } from '../content/posts.mjs';

if (!process.env.DATABASE_URL) {
  if (process.argv.includes('--optional')) {
    console.log('DATABASE_URL is not set, so the database was not prepared.');
    process.exit(0);
  }
  console.error('DATABASE_URL is not set. See .env.example.');
  process.exit(1);
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
const { rows } = await db.query('select count(*)::int as n from pc_posts');
if (rows[0].n === 0) {
  for (const p of posts) {
    await db.query(
      `insert into pc_posts (slug, title, summary, body, status, published_at) values ($1,$2,$3,$4,'published',now())`,
      [p.slug, p.title, p.summary, p.body.trim()],
    );
  }
  console.log(`Added ${posts.length} starter guides.`);
}
await db.end();
console.log('Database is ready.');
