import { showing } from '@/lib/ads';
import { maybeDb } from '@/lib/db';

/** Which adverts hang in the bus shelters. Without an answer the game puts up its own. Not called "ads", because blockers would stop it. */
export async function GET(req: Request) {
  void req.headers; // at every request: the list changes
  try {
    if (await maybeDb()) return Response.json({ on: await showing() }, { headers: { 'cache-control': 'public, max-age=0, s-maxage=60' } });
  } catch (e) {
    console.warn('[posters]', (e as Error).message);
  }
  return Response.json({ on: null }, { headers: { 'cache-control': 'no-store' } });
}
