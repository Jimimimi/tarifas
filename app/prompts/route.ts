import { maybeDb } from '@/lib/db';
import { playing } from '@/lib/prompts';

/** What passengers may bring up. An empty answer makes the game use the questions it came with. */
export async function GET(req: Request) {
  void req.headers; // at every request: the list changes
  try {
    if (await maybeDb()) return Response.json(await playing(), { headers: { 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' } });
  } catch (e) {
    console.warn('[prompts]', (e as Error).message);
  }
  return Response.json({ greek: [], tourist: [], news: [] }, { headers: { 'cache-control': 'no-store' } });
}
