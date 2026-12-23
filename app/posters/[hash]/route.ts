import { picture } from '@/lib/ads';
import { maybeDb } from '@/lib/db';

/** An uploaded advert. The address is made from the picture, so it can be kept for ever. */
export async function GET(_: Request, { params }: RouteContext<'/posters/[hash]'>) {
  const { hash } = await params, p = /^[0-9a-f]{24}$/.test(hash) && (await maybeDb().catch(() => null)) ? await picture(hash) : null;
  if (!p) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
  return new Response(new Uint8Array(p.picture), { headers: { 'content-type': p.type, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
}
