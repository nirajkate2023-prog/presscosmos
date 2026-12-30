export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { setup } = await import('./db/setup.mjs');
  try { await setup(); } catch (e) { console.error('The database could not be prepared:', (e as Error).message); }
}
