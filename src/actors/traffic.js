// The other cars: in the city they are the same for everybody and the city says where they are, in the menu and without a connection they are our own.
import * as THREE from 'three';
import { BLACK, Flow, LENS, MOTO, TAXI } from '../game/flow.js';
import { LIT } from '../game/wire.js';
import { delay, easing, heard, settle, turn, where } from './track.js';
import { paintOf, TAXI as YELLOW } from './vehicles.js';

const _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
const SALOON = new THREE.Color(0x060607), paint = (look) => (look === TAXI ? YELLOW : look === BLACK ? SALOON : paintOf(look));
const CUT = 2.5; // seconds without news, as far as this page has been awake: from then on they drive by themselves
const ZEBRA = 60; // metres: our walkers on a crossing, for whom the city's cars should stop
const STILL = 350; // milliseconds: whoever we have not heard of for so long has been standing there

export class Traffic extends Flow {
  /** count: how many of our own around us at an ordinary hour. most: to draw at once, besides the cabs of the other players. */
  constructor(scene, city, nav, vehicles, clock, count, most, others = 0) {
    super(nav, count);
    Object.assign(this, { city, clock, most });
    this.pools = vehicles.pool(scene, most + 2 + others);
    this.shade = vehicles.shade(scene, most + 2 + others);
    this.me = {};
    this.shared = false;
    this.byId = new Map(); // the city's, by its number
    this.lag = this.late = 0;
  }

  // ---------------------------------------------------------------- the city's cars
  /** What the city has just said: see game/wire.js. */
  hear({ now, all, gone, fresh, moved }) {
    const late = delay(this.clock, now);
    if (all) this.byId.clear();
    if (!this.shared) this.clear(), (this.shared = true), (this.lag = this.late = late);
    this.quiet = 0;
    this.late = Math.max(late, this.late - 1.5);
    for (const id of gone) this.byId.delete(id);
    for (const { id, kind, look } of fresh) this.byId.set(id, {
      id, kind, look, taxi: look === TAXI, len: LENS[kind], hw: kind === MOTO ? 0.35 : 0.9, track: [], ex: 0, ez: 0, eh: 0, x: 0, z: 0, h: 0, v: 0, spin: 0, roll: 0, brake: 0, blink: 0, struck: 0, said: 0,
    });
    for (const { id, x, z, h, v, lit } of moved) {
      const c = this.byId.get(id), last = c?.track.at(-1), place = { t: now, x, z, h, v };
      if (!c) continue;
      c.brake = lit & LIT.brake ? 1 : 0;
      c.blink = lit & LIT.left ? -1 : lit & LIT.right ? 1 : 0;
      if (lit & LIT.horn && !c.horn) this.onHonk?.(c);
      c.horn = lit & LIT.horn;
      if (!last) {
        c.track.push(place), Object.assign(c, { x, z, h, v });
        continue;
      }
      if (last.v < 0.3 && now - last.t > STILL) c.track.push({ ...last, t: now - 100 });
      heard(c, place, this.clock.frame - this.lag);
    }
    this.cars = [...this.byId.values()];
  }
  glide(dt) {
    this.lag = easing(this.lag, this.late, dt);
    const at = this.clock.frame - this.lag, now = performance.now();
    for (const c of this.cars) {
      const h = c.h;
      settle(c, where(c.track, at), dt);
      c.spin -= (c.v * dt) / 0.32;
      // motorcycles tip into the bend, as far as speed and curve ask for
      if (c.kind === MOTO && dt > 0) c.roll += (Math.max(-0.42, Math.min(0.42, Math.atan((c.v * turn(c.h - h)) / dt / 9.8))) - c.roll) * Math.min(1, dt * 4);
      if (c.struck && now - c.said > 400) (c.said = now), this.tell?.({ t: 'hit', car: c.id });
      c.struck = 0;
    }
    if (now - (this.walked || 0) < 250) return;
    this.walked = now;
    const { x, z } = this.playerAt, on = (this.people?.walkers || []).filter((w) => w.on && Math.hypot(w.x - x, w.z - z) < ZEBRA).slice(0, 8);
    if (on.length || this.walking) this.tell?.({ t: 'walk', at: on.map((w) => [+w.x.toFixed(1), +w.z.toFixed(1), +w.h.toFixed(2), +w.v.toFixed(1)]) });
    this.walking = on.length > 0;
  }
  /** On our own again. keep: the cars around us stay and drive on by themselves. */
  alone(keep) {
    if (!this.shared) return;
    const cars = this.cars;
    this.shared = false;
    this.cars = [];
    this.started = !!keep;
    this.sort();
    if (keep) for (const c of cars) this.adopt(c);
  }
  /** Finds the lane a car is in. */
  adopt({ kind, look, x, z, h, v }) {
    const { nav } = this, hit = nav.nearest(x, z, 12, (e) => e.main && e.cls < 6);
    if (!hit) return;
    const { e, s } = hit, [cx, cz, dx, dz] = nav.at(e, s, 1), dir = dx * Math.cos(h) + dz * Math.sin(h) > 0 ? 1 : -1, lanes = dir > 0 ? e.fwd : e.bwd, off = dir * ((z - cz) * dx - (x - cx) * dz);
    if (!lanes.length) return;
    const k = lanes.reduce((b, l, i) => (Math.abs(l - off) < Math.abs(lanes[b] - off) ? i : b), 0), L = this.lane(e, dir, k);
    const c = this.make(L, Math.max(0, Math.min(L.len, (dir > 0 ? s : e.len - s) - this.trim(e, dir > 0 ? e.a : e.b))), { kind, look, v, side: Math.max(-2, Math.min(2, off - lanes[k])) });
    if (this.around(c.x, c.z).some((o) => Math.hypot(o.x - c.x, o.z - c.z) < 4)) return;
    this.plan(c);
    this.add(c);
  }

