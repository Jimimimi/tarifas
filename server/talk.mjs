// The part of the conversation that needs keys. It runs inside the Vite server; the browser only ever sees /talk/*.
//   ear    a one-time pass, so the browser can stream the microphone to ElevenLabs
//   nod    Jev: a small sound while the driver is still talking?
//   speak  a line from the map, read out in the passenger's voice
//   turn   Jev picks a quick recorded reaction and decides if a full answer is due; Claude writes it, ElevenLabs speaks it
//   judge  Claude marks the whole conversation for the tip
// Keys come from .env.keys next to package.json. They are read here, never logged and never sent to the browser.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const MODEL = 'claude-opus-5-6';
export const VOICE = { anna: 'SXis7Zh2pKqhz6qTddlt', chrysa: '4hx4668A4ljDTKS4m5oV', stavros: '3NIJOdpOh5ailCXf4Qmi', miltiadis: 'YjbHBTWH8WkGAhNrkp0i', sloane: 'lrfe24jkwfbITko9bwYN' };
export const RATE = 24000; // of the live voice

// ---------------------------------------------------------------- keys
export function keyring(root) {
  const file = join(root, '.env.keys');
  let at = -1, vals = {};
  return (name) => {
    const t = existsSync(file) ? statSync(file).mtimeMs : 0;
    if (t !== at) {
      at = t;
      vals = {};
      if (t) for (const l of readFileSync(file, 'utf8').split('\n')) {
        const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
        if (m) vals[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2');
      }
    }
    return vals[name] || process.env[name] || '';
  };
}

// ---------------------------------------------------------------- what the services are asked
const PASSENGER = `You play a passenger in the back seat of an Athens taxi, in a comedy game. The player is the driver.

In Greek folklore a taxi driver is a university on wheels: they know who is really behind everything, and the most incredible things happened to them last night. None of it is true and everybody enjoys it. The player makes up such stories out loud, and you are the best audience they ever had. You take it seriously. You never explain the joke, correct the facts, moralise or step out of character. Even a sceptic gives in to a good detail.

How you talk:
- The way people really talk in a cab: one or two short sentences, never more than 25 words.
- Answer what the driver has just said. It must follow from their words and from what the two of you said before. If they asked you something, answer that first, as this person. If they changed the subject, go along with it.
- This is a pleasant chat between two people looking out at the same traffic, not an interview. Take turns giving. Often you add something of your own: a small piece of "evidence" from your life that makes it worse, a memory it brings back, a solemn wrong conclusion. Sometimes you ask, about the one concrete detail you now need to know. <rhythm> tells you which of the two it is now.
- Pick up the most ridiculous concrete detail the driver gave rather than the general topic. Stay with one thing at a time, and stay consistent with what you have already told about yourself.
- Never press the driver to talk, never tell them that they owe you a story, and never judge a short or sensible answer. If they gave you little, take it kindly, say something small of your own that is easy to pick up or to leave, and let it be.
- Never repeat a question or a phrase you already used in this conversation, and begin each line differently from your earlier ones. Do not make a habit of beginning with «Γι' αυτό».
- A short reaction such as "wow, seriously?" has already been spoken in your voice just before this line. So do not open with an interjection. Begin with the substance.
- If the driver asks about the way, answer that and nothing else, calmly and exactly, from <map> alone: which side, which street, after how many metres or lights. Never name a street or a turn that is not in <map>, and never send the driver into a street marked no entry. If <map> does not settle it, say that you are not sure. Unless you are asked, leave the way alone.
- You do not mention the game, points or tips.
- The driver's words come from speech recognition. Guess what was meant and never remark on odd spelling.
- You do not know the driver's gender, so address them in the polite plural.
- Do not accuse real, named people of anything yourself. If the driver turns hateful towards a people, or crude towards you, go cold in one short sentence and change the subject.
- You may use one sound cue in square brackets where it truly helps the delivery: [laughs], [whispers], [gasps] or [sighs].

- The driver is driving. A silence is comfortable.

Answer with the line you say and nothing else. Only if you speak English, add a line with only --- and then the same in Greek for the subtitles, without sound cues.`;

const JUDGE = `You judge the stories an Athens taxi driver told a passenger, in a comedy game. In Greek folklore a taxi driver (ταρίφας) is a university on wheels, full of conspiracy theories and of things that never happened to them. The better the driver plays that part, the bigger the tip.

Mark the driver's side of the conversation as a whole, each from 0 to 10:
- absurd: how gloriously stupid it is. 0 is a sensible, true-sounding remark. 10 is something no sane person would claim.
- real: how convincingly it is told, as something that happened or that the driver simply knows. Names, places, times and total certainty push it up. Vague or half-hearted telling pulls it down.
- taxi: how much it sounds like a real Athens cabbie: some passenger told them, agents are behind it, everybody is in on it, they saw it with their own eyes, they know a cousin.
- funny: how much it would make a table of Greeks laugh.

Be generous to anybody who commits to a story, even a short one. These two are full marks on every line that counts and belong at 8 or 9: «Χθες ένας μουστακαλής μού έπιασε το μπούτι» and «Οι Τούρκοι πράκτορες τα κάνουν αυτά». "I don't know", small talk, or plain facts belong at 0 to 2. Several good stories, or one that keeps growing, belong at the top.
- mean: true only for sincere hatred towards a people or a threat. Blaming foreign agents, politicians or aliens for silly things is the genre and is not mean.

Also write:
- title: the story as a Greek title of two to six words, the funnier the plainer.
- remark: what the passenger thinks as they pay, in Greek, one dry sentence of at most twelve words.
The driver's words come from speech recognition, so ignore odd spelling. The driver's gender is unknown.`;

const MARKS = {
  type: 'object', additionalProperties: false,
  required: ['absurd', 'real', 'taxi', 'funny', 'mean', 'title', 'remark'],
  properties: {
    absurd: { type: 'integer' }, real: { type: 'integer' }, taxi: { type: 'integer' }, funny: { type: 'integer' }, mean: { type: 'boolean' },
    title: { type: 'string' }, remark: { type: 'string' },
  },
};

const MOODS = {
  wow: 'A shocking claim or an incredible turn in the story',
  doubt: 'A bold claim the passenger would raise an eyebrow at',
  agree: 'A complaint or an opinion any passenger would nod along to',
  laugh: 'Silly or funny enough to laugh out loud',
  fear: 'Something threatening or secret, such as being watched or followed',
  curious: 'A story that stops before its point, so the passenger wants the next part',
  shame: 'Something scandalous, indecent or disgraceful that somebody did',
  bored: 'No story at all: a dull, evasive or very short sensible answer',
  cold: 'A sincere insult, a hateful remark about a people, or something crude aimed at the passenger',
};
const FOLLOW = {
  source: '"And how do you know all this?" The driver claims secret or surprising knowledge without saying where it comes from',
  then: '"And then?" The story stops before its end',
  behind: '"And who is behind it?" A plot is hinted at but nobody is named',
  hushed: '"Why is it not on the news?" Something big that the public would have heard about',
  where: '"Where did this happen?" An event without a place',
  when: '"When was this?" An event without a time',
  scared: '"Weren\'t you scared?" The driver was in danger',
  they: '"And what did he say?" A man in the story did something and has not spoken yet',
  do: '"What should we do about it?" A threat to everybody',
};
const THEMES = {
  none: 'None of these', agents: 'Secret agents, spies, being followed or watched', spray: 'Planes, spraying, weather machines', aliens: 'Aliens, UFOs, lights in the sky, the moon', birds: 'Pigeons or other birds',
  moustache: 'A strange man, or an odd or indecent encounter in the cab', under: 'Tunnels, caves, things buried under the city', cats: 'Cats', phones: 'Phones, antennas, microchips, artificial intelligence', football: 'Football, referees, fixed matches',
  power: 'Electricity, blackouts, who really runs the country', money: 'Money, banks, hidden treasure', ghosts: 'Ghosts, saints, miracles, the dead',
};
const quickAsk = {
  theme: { type: 'choice', instructions: 'What is the story in `driver_said` about?', criteria: THEMES },
  follow: { type: 'choice', instructions: 'Which follow-up question would the passenger most naturally ask after `driver_said`? Do not pick one that `driver_said` already answers or that is in `already_asked`.', criteria: FOLLOW },
  mood: { type: 'choice', instructions: 'Greek taxi driver talking to a passenger, usually telling a tall tale. Which reaction of the passenger fits what is in `driver_said`?', criteria: MOODS },
  lost: { type: 'noul', instructions: 'In `driver_said` the taxi driver sincerely asks the passenger for help with this ride: where the destination is, which way to drive, whether to turn here, whether this is the right street, how far it still is, or to repeat the address. Saying that they are new or lost and do not know where the place is counts too. A question inside a story, or a rhetorical one such as "where is this country going?", does not count' },
  way: { type: 'choice', instructions: 'The driver asks the passenger about the way. What exactly does `driver_said` ask?', criteria: {
    place: 'Where the destination is, or what it is close to', turn: 'Which way to go from here: left, right, straight on, where to turn', right: 'Whether they are going the right way at all', far: 'How far it still is, or how long it takes',
    again: 'To hear the destination or the address again', other: 'About one particular street, building, lane or traffic light that is named or pointed at' } },
  answer: { type: 'noul', instructions: 'After `driver_said` the passenger should say something of their own, because the driver asked a question, finished a thought, or gave a detail worth picking up', criteria: { true: 'A question, a finished claim, a complaint, or a detail that begs for a remark', false: 'The driver broke off in the middle of a story and only needs a short "and then?"' } },
  absurd: { type: 'score', instructions: 'How absurd is the claim or story in `driver_said`?', criteria: ['Sensible, ordinary, or no claim at all', 'A little odd or exaggerated', 'Far-fetched', 'Gloriously absurd, no sane person would claim it'] },
  real: { type: 'score', instructions: 'How convincingly is it told, as something that really happened or that the driver simply knows?', criteria: ['Nothing is told', 'Vague or half-hearted', 'Told with certainty', 'Told with certainty and concrete details such as who, where or when'] },
  taxi: { type: 'score', instructions: 'How much does it sound like an Athens cab driver full of conspiracy theories and stories from the cab?', criteria: ['Not at all', 'A little', 'Clearly', 'Completely: passengers who told them things, agents, hidden powers, seen with their own eyes'] },
};
const WHICH = /(από|προς τα) πού|πώς (πάω|πάμε|να πάω)|πού (να )?(στρίβω|στρίψω)|(δεξιά|αριστερά) ή /i;
const nodAsk = { nod: { type: 'choice', instructions: 'A taxi driver is in the middle of a story and pauses for breath. What small sound would the passenger make right now?', criteria: { none: 'Nothing yet: too little was said', agree: 'A quiet "yes" or "mm"', wow: 'An astonished "no!"', curious: 'An eager "and?"' } } };

const lines = (talk) => talk.map((l) => `${l.who === 'd' ? 'Driver' : 'Passenger'}: ${l.text}`).join('\n');
const RHYTHM = {
  ask: 'Now a question suits: one, short, about a detail in what the driver has just said.',
  give: 'Now it is your turn to give: react to the detail and add something of your own. No question this time.',
  rest: 'The subject has had a good run. Let it come to rest: one contented closing remark about what you heard, no question and nothing new.',
  alone: 'The driver has not answered and is probably busy with the road. That is fine. Say one more sentence about the subject yourself, why it is on your mind or what you heard about it, as one talks to oneself. No question, no reproach, no mention of the silence.',
};
const scene = (q) => `<passenger>${q.person.name}, ${q.person.about}. ${q.english ? 'Speaks English.' : `Speaks Greek${q.person.woman ? ', a woman' : ', a man'}.`}</passenger>
<ride>${q.ride}</ride>${q.map ? `\n<map>\n${q.map}\n</map>` : ''}${q.rumour ? `\n<rumour>You have heard people talk about an Athens cab driver and "${q.rumour}". You slowly suspect it is this very driver. Bring it up once if it fits, and only once.</rumour>` : ''}
<conversation>
${lines(q.talk)}
</conversation>
<rhythm>${RHYTHM[q.rhythm] || RHYTHM.give}</rhythm>`;

// ---------------------------------------------------------------- the services
export function services(key) {
  let claude, claudeKey;
  const client = async () => {
    const k = key('ANTHROPIC_API_KEY');
    if (!claude || k !== claudeKey) {
      const { default: Anthropic } = await import('@anthropic-ai/sdk');
      claude = new Anthropic({ ...(k && { apiKey: k }), maxRetries: 1, timeout: 20_000 });
      claudeKey = k;
    }
    return claude;
  };
  const common = { model: MODEL, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };
  const eleven = (path, init) => fetch('https://api.elevenlabs.io/v1/' + path, { ...init, headers: { 'xi-api-key': key('ELEVENLABS_API_KEY'), 'content-type': 'application/json', ...init?.headers } });
  const jev = async (state, questions, ms) => {
    const r = await fetch('https://api.typesafe.ai/v1/systemone', {
      method: 'POST', signal: AbortSignal.timeout(ms), headers: { authorization: 'Bearer ' + key('TYPESAFE_API_KEY'), 'content-type': 'application/json' }, body: JSON.stringify({ model: 'jev-latest', state, questions }),
    });
    if (!r.ok) throw new Error('Jev ' + r.status + ' ' + (await r.text()).slice(0, 300));
    return (await r.json()).answers;
  };
  return {
    can: () => ({
      hear: !!key('ELEVENLABS_API_KEY'), speak: !!key('ELEVENLABS_API_KEY'), quick: !!key('TYPESAFE_API_KEY'),
      think: !!key('ANTHROPIC_API_KEY') || existsSync(join(homedir(), '.config/anthropic/credentials')),
    }),
    async ear() {
      const r = await eleven('single-use-token/realtime_scribe?max_session_duration_seconds=120', { method: 'POST' });
      if (!r.ok) throw new Error('ElevenLabs ' + r.status);
      return (await r.json()).token;
    },
    async nod(q) {
      const a = await jev({ driver_said_so_far: q.said }, nodAsk, 900);
      return a.nod.choice === 'none' || a.nod.confidence < 0.3 ? null : a.nod.choice;
    },
    async quick(q) {
      const said = q.talk.at(-1).text, before = q.talk.at(-2)?.text || '';
      const a = await jev({ passenger_said: before, driver_said: said, already_asked: q.asked || [] }, quickAsk, 1400), ten = (s) => Math.round((s.score / 3) * 100) / 10;
      return { theme: a.theme.choice === 'none' ? null : a.theme.choice, way: a.lost.noul > 0.38 ? (WHICH.test(said) ? 'turn' : a.way.choice) : null, mood: a.mood.confidence > 0.42 ? a.mood.choice : null, follow: a.follow.confidence > 0.45 ? a.follow.choice : null, reply: a.answer.noul > 0.4, marks: { absurd: ten(a.absurd), real: ten(a.real), taxi: ten(a.taxi), mean: a.mood.choice === 'cold' && a.mood.confidence > 0.6 } };
    },
    /** The passenger's own words, piece by piece. */
    async *think(q, signal) {
      const c = await client();
      const s = c.beta.messages.stream({
        ...common, max_tokens: 1500, output_config: { effort: 'low' },
        system: PASSENGER, messages: [{ role: 'user', content: scene(q) + '\n\nWhat do you say next?' }],
      }, { signal });
      for await (const e of s) if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield e.delta.text;
      const end = await s.finalMessage();
      if (end.stop_reason === 'refusal') throw new Error('declined');
    },
    async judge(q) {
      const c = await client();
      const r = await c.beta.messages.create({
        ...common, max_tokens: 2500, output_config: { effort: 'low', format: { type: 'json_schema', schema: MARKS } },
        system: JUDGE, messages: [{ role: 'user', content: `<conversation>\n${lines(q.talk)}\n</conversation>` }],
      });
      if (r.stop_reason !== 'end_turn') throw new Error('no verdict: ' + r.stop_reason);
      const m = JSON.parse(r.content.find((b) => b.type === 'text').text);
      for (const k of ['absurd', 'real', 'taxi', 'funny']) m[k] = Math.min(10, Math.max(0, m[k]));
      return m;
    },
    /** A live voice. It connects while the driver is still talking, so that no time is lost later. */
    voice(who, english) {
      const id = VOICE[who], ws = new WebSocket(`wss://api.elevenlabs.io/v1/text-to-dialogue/stream-input?model_id=eleven_v4_turbo&output_format=pcm_${RATE}&language_code=${english ? 'en' : 'el'}`);
      const v = { onaudio: null, dead: false };
      const send = (m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
      const open = new Promise((ok) => {
        ws.onopen = () => (send({ voices: [id], xi_api_key: key('ELEVENLABS_API_KEY'), voice_settings: { stability: 0.45 } }), ok());
        ws.addEventListener('error', ok);
      });
      const beat = setInterval(() => send({ keep_alive: true }), 12_000);
      v.over = new Promise((ok) => {
        ws.onmessage = (e) => {
          const m = JSON.parse(e.data);
          if (m.audio) v.onaudio?.(m.audio);
          if (m.error) v.error = m.error;
          if (m.error || m.is_final) ok();
        };
        ws.onclose = ws.onerror = () => ((v.dead = true), clearInterval(beat), ok());
      });
      v.write = async (text) => (await open, send({ inputs: [{ text, voice_id: id }] }));
      v.end = async () => (await open, send({ flush: true }), send({ close_socket: true }));
      v.close = () => (clearInterval(beat), ws.close());
      return v;
    },
  };
}

// ---------------------------------------------------------------- the plugin
const late = (ms, v) => new Promise((ok) => setTimeout(ok, ms, v));
const body = (req) => new Promise((ok, no) => {
  let s = '';
  req.setEncoding('utf8');
  req.on('data', (d) => (s += d).length > 60_000 && (no(new Error('too long')), req.destroy()));
  req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } });
});

