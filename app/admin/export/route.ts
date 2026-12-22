import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/admin';
import { everything } from '@/lib/log';

export const maxDuration = 300;

/** All that is kept from the last days as one file, sent while it is being read so that its size does not matter. ?days=0 for everything. */
export async function GET(req: Request) {
  if (!(await isAdmin())) redirect('/admin/login');
  const asked = Number(new URL(req.url).searchParams.get('days') ?? 7), days = Number.isInteger(asked) && asked >= 0 && asked <= 3650 ? asked : 7;
  const lines = everything(days), text = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async pull(c) {
      const { value, done } = await lines.next();
      if (done) c.close();
      else c.enqueue(text.encode(value));
    },
    cancel: () => void lines.return(undefined),
  });
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Athens' });
  const name = `tarifas-${day}-${days ? `${days}d` : 'all'}.jsonl`;
  return new Response(body, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'content-disposition': `attachment; filename="${name}"`, 'cache-control': 'no-store' } });
}
