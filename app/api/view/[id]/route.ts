import { hasDb, run } from '@/lib/db';
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bot = /bot|crawl|spider|slurp|preview/i.test(req.headers.get('user-agent') ?? 'bot');
  if (hasDb && !bot && /^[0-9a-f-]{36}$/.test(id)) await run("update pc_releases set views = views + 1 where id = $1 and status = 'published'", [id]);
  return new Response(null, { status: 204 });
}
