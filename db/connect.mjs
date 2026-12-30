/** Reads DATABASE_URL, or the separate DB_ settings, whichever the host provides. */
export function connection(env = process.env) {
  const base = { charset: 'utf8mb4', timezone: 'Z' };
  // On newer Node.js versions "localhost" can mean an address MySQL does not listen on.
  const host = (h) => (!h || h === 'localhost' ? '127.0.0.1' : h);
  if (env.DATABASE_URL) {
    const u = new URL(env.DATABASE_URL);
    return { ...base, host: host(u.hostname), port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: decodeURIComponent(u.pathname.slice(1)) };
  }
  if (env.DB_NAME && env.DB_USER) {
    return { ...base, host: host(env.DB_HOST), port: Number(env.DB_PORT || 3306), user: env.DB_USER, password: env.DB_PASSWORD ?? '', database: env.DB_NAME };
  }
  return null;
}
