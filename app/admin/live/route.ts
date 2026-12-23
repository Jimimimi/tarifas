import { isAdmin } from '@/lib/admin';
import { headcount } from '@/lib/city';
import { live } from '@/lib/live';

/** The map in /admin asks again and again. Unlike the one on the front page it always answers. */
export async function GET() {
  if (!(await isAdmin())) return new Response(null, { status: 401 });
  const [now, city] = await Promise.all([live(), headcount()]);
  return Response.json({ ...now, city }, { headers: { 'cache-control': 'no-store' } });
}
