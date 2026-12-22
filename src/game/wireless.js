// The radio between the drivers. Only downloaded while an admin has it switched on (licence.js), with its texts and its looks: until then
// nothing on the page knows about it.
import { Coder, Stretch, decode } from './adpcm.js';

const STORE = 'tarifas-air'; // { since, on }: what they chose, and which time that it was switched on this was about
const AHEAD = 0.22; // seconds between a sound's arrival and its turn, for connections that are not even
const LONGEST = 15; // seconds at a time, as in server/city.ts
const LOOKS = `
.air { position: absolute; right: 22px; bottom: 84px; display: flex; align-items: stretch; gap: 6px; font-size: 15px; font-weight: 700; }
.air[hidden], .air [hidden] { display: none; }
:not(.playing) > .air { visibility: hidden; }
.air button { font: inherit; color: #fff; background: rgba(10,14,22,.82); border: 0; border-radius: 4px; padding: 9px 13px; cursor: pointer; pointer-events: auto; touch-action: none; user-select: none; -webkit-user-select: none; }
.air button:hover { background: #0a0e16; }
.air .key { position: relative; overflow: hidden; display: flex; align-items: center; gap: 9px; }
.air .key::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: #6d7480; }
.air[data-now=theirs] .key { background: #ffc400; color: #16150f; }
.air[data-now=theirs] .key::before { background: #16150f; }
.air[data-now=mine] .key { background: #c8261b; }
.air[data-now=mine] .key::before { background: #fff; }
.air .key i { position: absolute; left: 0; bottom: 0; height: 3px; width: calc(var(--left, 0) * 100%); background: #fff; }
.air kbd { font: inherit; padding: 0 7px; border-radius: 3px; background: rgba(255,255,255,.2); }
.touch .air { right: auto; left: 24px; bottom: 100px; }
.touch .air kbd { display: none; }
.touch .air button { min-height: 44px; }
.allkeys.on ~ .air { visibility: hidden; }
.door[data-look=choice] .sign { padding: .2em .5em .24em; border-radius: 5px; background: #d3281c; color: #fff; font-size: 34px; letter-spacing: .02em; box-shadow: 0 0 60px rgba(211,40,28,.65); }
.door[data-look=choice] .says b { color: #ff8a7d; }
@media (max-height: 520px) { .door[data-look=choice] .sign { font-size: 21px; } }
`;
const saved = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
};