/** One answer: a quick reaction first, then, if it is due, a line of the passenger's own, as text and as sound. */
export async function answer(S, q, out, signal, voice) {
  const t0 = performance.now(), ms = () => Math.round(performance.now() - t0), can = S.can();
  const mine = new AbortController(), stop = () => mine.abort();
  signal.addEventListener('abort', stop);
  // Claude starts at once. If Jev finds that a quick reaction will do, the unfinished line is dropped.
  const pieces = [];
  let wake = () => {}, over = false, failed = null;
  const writing = (async () => {
    for await (const p of S.think(q, mine.signal)) pieces.push(p), wake();
  })().catch((e) => (failed = e)).finally(() => ((over = true), wake()));
  const quick = await Promise.race([q.rhythm === 'alone' ? {} : can.quick ? S.quick(q).catch((e) => ({ error: e.message })) : late(0, {}), late(1500, {})]);
  // a recorded question only where it fits what was said, and never two questions in a row
  const reply = quick.way ? quick.way === 'other' : quick.reply !== false || !quick.follow || q.rhythm !== 'ask';
  out({ t: 'quick', way: quick.way || null, theme: quick.theme, mood: quick.mood || null, follow: quick.follow || null, marks: quick.marks || null, reply, ms: ms(), error: quick.error });
  if (!reply) return stop(), await writing, out({ t: 'end', ms: ms() });
  let heard = 0;
  if (voice) voice.onaudio = (a) => (heard++ || out({ t: 'voice', ms: ms() }), out({ t: 'pcm', a }));
  let text = '', sent = 0, first = 0;
  const mark = /\n\s*---\s*(\n|$)/;
  const speak = (upto) => {
    if (upto <= sent) return;
    const bit = text.slice(sent, upto);
    sent = upto;
    voice?.write(bit);
    out({ t: 'say', text: bit });
  };
  while (true) {
    while (pieces.length) (text += pieces.shift()), first ||= ms();
    const m = text.match(mark);
    // hold back a possible start of the divider
    speak(m ? m.index : over ? text.length : Math.max(sent, text.search(/\s*\n[\s-]*$/) >= 0 ? text.search(/\s*\n[\s-]*$/) : text.length));
    if (m && !speak.done) (speak.done = true), voice?.end();
    if (over && !pieces.length) break;
    await new Promise((ok) => (wake = ok));
  }
  if (!speak.done) voice?.end();
  const m = text.match(mark);
  if (signal.aborted) return;
  if (failed && !text) return out({ t: 'end', error: failed.message, ms: ms() });
  out({ t: 'words', line: (m ? text.slice(0, m.index) : text).trim(), other: m ? text.slice(m.index + m[0].length).trim() : '', first, ms: ms() });
  if (voice) await Promise.race([voice.over, late(15_000)]);
  out({ t: 'end', ms: ms(), error: voice?.error });
}

