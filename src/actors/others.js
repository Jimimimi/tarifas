// The other players' cabs. The city says ten times a second where they are; here they are drawn a moment late, on their way between two places we know.

export const FLAG = { ride: 1, brake: 2, left: 4, right: 8, horn: 16, idle: 128 }; // as in server/city.ts
const SPARE = 60; // milliseconds later than the latest place usually gets here
const LATEST = 600;
const BLIND = 500; // how long a cab rolls on without news
const FADE = 0.6; // seconds
const FAR = 30; // metres at once: put back on the road, not driven
const SOFT = 5, LOCKED = 3, APART = 6; // seconds after starting, seconds of pushing each other, metres until they are solid again
const NEAR = 650; // metres: beyond that nobody sees them

const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Others {
  /** looks: { len, paint } of the car they all drive. */
  constructor(clock, looks) {
    this.clock = clock;
    this.looks = looks;
    this.all = new Map(); // by licence
    this.near = []; // the ones to draw
    this.solid = []; // the ones to bump into
    this.soft = SOFT;
  }
  /** We have just set off, or come back: nobody is in anybody's way for a moment. */
  start(licence) {
    this.mine = licence;
    this.soft = SOFT;
    this.all.delete(licence);
  }
  /** Nobody is out there any more, as far as we know. */
  clear() {
    for (const c of this.all.values()) c.gone ||= 1e-6;
  }
  fresh(licence, lag) {
    return {
      licence, track: [], lag, late: lag, ex: 0, ez: 0, eh: 0, x: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0, hw: 0.9, kind: 0, taxi: true, ...this.looks,
      spin: 0, lights: 0, brake: 0, blink: 0, age: 0, locked: 0, through: false, ghost: false, idle: false, busy: false, gone: 0,
    };
  }
  /** What the city has just said about everybody. */
  hear({ now, cabs }) {
    const here = new Set();
    for (const [licence, x, z, h, v, flags, age] of cabs) {
      if (licence === this.mine) continue;
      here.add(licence);
      const t = now - age, late = Math.min(LATEST, this.clock.now - t + SPARE);
      let c = this.all.get(licence);
      if (!c || c.gone) this.all.set(licence, (c = this.fresh(licence, late)));
      c.idle = !!(flags & FLAG.idle);
      const last = c.track.at(-1);
      if (last && t <= last.t) continue; // we have heard this already
      c.late = Math.max(late, c.late - 1.5);
      if (flags & FLAG.horn && !c.horn) this.onHorn?.(c);
      c.horn = flags & FLAG.horn;
      c.busy = !!(flags & FLAG.ride);
      c.brake = flags & FLAG.brake ? 1 : 0;
      c.blink = flags & FLAG.left ? -1 : flags & FLAG.right ? 1 : 0;
      const place = { t, x, z, h, v };
      if (!last || Math.hypot(x - last.x, z - last.z) > FAR) {
        c.track = [place];
        c.ex = c.ez = c.eh = 0;
        continue;
      }
      // the guess of a moment ago was a little off: what is left of the difference goes away slowly
      const at = this.clock.frame - c.lag, was = this.where(c, at);
      c.track.push(place);
      while (c.track.length > 2 && c.track[1].t < at) c.track.shift();
      const is = this.where(c, at);
      c.ex += was.x - is.x;
      c.ez += was.z - is.z;
      c.eh = turn(c.eh + was.h - is.h);
    }
    for (const c of this.all.values()) if (!here.has(c.licence)) c.gone ||= 1e-6;
  }
  /** On the way between two places, or straight on from the last one. */
  where({ track }, t) {
    const last = track.at(-1);
    if (t >= last.t || track.length < 2) {
      const s = (Math.max(0, Math.min(BLIND, t - last.t)) / 1000) * last.v;
      return { x: last.x + Math.cos(last.h) * s, z: last.z + Math.sin(last.h) * s, h: last.h, v: t - last.t > BLIND ? 0 : last.v };
    }
    let i = track.length - 1;
    while (i > 1 && track[i - 1].t > t) i--;
    const a = track[i - 1], b = track[i], k = Math.max(0, (t - a.t) / (b.t - a.t));
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, h: a.h + turn(b.h - a.h) * k, v: a.v + (b.v - a.v) * k };
  }
  /** away: nobody is at our own wheel, so nobody should be stuck behind us. */
  update(dt, car, away = false) {
    this.soft -= dt;
    this.near.length = this.solid.length = 0;
    const rest = Math.exp(-dt / 0.12);
    for (const [licence, c] of this.all) {
      if (c.gone && (c.gone += dt) > FADE) {
        this.all.delete(licence);
        continue;
      }
      // the delay follows the connection, a little at a time: it is time itself that runs slower or faster meanwhile
      c.lag += Math.max(-dt * 80, Math.min(dt * 160, c.late - c.lag));
      const p = this.where(c, this.clock.frame - c.lag), v = p.v;
      (c.ex *= rest), (c.ez *= rest), (c.eh *= rest);
      Object.assign(c, { x: p.x + c.ex, z: p.z + c.ez, h: p.h + c.eh, v, vx: Math.cos(p.h) * v, vz: Math.sin(p.h) * v });
      c.spin -= (v * dt) / 0.32;
      c.age += dt;
      // two who cannot get past each other drive through each other in the end
      const d = Math.hypot(c.x - car.x, c.z - car.z);
      c.locked = c.struck ? c.locked + dt : Math.max(0, c.locked - dt * 0.5);
      c.struck = 0;
      if (c.locked > LOCKED) c.through = true;
      if (c.through && d > APART) (c.through = false), (c.locked = 0);
      c.ghost = c.idle || c.through || c.gone > 0 || (d < APART && (this.soft > 0 || c.age < SOFT)) || (away && d < APART);
      if (d < NEAR) this.near.push(c);
      if (!c.ghost && d < 30) this.solid.push(c);
    }
  }
}