  // ---------------------------------------------------------------- one picture
  /** Somewhere else altogether: everybody new, already on their way. */
  anew() {
    if (this.shared) return; // the city sees where we are
    this.clear();
    this.started = false;
  }
  /** time: the city's, in seconds. The lights go by it. others: the cabs of the other players. */
  update(dt, player, wet, night, hour, time, others = []) {
    this.time = time;
    this.others = others;
    this.playerAt = player;
    this.cabs = [player, ...others.filter((o) => !o.idle && Math.hypot(o.x - player.x, o.z - player.z) < 420)];
    if (this.shared && (this.quiet += dt) > CUT) this.alone(true); // the city's numbers stay known, in case it was only us
    if (this.shared) this.glide(dt);
    else {
      const me = Object.assign(this.me, { x: player.x, z: player.z, h: player.h, gaze: player.gaze, fresh: !this.started }), drivers = [me];
      this.fill(drivers, hour);
      if (!this.started) for (let k = 240; k; k--) (this.time = time - k / 20), this.step(1 / 20, drivers, wet);
      this.started = true;
      this.time = time;
      this.step(dt, drivers, wet);
    }
    const lit = night > 0.25 || wet > 0.4 ? 1 : 0;
    for (const list of [this.cars, others]) for (const c of list) (c.lights = lit), (c.paint ||= paint(c.look));
    this.draw();
  }

  draw() {
    for (const p of this.pools) (p.n = 0), p.low && (p.low.n = p.least.n = 0);
    let shades = 0;
    const eye = this.playerAt, on = (this.time * 1.5) % 1 < 0.5;
    // no more than this computer can draw: the nearest
    let cars = this.cars;
    if (cars.length > this.most && eye) {
      for (const c of cars) c.far = (c.x - eye.x) ** 2 + (c.z - eye.z) ** 2;
      cars = [...cars].sort((a, b) => a.far - b.far).slice(0, this.most);
    }
    for (const list of [cars, this.others]) for (const c of list) {
      const full = this.pools[c.kind], d = full.low && eye ? Math.hypot(c.x - eye.x, c.z - eye.z) : 0;
      let p = full;
      if (d > 80) p = full.least;
      else if (d > 38) p = full.low;
      const i = p.n++;
      const cs = Math.cos(c.h), sn = Math.sin(c.h);
      this.city.normal(c.x, c.z, _u);
      _f.set(cs, 0, sn);
      _f.y = -(cs * _u.x + sn * _u.z) / _u.y;
      _f.normalize();
      _r.crossVectors(_f, _u);
      _m.makeBasis(_f, _u, _r).setPosition(c.x, this.city.H(c.x, c.z), c.z);
      if (full.place) {
        full.place(c, _m); // drawn by somebody else
        continue;
      }
      if (c.kind === MOTO) {
        p.setMatrixAt(i, _m.multiply(_t.makeRotationX(c.roll || 0)));
        c.paint.toArray(p.instanceColor.array, i * 3);
        continue;
      }
      p.mesh.setMatrixAt(i, _m);
      if (full.low) this.shade.setMatrixAt(shades++, _m);
      c.paint.toArray(p.paint.array, i * 3);
      // last number: 1 for a taxi, plus 2 or 4 while the left or right indicator is lit. For another player: 8 while one can drive through it, 16 while it is taken, and 32 times its licence
      p.state.array.set([c.lights, c.brake, c.spin % 6.2832, (c.taxi ? 1 : 0) + (on ? (c.blink < 0 ? 2 : c.blink > 0 ? 4 : 0) : 0) + (c.licence ? (c.ghost ? 8 : 0) + (c.busy ? 16 : 0) + 32 * c.licence : 0)], i * 4);
    }
    for (const full of this.pools) {
      if (full.place) continue;
      if (full.instanceColor) {
        full.count = full.n;
        full.visible = full.n > 0;
        full.instanceMatrix.needsUpdate = full.instanceColor.needsUpdate = true;
        continue;
      }
      for (const p of [full, full.low, full.least]) {
        if (!p) continue;
        p.mesh.count = p.n;
        p.mesh.visible = p.n > 0;
        p.mesh.instanceMatrix.needsUpdate = p.paint.needsUpdate = p.state.needsUpdate = true;
      }
    }
    this.shade.count = shades;
    this.shade.visible = shades > 0;
    this.shade.instanceMatrix.needsUpdate = true;
  }
}
