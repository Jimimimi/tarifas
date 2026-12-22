// The talking half of the game. A passenger asks, the driver holds a key and tells them how things really are.
// The words go to app/talk, which answers in three layers: a recorded reaction at once, a recorded follow-up question
// or a new line in the passenger's own voice right behind it, and marks for the tip.
import { MOMENTS } from './moments.js';
import { ADVICE, ASK, NODS, OPENERS, OPENERS_EN, PARDON, PEOPLE, REACT, worth } from './tales.js';

const RATE = 24000; // of the live voice, as in lib/talk/voices.ts
const LONGEST = 45; // seconds of holding the key
const TERMS = ['υποκλοπές', 'Predator', 'ΕΥΠ', 'ΔΕΗ', 'ταρίφας', 'μουστακαλής', 'πράκτορες', 'Κολωνάκι', 'Σύνταγμα', 'Ομόνοια', 'Συγγρού', 'Πεντέλη', 'Νταβέλης', 'Μασόνοι', 'ψεκάζουν', 'εξωγήινοι', 'Ακρόπολη', 'περίπτερο', 'κεραίες', 'Λιακόπουλος'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const all = (o) => Object.values(o).flat();
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
let ready = Promise.resolve(); // the shift has been written down, see record.js
const post = (path, data, signal) => ready.then(() => fetch('talk/' + path, { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }));
const json = async (path, data) => {
  const r = await post(path, data), v = await r.json();
  if (!r.ok) throw Object.assign(new Error(v.error || r.status), { who: v.who });
  return v;
};
async function* rows(res) {
  const rd = res.body.pipeThrough(new TextDecoderStream()).getReader();
  for (let s = ''; ; ) {
    const { value, done } = await rd.read();
    if (value) s += value;
    for (let i; (i = s.indexOf('\n')) >= 0; s = s.slice(i + 1)) if (i) yield JSON.parse(s.slice(0, i));
    if (done) return;
  }
}

// ---------------------------------------------------------------- hearing
const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.k = sampleRate / 16000; this.at = this.sum = this.n = this.i = this.top = 0; this.buf = new Int16Array(1600); this.port.onmessage = () => this.send(true); }
  send(last) { this.port.postMessage({ pcm: this.buf.slice(0, this.i), level: this.top, last }); this.i = this.top = 0; }
  process([input]) {
    for (const s of input[0] || []) {
      this.sum += s; this.n++; this.at++;
      if (this.at < this.k) continue;
      const v = Math.max(-1, Math.min(1, this.sum / this.n));
      this.at -= this.k; this.sum = this.n = 0;
      this.top = Math.max(this.top, Math.abs(v));
      this.buf[this.i++] = v * 32767;
      if (this.i === 1600) this.send(false);
    }
    return true;
  }
});`;

/** The microphone, as 16 kHz pieces of a tenth of a second. It is only open while the key is down. */
class Mic {
  /** However often it is asked for, only one is opened. */
  allow(ctx) {
    return (this.asked ??= this.start(ctx).finally(() => (this.asked = null)));
  }
  async start(ctx) {
    if (this.node) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    this.tracks = stream.getAudioTracks();
    for (const t of this.tracks) t.onended = () => (this.node?.disconnect(), (this.node = this.tracks = null)); // unplugged: the next press opens another
    this.listen(ctx, ctx.createMediaStreamSource(stream));
  }
  listen(ctx, source) {
    this.node = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 });
    this.node.port.onmessage = ({ data }) => this.on?.(data);
    source.connect(this.node);
    this.open(false);
  }
  open(on) {
    for (const t of this.tracks || []) t.enabled = on;
  }
  flush() {
    this.node.port.postMessage(0);
  }
}

/** One press of the key, written down by ElevenLabs while it is being said. Sound waits here until the line is up. */
class Ear {
  constructor(pass, { english, before, onText }) {
    this.queue = [];
    this.text = this.part = '';
    this.said = new Promise((ok) => (this.finish = ok));
    pass.then((token) => {
      const u = new URL('wss://api.elevenlabs.io/v1/speech-to-text/realtime');
      const set = { model_id: 'scribe_v3_live', token, audio_format: 'pcm_16000', commit_strategy: 'manual' };
      for (const k in set) u.searchParams.set(k, set[k]);
      // a tourist may be answered in either language
      if (!english) u.searchParams.set('language_code', 'el'), TERMS.forEach((t) => u.searchParams.append('keyterms', t));
      const ws = (this.ws = new WebSocket(u));
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.message_type === 'session_started') (this.up = true), this.drain();
        else if (m.message_type === 'partial_transcript') onText((this.part = m.text));
        else if (m.message_type === 'committed_transcript') this.finish(m.text);
        else if (/error|exceeded|limited|unaccepted|insufficient/i.test(m.message_type)) (this.error = m.error || m.message_type), this.finish(this.part);
      };
      ws.onclose = ws.onerror = () => this.finish(this.part);
      this.before = before;
    }).catch((e) => ((this.error = e.message), this.finish('')));
  }
  hear(pcm, last) {
    this.queue.push([pcm, last]);
    this.drain();
    if (last) setTimeout(() => this.finish(this.part), 2500);
  }
  drain() {
    if (this.up && this.ws.readyState === 1) for (const [pcm, last] of this.queue.splice(0)) {
      const b = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
      this.ws.send(JSON.stringify({ message_type: 'input_audio_chunk', audio_base_64: btoa(String.fromCharCode(...b)), commit: last, sample_rate: 16000, ...(this.before && { previous_text: this.before.slice(-300) }) }));
      this.before = null;
    }
  }
  close() {
    this.finish('');
    this.ws?.close();
  }
}

// ---------------------------------------------------------------- the conversation
export class Talk {
  constructor(fares) {
    this.f = fares;
    this.g = fares.g;
    this.can = {};
    this.mic = new Mic();
    this.state = 'idle';
    this.opened = [];
    this.tales = JSON.parse(localStorage.getItem('tarifas-tales') || '[]');
    this.log = []; // how long each step took, for tuning
    this.openers = { greek: OPENERS, tourist: OPENERS_EN };
    ready = fares.g.record.ready;
    fetch('prompts').then((r) => r.json()).then((v) => { for (const k in this.openers) if (v[k].length) this.openers[k] = v[k]; }).catch(() => {}); // else the ones the game came with
    this.ready = fetch('talk/status').then((r) => (r.ok && /json/.test(r.headers.get('content-type')) ? r.json() : {})).catch(() => ({})).then((v) => (this.can = v));
    ready.then((on) => on || (this.can = {})); // nobody to write it down: no conversations
  }
  get on() {
    return !!this.can.think;
  }
  /** No microphone, or not allowed to use it: stories are typed. */
  get deaf() {
    return !this.can.hear || !!this.refused;
  }
  /** Somebody is telling something, or an answer is on its way. */
  get busy() {
    return this.state !== 'idle';
  }
  /** Seconds since anybody said anything. */
  get still() {
    return this.busy ? 0 : this.f.ride?.still || 0;
  }
  /** Asks for the microphone, once, at the start of the shift. */
  async allow() {
    if (!this.on || !this.can.hear) return;
    try {
      await this.mic.allow(this.g.sound.ctx);
      this.pass();
    } catch {
      this.refused = true;
      this.g.hud.toast(this.g.touch ? 'Χωρίς μικρόφωνο: πατήστε το κουμπί και γράψτε την ιστορία σας' : 'Χωρίς μικρόφωνο: πατήστε Enter και γράψτε την ιστορία σας');
    }
  }
  /** A one-time pass for the next press, fetched ahead of time. They last fifteen minutes. */
  pass() {
    this.passAt = performance.now();
    this.next = json('ear', {}).then((v) => v.token);
    this.next.catch((e) => this.enough(e));
  }

  /** Everybody has a share of the conversations each day. When it is used up the game goes on without. */
  enough(e) {
    if (e.message !== 'enough' || !this.on) return;
    this.leave();
    this.can = {};
    this.g.hud.toast(e.who === 'you' ? 'Για σήμερα τα είπατε όλα. Από αύριο ακούμε ξανά.' : 'Η Αθήνα τα άκουσε όλα για σήμερα. Από αύριο πάλι.', 7);
  }

  // ---- a ride
  board(R) {
    this.leave();
    R.person = { ...pick(PEOPLE.filter((p) => p.is === R.p.voice)), woman: R.p.woman };
    Object.assign(R, { talk: [], asked: [], used: new Set(), worth: 0, turns: 0, openAt: 14 + Math.random() * 7, still: 0, run: 0, shy: 0 });
    const known = this.tales.filter((t) => t.worth >= 2 && t.title);
    if (known.length && Math.random() < 0.3) R.rumour = pick(known).title;
    if (this.on) this.g.sound.preload([...all(REACT), ...all(ASK), ...all(NODS)].map((l) => l[R.tourist ? 1 : 0]), R.p.voice);
  }
  leave() {
    this.stop();
    this.g.hud.thirst(null);
    this.g.hud.advice(null);
    this.g.hud.mic(null);
  }
  /** Breaks off whatever is going on. */
  stop() {
    this.abort?.abort();
    this.ear?.close();
    this.mic.on = this.ear = this.abort = null;
    this.mic.open(false);
    if (this.state === 'listening') this.g.sound.listen(false);
    this.state = 'idle';
  }
  /** Keeps what was said in the cab, so that the passenger knows it too. */
  note(who, text, prompt) {
    const R = this.f.ride;
    if (!R?.talk || !text) return;
    R.talk.push({ who, text, ...(prompt && { prompt }) });
    if (prompt) R.topic = prompt; // what the next answers are about
  }

  update(dt, d) {
    const R = this.f.ride, { hud } = this.g;
    if (!this.on || !R?.person) return;
    hud.mic(this.state, !this.can.hear || !this.mic.node ? 'Enter' : this.g.touch ? 'Tap' : 'Space', this.loud);
    if (this.state === 'listening') return this.listening(dt);
    if (this.busy || this.f.hush > -0.7 || this.f.queue.length || this.f.asking) return (R.still = 0);
    if (this.saw(R, d)) return;
    R.still += dt;
    if (d < 170 || R.told || this.f.turning) return; // not now: a turn is coming up, or the end of the ride
    if (R.waiting) {
      // no answer is an answer. The passenger rounds the thought off alone and looks out of the window.
      if (R.still < 14) return;
      R.waiting = null;
      R.run = 0;
      R.openAt = R.t + 50 + ++R.shy * 40;
      this.g.hud.advice(null);
      if (this.can.speak && !R.tourist) this.muse(R);
    } else if (R.t > R.openAt && R.still > 6 && R.shy < 3) this.open(R);
  }
  /** Something odd has just shown itself in the street, and the passenger saw it too. */
  saw(R, d) {
    const s = this.g.street?.sights.at(-1), age = s && (performance.now() - s.time) / 1000;
    if (!s || s.said || age > 8 || age > R.t || d < 90 || this.f.turning) return false;
    s.said = true;
    R.still = 0;
    R.waiting = null; // whatever was asked before can wait
    R.openAt = Math.max(R.openAt, R.t + 20);
    const line = [s.el, s.en];
    if (!this.speak([line])) this.f.tell([line]);
    return true;
  }
  /** One more sentence about what was asked, to nobody in particular. */
  async muse(R) {
    R.still = 0;
    await this.answer(R, 'alone', { heard: 0, words: 0 });
  }
  /** The passenger brings something up. */
  open(R) {
    const c = this.f.scene(), pool = this.openers[R.tourist ? 'tourist' : 'greek'], suits = (o) => MOMENTS[o.when]?.ok;
    const fits = pool.filter((o) => !this.opened.includes(o.id) && (!o.old || c.old) && (!suits(o) || suits(o)(c)));
    const now = fits.filter(suits), o = pick(now.length && Math.random() < 0.6 ? now : fits.length ? fits : pool);
    this.opened = [...this.opened, o.id].slice(-Math.max(1, Math.min(26, pool.length - 2)));
    R.waiting = o;
    R.still = R.run = 0;
    // a new question has no recording: a live voice reads it
    const line = [o.el, o.en, o.id];
    if (this.g.sound.recorded(line[R.tourist ? 1 : 0], R.p.voice) || !this.speak([line])) this.f.tell([[o.el, o.en, undefined, undefined, o.id]]);
    if (this.tales.length < 4 && o.go) setTimeout(() => R === this.f.ride && R.waiting === o && this.g.hud.advice(this.tales.length ? null : ADVICE.start, o.go), 2200);
  }

  // ---- hold to talk
  /** finger: a tap is enough, a second tap or a pause ends the story, because the thumbs are needed for driving. */
  press(finger) {
    const { hud, sound } = this.g, R = this.f.ride;
    if (this.state === 'listening') return this.latched && this.release();
    if (!this.on) return hud.toast('Η κουβέντα είναι κλειστή προς το παρόν');
    if (!R?.person) return hud.toast('Δεν έχετε κανέναν να τα πείτε. Βρείτε πρώτα πελάτη.');
    if (this.deaf) return this.write();
    if (!this.mic.node) return this.allow();
    this.stop();
    this.f.hold();
    sound.listen(true);
    this.state = 'listening';
    this.latched = false;
    this.finger = finger;
    this.t = this.quietFor = this.nodAt = this.words = this.loud = 0;
    if (!this.next || performance.now() - this.passAt > 13 * 60e3) this.pass();
    const before = R.talk.filter((l) => l.who === 'p').at(-1)?.text;
    const ear = (this.ear = new Ear(this.next, { english: R.tourist, before, onText: (t) => this.ear === ear && (hud.subtitle(t, 'me', 60), (this.quietFor = 0)) }));
    this.next = null;
    this.mic.on = ({ pcm, level, last }) => ((this.loud = level), ear.hear(pcm, !!last));
    this.mic.open(true);
    hud.advice(null);
  }
  async release(finger) {
    if (this.state !== 'listening' || this.letGo) return;
    if (finger && !this.latched && this.t < 0.45) return void (this.latched = true);
    const { ear } = this, R = this.f.ride, held = this.t;
    this.letGo = true;
    await wait(180); // the last syllable often comes after the finger
    this.letGo = false;
    if (this.ear !== ear) return;
    const t0 = performance.now();
    this.mic.node ? this.mic.flush() : ear.finish(ear.part);
    await wait(30);
    this.mic.open(false);
    this.mic.on = null;
    this.g.sound.listen(false);
    this.state = 'thinking';
    const text = held < 0.35 ? '' : (await Promise.race([ear.said, wait(4000).then(() => ear.part)])).trim();
    if (this.ear !== ear || R !== this.f.ride) return;
    ear.close();
    this.ear = null;
    this.pass();
    const heard = Math.round(performance.now() - t0);
    if (ear.error) console.warn('[talk] ear:', ear.error);
    if (text.length < 2) {
      this.state = 'idle';
      if (held < 0.35) return this.g.hud.toast(this.finger ? 'Πείτε και κάτι' : 'Κρατήστε το Space όσο μιλάτε');
      return this.f.say(...pick(PARDON));
    }
    this.turn(text, heard);
  }
  listening(dt) {
    const R = this.f.ride;
    this.t += dt;
    this.quietFor += dt;
    if (this.t > LONGEST || (this.latched && this.quietFor > (this.ear?.part ? 1.9 : 6))) return this.release();
    // a breath in the middle of a story: maybe a small «ναι;» from the back seat
    const said = this.ear?.part || '', n = said.split(/\s+/).length;
    if (!this.can.quick || this.latched || this.quietFor < 0.6 || this.loud > 0.05 || n < this.words + 5 || this.t < this.nodAt + 3.5) return;
    this.words = n;
    this.nodAt = this.t;
    const ear = this.ear;
    json('nod', { said }).then(({ nod }) => {
      if (!nod || !NODS[nod] || this.ear !== ear || this.letGo) return;
      const l = pick(NODS[nod]);
      this.g.sound.say(l[R.tourist ? 1 : 0], R.p.voice, 'soft');
    }).catch(() => {});
  }
  /** No microphone, or a quiet room: type it. */
  write() {
    const R = this.f.ride;
    if (!this.on || !R?.person || this.state === 'listening') return;
    this.g.hud.write((text) => text && R === this.f.ride && (this.stop(), this.g.sound.hushNow(), this.f.hold(), this.turn(text, 0, true)));
  }

  // ---- an answer
  line(set) {
    // one that this passenger has not said yet
    const R = this.f.ride, fresh = set.filter((l) => !R.used.has(l[0])), l = pick(fresh.length ? fresh : set);
    R.used.add(l[0]);
    return l;
  }
  async turn(text, heard, typed) {
    const R = this.f.ride, { hud } = this.g, my = (this.abort = new AbortController());
    this.state = 'thinking';
    this.note('d', text);
    R.turns++;
    R.run++;
    R.shy = 0;
    R.waiting = null;
    hud.subtitle(text, 'me');
    // ask, tell something, ask... and after a few rounds let the subject go
    const asks = /[;?]\s*$/.test(text), rhythm = R.run > 4 && !asks ? 'rest' : R.questioned ? 'give' : 'ask';
    R.questioned = rhythm !== 'give';
    await this.answer(R, rhythm, { heard, words: text.length, asks, typed }, my);
    if (rhythm === 'rest') R.run = 0;
    R.openAt = R.t + (rhythm === 'rest' ? 45 : 32) + Math.random() * 20; // the next subject, if this one is over
  }
  async answer(R, rhythm, log, my = (this.abort = new AbortController())) {
    const { hud, sound } = this.g;
    this.state = 'thinking';
    const t0 = performance.now(), at = () => Math.round(performance.now() - t0);
    this.log.push(log);
    let voice = null, line = '', other = '', showAt = 0, spoke = false; // other: what a tourist said, in Greek
    const show = () => {
      if (my.signal.aborted || !line) return;
      const l = line.replace(/\[[a-z ]+\]\s*/gi, '').trim();
      if (!R.tourist || other) this.f.show(R.tourist ? other : l);
    };
    const react = (set, ask) => {
      const l = this.line(set);
      if (ask) R.asked.push(l[1]);
      this.f.say(...l);
      log.react ??= at();
      spoke = true;
    };
    // nothing for so long means the connection is gone, on a phone in a tunnel for instance
    const net = new AbortController();
    let quiet;
    const alive = () => (clearTimeout(quiet), (quiet = setTimeout(() => net.abort(), 12e3)));
    alive();
    try {
      const q = { session: this.g.record.session, ride: R.key, prompt: R.topic, typed: !!log.typed, who: R.p.voice, english: !!R.tourist, person: R.person, scene: this.ride(R), talk: R.talk.slice(-16), asked: R.asked, rumour: R.rumour, map: rhythm === 'alone' ? '' : this.f.facts(R), rhythm };
      const res = await post('turn', q, AbortSignal.any([my.signal, net.signal]));
      if (res.status === 429) return this.enough({ message: 'enough', ...(await res.json()) });
      if (!res.ok) throw new Error('talk ' + res.status);
      for await (const m of rows(res)) {
        if (my.signal.aborted) return;
        alive();
        if (m.t === 'quick') {
          if (m.error) console.warn('[talk] quick:', m.error);
          if (m.way) {
            // «από πού πάμε;» is a question for the passenger, not a story, unless there was one in it as well
            if (m.marks?.absurd > 3.5) this.mark(m.marks);
            else R.turns--;
            if (m.way === 'other') {
              this.f.charge(R); // something the map cannot put into words by itself: the passenger does
              continue;
            }
            this.stop();
            return this.f.ask(m.way);
          }
          if (m.theme && m.marks?.absurd > 3.5) this.g.street?.omen(m.theme); // the city has heard it too
          if (rhythm === 'alone') continue;
          if (m.marks) this.mark(m.marks);
          else this.weigh();
          // a recorded word at once, but only one that fits. When in doubt a small «μμμ», and the answer itself does the rest.
          if (!m.reply) react(ASK[m.follow], true);
          else if (REACT[m.mood] && !log.asks && (m.mood !== 'curious' || rhythm === 'ask')) react(REACT[m.mood]);
          else sound.say(pick(NODS.agree)[R.tourist ? 1 : 0], R.p.voice, 'soft');
        } else if (m.t === 'say') {
          line += m.text;
          if (showAt) show();
        } else if (m.t === 'words') {
          line = m.line;
          other = m.other;
          log.first = m.first;
          if (showAt) show();
        } else if (m.t === 'pcm') {
          voice ??= sound.ctx && !sound.mute ? sound.stream(RATE, (s) => ((log.voice = at() + Math.round(s * 1000)), setTimeout(() => ((showAt = 1), show()), s * 1000))) : { push() {}, end() {} };
          this.state = 'answering';
          voice.push(m.a);
        } else if (m.t === 'end') {
          if (m.error) console.warn('[talk]', m.error);
          break; // the server still has things to write down
        }
      }
    } catch (e) {
      if (my.signal.aborted) return;
      console.warn('[talk]', e.message);
    } finally {
      clearTimeout(quiet);
    }
    if (my.signal.aborted) return;
    if (line) {
      this.note('p', line.replace(/\[[a-z ]+\]\s*/gi, ''));
      if (voice?.done) voice.end(), await voice.done;
      else {
        // no live voice: let the reaction finish, then show the words
        while (this.f.hush > 0 && !my.signal.aborted) await wait(100);
        show();
        await wait(1200 + line.length * 55);
      }
    } else if (!spoke && rhythm !== 'alone') react(REACT.curious); // never leave the driver hanging
    if (my.signal.aborted) return;
    this.abort = null;
    this.state = 'idle';
    this.f.hush = Math.max(this.f.hush, 0.4);
  }
  ride(R) {
    const { clock, weather, car } = this.g, h = Math.floor(clock.hour), m = Math.floor((clock.hour % 1) * 60), [k] = this.f.closest(car.x, car.z);
    return `${h}:${String(m).padStart(2, '0')}, ${weather.rain > 0.1 ? 'raining' : 'dry'}, minute ${Math.ceil(R.t / 60)} of the ride to ${R.dest.en}, ${Math.abs(car.v) < 1 ? 'standing still' : 'driving'} near ${k[1]}.${R.hits ? ' The driver has already hit something.' : ''}${R.lost ? ' The driver seems lost.' : ''}`;
  }

  /** Lines with street names in them, which nobody could record beforehand, in the passenger's voice. False if there is no such voice. */
  speak(lines) {
    const { sound } = this.g;
    if (!this.can.speak || !sound.ctx || sound.mute) return false;
    this.read(lines);
    return true;
  }
  async read(lines) {
    this.stop();
    const R = this.f.ride, { sound } = this.g, my = (this.abort = new AbortController()), i = R.tourist ? 1 : 0;
    this.state = 'answering';
    let voice = null;
    const captions = (at) => {
      for (const l of lines) {
        setTimeout(() => my.signal.aborted || this.f.show(l[0]), at * 1000);
        at += l[i].length / 14;
      }
    };
    const slow = setTimeout(() => voice || my.abort(), 2500);
    try {
      const res = await post('speak', { who: R.p.voice, english: !!R.tourist, text: lines.map((l) => l[i]).join(' ') }, my.signal);
      if (!res.ok) throw new Error('speak ' + res.status);
      for await (const m of rows(res)) if (m.t === 'pcm') (voice ??= sound.stream(RATE, captions)).push(m.a);
      if (voice) voice.end(), await voice.done;
    } catch (e) {
      if (!my.signal.aborted) console.warn('[talk]', e.message);
    }
    clearTimeout(slow);
    if (this.abort !== my) return; // the driver has started to talk
    this.abort = null;
    this.state = 'idle';
    this.f.hush = 0.4;
    if (voice) this.note('p', lines.map((l) => l[i]).join(' '), lines[0][2]);
    else this.f.queue.unshift(...lines.map(([el, en, id]) => [el, en, undefined, !id, id]));
  }

  // ---- what it is worth
  mark(m) {
    const R = this.f.ride, w = worth(m), { hud } = this.g;
    R.worth = m.mean ? 0 : Math.min(3, Math.max(R.worth, w) + (R.turns > 1 && w > 1 ? 0.2 : 0));
    hud.thirst(Math.round(this.f.thrill(R.worth) * 10) / 10);
    if (w > 1.3 || R.advised || this.tales.length > 5) return;
    R.advised = true; // one word of advice on a ride is plenty
    hud.advice(pick(ADVICE[['absurd', 'real', 'taxi'].sort((a, b) => m[a] - m[b])[0]]));
  }
  /** The proper marks, from the whole conversation. Asked for on arrival, or after every turn if there are no quick ones. */
  weigh() {
    const R = this.f.ride;
    if (!R?.turns) return null;
    if (R.weighed === R.turns) return R.verdict;
    R.weighed = R.turns;
    const talk = R.talk.slice(-40);
    return (R.verdict = json('judge', { ride: R.key, talk }).then((v) => (this.f.ride === R && !this.can.quick && this.mark(v), v)).catch((e) => (console.warn('[talk] judge:', e.message), null)));
  }
  /** Remembers a good one: word gets around. */
  keep(v, w) {
    this.tales = [...this.tales, { title: v?.title || '', worth: w }].slice(-20);
    localStorage.setItem('tarifas-tales', JSON.stringify(this.tales));
  }
}