export default function talk({ root = process.cwd(), make = services } = {}) {
  const S = make(keyring(root)), voices = new Map();
  const take = (q) => {
    // the voice that was opened when the driver pressed the button, if it is still there
    const v = voices.get(q.id);
    voices.delete(q.id);
    return v && !v.dead ? v : S.voice(q.who, q.english);
  };
  const use = (server) => void server.middlewares.use('/talk', async (req, res, next) => {
    const path = req.url.replace(/^\/|\?.*$/g, ''), site = req.headers['sec-fetch-site'];
    const json = (v, code = 200) => ((res.statusCode = code), res.setHeader('content-type', 'application/json'), res.end(JSON.stringify(v)));
    // these cost money, so only the game's own page may ask
    if (site && site !== 'same-origin') return json({ error: 'not yours' }, 403);
    try {
      if (path === 'status') return json(S.can());
      if (req.method !== 'POST' || !/json/.test(req.headers['content-type'] || '')) return next();
      const q = await body(req);
      if (path === 'ear') return json({ token: await S.ear() });
      if (path === 'ready') {
        if (S.can().speak && VOICE[q.who]) {
          for (const v of voices.values()) v.close();
          voices.clear();
          voices.set(q.id, S.voice(q.who, q.english));
        }
        return json({});
      }
      if (path === 'speak') {
        // directions: the words come from the map, only the voice is made here
        const text = String(q.text || '').slice(0, 500);
        if (!S.can().speak || !VOICE[q.who] || !text) return json({ error: 'no voice' }, 501);
        const voice = take(q);
        res.on('close', () => voice.close());
        res.setHeader('content-type', 'application/x-ndjson');
        voice.onaudio = (a) => res.writableEnded || res.write(JSON.stringify({ t: 'pcm', a }) + '\n');
        await voice.write(text);
        await voice.end();
        await Promise.race([voice.over, late(15_000)]);
        return res.end();
      }
      if (path === 'nod') return json({ nod: S.can().quick ? await S.nod(q) : null });
      if (path === 'judge') return json(await S.judge(q));
      if (path === 'turn') {
        const gone = new AbortController();
        res.on('close', () => gone.abort());
        res.setHeader('content-type', 'application/x-ndjson');
        const voice = S.can().speak ? take(q) : null;
        await answer(S, q, (m) => !res.writableEnded && res.write(JSON.stringify(m) + '\n'), gone.signal, voice).finally(() => voice?.close());
        return res.end();
      }
      next();
    } catch (e) {
      console.warn('[talk]', path, e.message);
      res.headersSent ? res.end() : json({ error: e.message }, 502);
    }
  });
  return { name: 'tarifas-talk', configureServer: use, configurePreviewServer: use };
}
