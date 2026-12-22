import type { Question } from './ask';
import type { Quick, Services, Voice } from './services';

export const late = <T,>(ms: number, v?: T) => new Promise<T | undefined>((ok) => setTimeout(ok, ms, v));

/** One answer: a quick reaction first, then, if it is due, a line of the passenger's own, as text and as sound. */
export async function answer(S: Services, q: Question, out: (m: Record<string, unknown>) => void, signal: AbortSignal, voice: Voice | null) {
  const t0 = performance.now(), ms = () => Math.round(performance.now() - t0), can = S.can();
  const mine = new AbortController(), stop = () => mine.abort();
  signal.addEventListener('abort', stop);
  // Claude starts at once. If Jev finds that a quick reaction will do, the unfinished line is dropped.
  const pieces: string[] = [];
  let wake = () => {}, over = false, failed: Error | null = null;
  const writing = (async () => {
    for await (const p of S.think(q, mine.signal)) pieces.push(p), wake();
  })().catch((e) => (failed = e)).finally(() => ((over = true), wake()));
  const quick: Quick = (await Promise.race([q.rhythm === 'alone' ? {} : can.quick ? S.quick(q).catch((e) => ({ error: e.message })) : late(0, {}), late(1500, {})])) || {};
  // a recorded question only where it fits what was said, and never two questions in a row
  const reply = quick.way ? quick.way === 'other' : quick.reply !== false || !quick.follow || q.rhythm !== 'ask';
  out({ t: 'quick', way: quick.way || null, theme: quick.theme, mood: quick.mood || null, follow: quick.follow || null, marks: quick.marks || null, reply, ms: ms(), error: quick.error });
  if (!reply) return stop(), await writing, out({ t: 'end', ms: ms() });
  let heard = 0;
  if (voice) voice.onaudio = (a) => (heard++ || out({ t: 'voice', ms: ms() }), out({ t: 'pcm', a }));
  let text = '', sent = 0, first = 0, ended = false;
  const mark = /\n\s*---\s*(\n|$)/;
  const speak = (upto: number) => {
    if (upto <= sent) return;
    const bit = text.slice(sent, upto);
    sent = upto;
    voice?.write(bit);
    out({ t: 'say', text: bit });
  };
  while (true) {
    while (pieces.length) (text += pieces.shift()), (first ||= ms());
    const m = text.match(mark), tail = text.search(/\s*\n[\s-]*$/);
    // hold back a possible start of the divider
    speak(m ? m.index! : over ? text.length : Math.max(sent, tail >= 0 ? tail : text.length));
    if (m && !ended) (ended = true), voice?.end();
    if (over && !pieces.length) break;
    await new Promise<void>((ok) => (wake = ok));
  }
  if (!ended) voice?.end();
  const m = text.match(mark);
  if (signal.aborted) return;
  if (failed && !text) return out({ t: 'end', error: (failed as Error).message, ms: ms() });
  out({ t: 'words', line: (m ? text.slice(0, m.index) : text).trim(), other: m ? text.slice(m.index! + m[0].length).trim() : '', first, ms: ms() });
  if (voice) await Promise.race([voice.over, late(5000).then(() => heard && late(10_000))]); // silent for so long, it will not come: the words are shown
  out({ t: 'end', ms: ms(), error: voice?.error });
}
