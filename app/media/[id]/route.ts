import { one } from '@/lib/db';
const UUID = /^[0-9a-f-]{36}$/;
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const img = UUID.test(id) ? await one<{ data: Buffer }>('select data from pc_images where id = $1', [id]) : undefined;
  if (!img) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(img.data), { headers: { 'content-type': 'image/webp', 'cache-control': 'public, max-age=31536000, immutable' } });
}