export default class Wireless {
  /** seat: the Licence. since: when an admin switched it on. */
  constructor(seat, since) {
    Object.assign(this, { seat, g: seat.g, since, on: false, asked: true });
    const was = saved();
    if (was.since === since) (this.asked = false), (this.want = was.on);
    this.css = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: LOOKS }));
    const e = (this.e = document.createElement('div'));
    e.className = 'air';
    e.innerHTML = '<button class="mute" hidden></button><button class="key"><kbd>C</kbd><span></span><i></i></button><button class="off" aria-label="Κλείστε τον ασύρματο">✕</button>';
    this.g.hud.root.append(e);
    this.key = e.querySelector('.key');
    this.help = document.createElement('div');
    this.help.style.display = 'contents';
    this.help.innerHTML = '<span><kbd>C</kbd>Ασύρματος, σας ακούν όλοι</span><span><kbd>X</kbd>Ασύρματος, ανοιχτός ή κλειστός</span>';
    this.g.hud.hp.append(this.help);
    this.life = new AbortController();
    const listen = (what, f, on = window) => on.addEventListener(what, f, { signal: this.life.signal });
    listen('keydown', (ev) => {
      if (ev.repeat || ev.target.closest?.('input, textarea') || !seat.started) return;
      if (ev.code === 'KeyC') this.press();
      if (ev.code === 'KeyX') this.turn(!this.on);
    });
    listen('keyup', (ev) => ev.code === 'KeyC' && this.release());
    listen('blur', () => this.release());
    listen('pointerdown', (ev) => (ev.preventDefault(), (this.finger = ev.pointerId), this.press()), this.key);
    for (const up of ['pointerup', 'pointercancel']) listen(up, (ev) => ev.pointerId === this.finger && ((this.finger = null), this.release()));
    listen('contextmenu', (ev) => ev.preventDefault(), this.key);
    e.querySelector('.off').onclick = () => this.turn(false);
    e.querySelector('.mute').onclick = () => this.mute();
    this.show();
  }
  /** An admin has switched it off. */
  close() {
    this.stop();
    this.life.abort();
    for (const e of [this.e, this.css, this.help]) e.remove();
    this.into?.disconnect();
  }

  // ---- before one starts: nobody is on the air without having read this
  get page() {
    const how = this.g.touch ? 'κρατάτε το κουμπί του ασυρμάτου' : 'κρατάτε το C';
    return {
      sign: 'ΣΤΟΝ ΑΕΡΑ', head: 'Στον ασύρματο σας ακούνε αληθινοί άνθρωποι.',
      says: [`Όσο ${how}, <b>η φωνή σας μεταδίδεται ζωντανά</b> σε όλους τους οδηγούς της πόλης και σε όσους περιμένουν στην ουρά.`, 'Μην πείτε ονόματα, τηλέφωνα ή διευθύνσεις. Δεν ηχογραφούμε, αλλά δεν ξέρουμε ποιος ακούει.', `Όποιον δεν θέλετε να ακούτε τον βάζετε σε σίγαση. Τον ασύρματο τον κλείνετε εντελώς όποτε θέλετε${this.g.touch ? '' : ', με το X'}.`],
      go: 'Με ασύρματο', also: 'Χωρίς ασύρματο',
    };
  }
  choose(on) {
    this.want = on;
    this.asked = false;
    try {
      localStorage.setItem(STORE, JSON.stringify({ since: this.since, on }));
    } catch {}
  }
  /** The shift begins, or goes on after the line was cut. */
  begin() {
    if (this.asked) return this.show(); // switched on in the middle of a shift: they have to read it first
    this.tune(this.want);
  }
  /** The line was cut: the city has forgotten nothing, but it may be another one. */
  again() {
    this.stop();
    if (this.on) this.seat.line.say({ t: 'radio', on: true });
  }
  tune(on) {
    if (!on) this.stop();
    this.on = on;
    this.seat.line.say({ t: 'radio', on });
    this.show();
  }
  turn(on) {
    if (on && this.asked) return this.seat.explain();
    if (on === this.on) return;
    this.choose(on);
    this.tune(on);
    this.g.record.use(on ? 'air on' : 'air off');
    this.g.hud.toast(on ? 'Ο ασύρματος είναι ανοιχτός' : this.g.touch ? 'Ο ασύρματος έκλεισε' : 'Ο ασύρματος έκλεισε. Με X ανοίγει ξανά');
  }
  /** In the queue: only to hear, and only if they ask for it. */
  get waiting() {
    return { says: this.on ? (this.theirs ? `Στον ασύρματο μιλάει το ταξί ${this.theirs}.` : 'Ακούτε τον ασύρματο. Τώρα δεν μιλάει κανείς.') : 'Οι οδηγοί μιλούν μεταξύ τους στον ασύρματο.', button: this.on ? 'Κλείστε τον ασύρματο' : 'Ακούστε τον' };
  }

  // ---- what the city says
  hear(m) {
    const { hud } = this.g;
    if (m.t === 'busy') return this.drop(), this.click(0.12), hud.toast('Μιλάει άλλος. Περιμένετε να τελειώσει.', 2.2);
    if (m.t === 'quiet') return this.drop(), hud.toast(`Σας έκλεισαν τον ασύρματο για ${m.secs > 5400 ? `${Math.round(m.secs / 3600)} ώρες` : m.secs > 90 ? `${Math.ceil(m.secs / 60)} λεπτά` : 'ένα λεπτό'}. Ακούτε, αλλά δεν μιλάτε.`, 7);
    if (m.licence === null) {
      if (this.mine) this.drop(true);
      else if (this.theirs) this.click(0.18, Math.max(0, this.next - this.g.sound.ctx.currentTime));
      this.theirs = null;
    } else if (this.asking) {
      if (m.licence !== this.seat.number) return this.drop(), (this.theirs = m.licence), this.show();
      this.asking = false;
      this.mine = performance.now();
      for (const piece of this.kept) this.seat.line.send(piece);
      this.kept = [];
      if (this.gone) return void this.release(); // they had let go already
    } else if (m.licence !== this.seat.number || !this.seat.started) {
      this.theirs = m.licence;
      this.next = 0;
      this.click(0.1);
    }
    this.show();
  }
  /** A tenth of a second of somebody. */
  sound(piece) {
    if (!this.on || !this.theirs) return;
    const { sound } = this.g, A = sound.ctx;
    this.wire();
    const x = this.stretch.more(decode(piece));
    if (!x.length) return;
    if (this.next < A.currentTime + 0.02) this.next = A.currentTime + AHEAD;
    this.into.gain.setTargetAtTime(sound.listening ? 0 : sound.speaking ? 0.5 : 1, A.currentTime, 0.04); // not into the driver's own microphone
    const buffer = A.createBuffer(1, x.length, A.sampleRate), s = A.createBufferSource();
    buffer.copyToChannel(x, 0);
    s.buffer = buffer;
    s.connect(this.into);
    s.start(this.next);
    this.next += x.length / A.sampleRate;
  }
  /** A small loudspeaker in a dashboard. */
  wire() {
    if (this.into) return;
    const { sound } = this.g, A = sound.ctx, node = (type, frequency, Q = 0.7) => new BiquadFilterNode(A, { type, frequency, Q });
    this.stretch = new Stretch(A.sampleRate);
    this.into = A.createGain();
    const bend = new WaveShaperNode(A, { curve: Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.2)) });
    this.into.connect(node('highpass', 380)).connect(bend).connect(node('peaking', 1700, 1)).connect(node('lowpass', 2900)).connect(new GainNode(A, { gain: 0.5 })).connect(sound.master);
  }
  /** The noise a set makes when somebody comes on or goes. */
  click(secs, later = 0) {
    const { sound } = this.g;
    setTimeout(() => this.on && !sound.listening && sound.burst(2100, 1.1, secs, 0.12), later * 1000);
  }
  mute() {
    const licence = this.theirs;
    if (!licence) return;
    this.seat.line.say({ t: 'mute', licence, on: true });
    this.g.record.use('air mute');
    this.theirs = null;
    this.g.hud.toast(`Δεν θα ξανακούσετε το ταξί ${licence} όσο κρατάει η βάρδια του`);
    this.show();
  }

  // ---- hold to talk
  async press() {
    const { hud, fares, sound } = this.g, { talk } = fares;
    this.gone = false;
    if (this.asked) return this.seat.explain();
    if (!this.on) return this.turn(true);
    if (this.mine || this.asking || talk.state === 'listening') return;
    if (this.theirs) return this.hear({ t: 'busy' });
    if (!talk.mic.node) {
      try {
        await talk.mic.allow(sound.ctx);
      } catch (e) {
        return hud.toast(e.name === 'NotFoundError' ? 'Δεν βρέθηκε μικρόφωνο' : 'Ο ασύρματος χρειάζεται το μικρόφωνό σας. Δώστε άδεια από τις ρυθμίσεις του browser.', 7);
      }
      return hud.toast(this.g.touch ? 'Έτοιμο. Κρατήστε το κουμπί και μιλήστε' : 'Έτοιμο. Κρατήστε το C και μιλήστε');
    }
    this.asking = true;
    this.kept = [];
    const coder = new Coder();
    talk.air(({ pcm }) => {
      if (!pcm.length) return;
      const piece = coder.code(pcm);
      if (this.mine) this.seat.line.send(piece);
      else this.kept = [...this.kept, piece].slice(-8);
    });
    this.seat.line.say({ t: 'talk' });
    this.g.record.use('air');
  }
  async release() {
    this.gone = true;
    if (!this.mine || this.ending) return;
    this.ending = true;
    const { mic } = this.g.fares.talk;
    await new Promise((ok) => setTimeout(ok, 150)); // the last syllable often comes after the finger
    if (mic.node) await mic.flush();
    this.ending = false;
    if (!this.mine) return;
    this.seat.line.say({ t: 'over' });
    this.drop(true);
  }
  /** Off the air, whoever ended it. */
  drop(over) {
    if (!this.mine && !this.asking) return;
    this.mine = this.asking = false;
    this.kept = [];
    this.g.fares.talk.air(null);
    if (over) this.click(0.18);
    this.show();
  }
  stop() {
    this.drop();
    this.theirs = null;
    this.next = 0;
    this.show();
  }

  /** What the button says. In the queue the black screen says it. */
  show() {
    const now = this.mine ? 'mine' : this.theirs ? 'theirs' : 'free', { e } = this, mute = e.querySelector('.mute');
    e.hidden = !this.on && !this.asked;
    e.dataset.now = now;
    this.key.querySelector('span').textContent = this.asked ? 'Άνοιξε ασύρματος για τους οδηγούς' : { mine: 'Σας ακούν όλοι', theirs: `Ταξί ${this.theirs}`, free: 'Ασύρματος' }[now];
    e.querySelector('.off').hidden = this.asked || now === 'mine';
    mute.hidden = now !== 'theirs';
    mute.textContent = 'Σίγαση';
    this.seat.queued();
  }
  update() {
    if (this.mine) this.key.style.setProperty('--left', Math.max(0, 1 - (performance.now() - this.mine) / 1000 / LONGEST).toFixed(3));
    else if (this.key.style.length) this.key.removeAttribute('style');
  }
}
