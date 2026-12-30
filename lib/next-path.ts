/** Only allows redirects to pages on this site. */
export const safeNext = (v: unknown, fallback = '/dashboard') =>
  typeof v === 'string' && /^\/(?![/\\])[\w\-/?=&%.]*$/.test(v) ? v : fallback;
