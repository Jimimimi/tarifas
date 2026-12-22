import { isAdmin } from '@/lib/admin';
import { live } from '@/lib/live';

/** The map in /admin asks again and again. Unlike the one on the front page it always answers. */
export async function GET() {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  return Response.json(await live(), { headers: { 'cache-control': 'no-store' } });
}
