// How somebody gets from the menu to the street: a licence from the city server, or a place in its queue until one is free. And how they lose it.
import { FLAG } from '../actors/others.js';
import { Line } from './line.js';

const EVERY = 95; // milliseconds: how often the city hears where the cab is
const ALIVE = 10_000; // and that somebody is at the wheel
const PATIENCE = 4000; // before we admit that nobody answers
const AWAY = 170_000; // without touching anything: a little sooner than the city's own three minutes
const STORE = 'tarifas-city'; // has read what the black screen says

const read = () => {
  try {
    return localStorage.getItem(STORE);
  } catch {}
};

export class Licence {
  /** move(spot): takes the cab somewhere else, which has to load. on(): the shift begins. off(): it stops for now. */
  constructor(game, door, { move, on, off }) {
    Object.assign(this, { g: game, door, move, on, off });
    this.state = 'out'; // calling, wait, offer, drive
    this.licences = 20;
    this.said = this.alive = 0;
    this.line = new Line((m) => this.hear(m));
    door.onGo = () => (this.state === 'out' ? this.open() : this.take());
    door.onBack = () => (this.line.leave(), location.reload());
  }
  /** From the menu. at: where an old shift stopped, or nothing: then the city says where to begin. */
  open(at = this.at) {
    this.at = at;
    this.state = 'calling';
    this.waited = false;
    this.door.calling();
    this.late();
    this.line.join();
  }
  late() {
    clearTimeout(this.lateT);
    this.lateT = setTimeout(() => this.state === 'calling' && this.door.calling(true), PATIENCE);
  }
  take() {
    if (this.state !== 'offer' || !this.loaded) return;
    this.line.say({ t: 'take' });
    try {
      localStorage.setItem(STORE, '1');
    } catch {}
  }
  /** Where they are going has loaded, or is about to. */
  ready() {
    this.loaded = true;
    if (this.state !== 'offer') return;
    this.door.ready();
    if (this.quick) this.take();
  }
  progress(p) {
    this.loaded = false;
    if (this.state === 'offer') this.door.progress(p);
  }

  hear(m) {
    const { door, g } = this;
    if (m.t === 'cabs') return g.clock.heard(m.now), g.others.hear(m), door.cabs(m.cabs);
    if (m.t === 'set') return void (this.licences = m.licences);
    if (m.t === 'up') return clearTimeout(this.cutT), clearTimeout(this.lateT), this.state === 'calling' && door.calling(), g.hud.cut(false);
    if (m.t === 'down') return this.down();
    if (m.t === 'warn') return g.hud.warn(m.secs);
    if (m.t === 'wait') {
      if (this.state === 'drive') this.stop();
      (this.state = 'wait'), (this.waited ||= !m.soon);
      return door.waiting(m, this.licences);
    }
    if (m.t === 'offer') return this.offer(m);
    if (m.t === 'seat' || m.t === 'back') {
      if (m.t === 'back' && this.state !== 'drive' && !this.moved) this.go(this.at || (m.at ? { x: m.at[0], z: m.at[1], h: m.at[2] } : null)); // the page was loaded again meanwhile
      return this.drive(m.licence);
    }
    if (m.t === 'out') {
      if (this.state === 'drive') this.stop();
      this.state = 'out';
      return door.out(m.why);
    }
  }
  offer({ licence, secs, spawn }) {
    const again = this.state === 'offer', { door, g } = this;
    this.state = 'offer';
    this.until = secs === null ? null : performance.now() + secs * 1000;
    if (!again) {
      this.quick = !this.waited && !!read(); // knows all this, and has just pressed the button
      door.offer(licence, this.licences, !!read());
      if (!this.moved) this.go(this.at || { road: spawn });
      if (this.waited) g.sound.toot(0), door.call(true);
      if (this.loaded) this.ready();
    }
    door.hurry(this.left);
  }
  get left() {
    return this.until === null ? null : Math.max(0, Math.round((this.until - performance.now()) / 1000));
  }
  /** Once only: whoever loses the licence and gets another one goes on from where the cab stands. */
  go(spot) {
    this.moved = true;
    if (spot) (this.loaded = false), this.move(spot);
  }
  drive(licence) {
    const { door, g } = this;
    g.others.start(licence);
    this.number = licence;
    if (this.state === 'drive') return; // only the line had been cut
    this.state = 'drive';
    g.hud.warn(null);
    this.started = false;
    if (this.loaded) this.begin();
    else door.show('calling', { head: 'Επιστρέφετε στο ταξί σας…' });
  }
  begin() {
    this.started = true;
    this.g.others.soft = Math.max(this.g.others.soft, 5);
    this.door.close();
    this.on();
  }
  stop() {
    this.started = false;
    this.g.hud.warn(null);
    this.off();
  }
  down() {
    const { door, g } = this;
    if (this.state === 'drive') return void (this.cutT = setTimeout(() => (g.others.clear(), g.hud.cut(true)), 1500)); // a moment without the others is not worth a word
    if (this.state === 'out') return;
    this.state = 'calling'; // the place in the queue is kept for a minute
    door.calling(true);
  }

  /** Every frame. */
  update() {
    const { car, clock, fares, others, record, sound } = this.g, now = performance.now();
    if (this.state === 'drive' && !this.started && this.loaded) this.begin();
    if (this.state === 'offer' && this.until !== null && this.left !== this.shown) this.door.hurry((this.shown = this.left));
    this.horn ||= !!sound.h;
    if (this.state !== 'drive' || !this.started || !this.line.up) return;
    if (record.input > this.alive && now - this.alive > ALIVE) (this.alive = now), this.line.say({ t: 'alive' });
    if (now - this.said < EVERY) return;
    this.said = now;
    const turn = Math.abs(car.steer) > 0.2 && Math.abs(car.v) < 9 ? Math.sign(car.steer) : 0;
    this.line.say([+car.x.toFixed(2), +car.z.toFixed(2), +car.h.toFixed(3), +car.v.toFixed(2), (fares.ride && FLAG.ride) | (car.braking && FLAG.brake) | (turn < 0 && FLAG.left) | (turn > 0 && FLAG.right) | (this.horn && FLAG.horn), Math.round(clock.frame)]);
    this.horn = false;
  }
  get away() {
    return performance.now() - this.g.record.input > AWAY;
  }
}
