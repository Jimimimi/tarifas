// The part of the conversation that needs keys. The browser only ever sees /talk/*.
import { cookies } from 'next/headers';
import { after } from 'next/server';
import { z } from 'zod';
import { maybeDb } from '@/lib/db';
import { PLAYER, count, full, limited, ours, signed } from '@/lib/guard';
import { key, secret } from '@/lib/keys';
import { Turn, heard, judged, line, replied, said } from '@/lib/play';
import { answer, late } from '@/lib/talk/answer';
import { services, type Quick } from '@/lib/talk/services';

export const maxDuration = 60;

const used = new Map<string, number>(); // since the last time it was written down
const S = services(key, (what, n) => void used.set(what, (used.get(what) || 0) + n));
const write = () => {
  const e = Object.fromEntries([...used].map(([k, n]) => ['used:' + k, n]));
  used.clear();
  return count(e);
};
const json = (v: object, status = 200) => Response.json(v, { status, headers: { 'cache-control': 'no-store' } });
const OFF = { hear: false, speak: false, quick: false, think: false };

const Ear = z.object({}), Nod = z.object({ said: z.string().max(3000) });
const Speak = z.object({ who: Turn.shape.who, english: z.boolean().default(false), text: z.string().min(1).max(500) });
const Judge = z.object({ ride: z.uuid(), talk: z.array(line).max(40) });

const ASK = { turn: Turn, ear: Ear, speak: Speak, nod: Nod, judge: Judge };

/** Lines of JSON, one at a time, while they are being made. `work` goes on being waited for if the driver hangs up. */
function lines(req: Request, work: (out: (m: object) => void, gone: AbortSignal) => Promise<unknown>) {
  const gone = new AbortController(), enc = new TextEncoder();
  req.signal.addEventListener('abort', () => gone.abort());
  let done = () => {};
  after(new Promise<void>((ok) => (done = ok)));
  return new Response(new ReadableStream({
    async start(c) {
      const out = (m: object) => void (gone.signal.aborted || c.enqueue(enc.encode(JSON.stringify(m) + '\n')));
      try {
        await work(out, gone.signal);
      } catch (e) {
        console.warn('[talk]', (e as Error).message);
      }
      await write().catch(() => {});
      try { c.close(); } catch {}
      done();
    },
    cancel: () => gone.abort(),
  }), { headers: { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' } });
}

export async function GET(_: Request, { params }: RouteContext<'/talk/[what]'>) {
  if ((await params).what !== 'status') return json({ error: 'no such thing' }, 404);
  try {
    if (!secret() || !(await maybeDb())) return json(OFF);
    return json((await full()) ? { ...OFF, full: true } : S.can());
  } catch (e) {
    console.warn('[talk] database:', (e as Error).message);
    return json(OFF);
  }
}

export async function POST(req: Request, { params }: RouteContext<'/talk/[what]'>) {
  const { what } = await params, player = ours(req) && signed((await cookies()).get(PLAYER)?.value, 'player');
  if (!player) return json({ error: 'not yours' }, 403);
  if (!Object.hasOwn(ASK, what)) return json({ error: 'no such thing' }, 404);
  try {
    const raw = await req.text();
    if (raw.length > 60_000) return json({ error: 'too long' }, 413);
    const q = JSON.parse(raw), can = S.can();
    const parsed = ASK[what as keyof typeof ASK].safeParse(q);
    if (!parsed.success) return json({ error: 'not understood', at: parsed.error.issues[0].path.join('.') }, 400);
    const tired = await limited(what as keyof typeof ASK, player, req.headers);
    if (tired) return json({ error: 'enough', who: tired }, 429);

    if (what === 'ear') return json({ token: await S.ear() });
    if (what === 'nod') return json({ nod: can.quick ? await S.nod((parsed.data as z.infer<typeof Nod>).said) : null });
    if (what === 'judge') {
      const { ride, talk } = parsed.data as z.infer<typeof Judge>, own = await said(player, ride);
      const v = await S.judge(own.length ? own : talk);
      after(() => Promise.all([judged(player, ride, v), write()]));
      return json(v);
    }
    if (what === 'speak') {
      const { who, english, text } = parsed.data as z.infer<typeof Speak>;
      if (!can.speak) return json({ error: 'no voice' }, 501);
      return lines(req, async (out, gone) => {
        const voice = S.voice(who, english);
        gone.addEventListener('abort', voice.close);
        voice.onaudio = (a) => out({ t: 'pcm', a });
        await voice.write(text);
        await voice.end();
        await Promise.race([voice.over, late(15_000)]);
        voice.close();
      });
    }
    const t = parsed.data as Turn;
    return lines(req, async (out, gone) => {
      const voice = can.speak ? S.voice(t.who, t.english) : null, kept = heard(player, t).catch((e) => (console.warn('[talk] not kept:', e.message), null));
      let quick: Quick = {}, reply = '';
      await answer(S, { ...t, ride: t.scene }, (m) => {
        if (m.t === 'quick') quick = m as Quick;
        if (m.t === 'say') reply += m.text;
        if (m.t === 'words' && m.line) reply = m.line as string;
        out(m);
      }, gone, voice).finally(() => voice?.close());
      const id = await kept;
      if (id) await replied(id, reply.replace(/\[[a-z ]+\]\s*/gi, '').trim(), quick);
    });
  } catch (e) {
    console.warn('[talk]', what, (e as Error).message);
    return json({ error: 'failed' }, 502);
  }
}
