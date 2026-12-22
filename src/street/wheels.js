// Two vehicles with a purpose: the scrap collector on his round, and a black saloon that happens to go your way.
import * as THREE from 'three';

const BLACK = new THREE.Color(0x060607), PICKUP = [0x7d93a3, 0xb9b3a0, 0x5d7a66].map((c) => new THREE.Color(c));

export class Wheels {
  constructor(street) {
    this.st = street;
    this.traffic = street.g.traffic;
    this.nav = street.g.nav;
    this.trail = []; // the streets the cab has taken: { e, dir }
    this.tails = new Set();
    this.wait = 25;
    // traffic draws the collector's truck through a stand-in for one of its pools
    const { things } = street, me = this;
    this.kind = this.traffic.pools.length;
    this.traffic.pools.push({
      n: 0, blob: {}, paint: { array: [] }, state: { array: new Float32Array(4) },
      mesh: { instanceMatrix: {}, setMatrixAt(i, m) { me.truck && things.matrix(me.truck, m); } },
    });
  }
  make(L, s, o) {
    const c = {
      route: [L], i: 0, s, v: L.v * 0.6, kind: 0, taxi: false, paint: BLACK, len: 4.5, hw: 0.9, eager: 1, side: 0, sideTo: 0, pass: null, wait: 0, spin: 0,
      brake: 0, blink: 0, stuck: 0, struck: 0, held: null, think: 0, x: 0, z: 0, h: 0, ...o,
    };
    this.traffic.pose(c);
    if (this.traffic.cars.some((q) => Math.hypot(q.x - c.x, q.z - c.z) < 9)) return null;
    this.traffic.plan(c);
    this.traffic.cars.push(c);
    return c;
  }
  update(dt) {
    const { car } = this.st.g;
    if ((this.think = (this.think ?? 0) - dt) < 0) {
      this.think = 0.3;
      this.follow(car);
      for (const c of this.tails) if (!this.traffic.cars.includes(c)) this.tails.delete(c), (c.gone = true);
        else this.steer(c);
    }
    this.collector(dt, car);
  }
  follow(car) {
    const { nav, trail } = this, hit = nav.nearest(car.x, car.z, 9, (e) => e.main && e.cls < 6);
    if (!hit) return;
    const { e, s } = hit, [, , dx, dz] = nav.at(e, s, 1), dot = dx * Math.cos(car.h) + dz * Math.sin(car.h), last = trail.at(-1);
    if (Math.abs(dot) < 0.85 || (s < 5 || s > e.len - 5) && e.len > 14) return; // inside a junction any street may be the nearest
    const dir = dot > 0 ? 1 : -1;
    if (last?.e === e && last.dir === dir) return;
    const from = dir > 0 ? e.a : e.b;
    if (last && (last.dir > 0 ? last.e.b : last.e.a) !== from) trail.length = 0; // a jump, or a turn on the spot
    trail.push({ e, dir });
    if (trail.length > 14) trail.shift();
  }

  // ---------------------------------------------------------------- the black saloon
  /** Sets one on the cab's trail, far enough behind to have been there all along. */
  tail(back = 62) {
    const { car } = this.st.g, { nav } = this, t = this.trail, last = t.at(-1);
    if (!last) return null;
    const hit = nav.nearest(car.x, car.z, 12, (e) => e === last.e);
    if (!hit) return null;
    let need = back - (last.dir > 0 ? hit.s : last.e.len - hit.s);
    for (let k = t.length - 1; k >= 0; k--) {
      const { e, dir } = t[k], n = (dir > 0 ? e.fwd : e.bwd).length;
      if (need < 0 && n && e.cls < 5) {
        const L = this.traffic.lane(e, dir, n - 1), s = Math.min(Math.max(-need, 2), L.len - 1), c = this.make(L, s, { eager: 1.3, tail: true, since: 0 });
        if (c) this.tails.add(c);
        return c;
      }
      if (k) need -= t[k - 1].e.len;
    }
    return null;
  }
  drop(c) {
    const { traffic } = this, i = traffic.cars.indexOf(c);
    this.tails.delete(c);
    if (i >= 0) traffic.leave(c, true), traffic.cars.splice(i, 1);
  }
  /** Keeps its route on the trail, or, once dismissed, off it. */
  steer(c) {
    const { nav, trail } = this;
    let i = c.i;
    if (!c.route[i].lane) i++;
    const L = c.route[i], at = L && trail.findLastIndex((t) => t.e === L.e && t.dir === L.dir), then = c.route[i + 2];
    if (!L || at < 0) return;
    const want = trail[at + 1];
    if (c.on !== L.e) (c.on = L.e), (c.hops = (c.hops ?? -1) + 1);
    if (!c.tail) {
      if (c.away || !then) return;
      // the next turning that is not yours
      const mine = want?.e ?? this.nav.nodes[L.node].out.find((o) => o.e.name === L.e.name && o.e !== L.e)?.e;
      if (then.e !== mine) return void (c.away = true);
      const o = nav.nodes[L.node].out.find((o) => o.e !== L.e && o.e !== mine && o.e.main && o.e.cls <= 4 && (o.dir > 0 ? o.e.fwd : o.e.bwd).length && nav.nodes[o.to].out.some((q) => q.e !== o.e && q.e.main && q.e.cls <= 4));
      if (o) this.reroute(c, i, o), (c.away = true);
      return;
    }
    if (want && then?.e !== want.e && want.e.cls < 5) this.reroute(c, i, want);
  }
  reroute(c, i, { e, dir }) {
    const T = this.traffic, L = c.route[i], n = (dir > 0 ? e.fwd : e.bwd).length;
    if (!n) return;
    T.leave(c, true);
    c.route.length = i + 1;
    const M = T.lane(e, dir, Math.min(L.k, n - 1));
    c.route.push(T.turn(L, M), M);
    T.plan(c);
  }

  // ---------------------------------------------------------------- «παλιατζής»
  collector(dt, car) {
    const { things, sounds, clock } = this.st, c = this.scrap;
    let far;
    if (c) {
      if (!this.traffic.cars.includes(c)) things.drop(this.truck), (this.truck = this.scrap = null), (this.wait = 60 + Math.random() * 90);
      else {
        Object.assign(this.truck, { x: c.x, z: c.z, y: 0 });
        sounds.keep('scrap', c.x, c.z, 0.12, 16);
        if ((c.call -= dt) < 0) (c.call = 7 + Math.random() * 5), (far = Math.hypot(c.x - car.x, c.z - car.z)) < 75 && (this.st.shout('scrap', 1 - far / 90) || sounds.call?.()); // no call yet before the first click
      }
      return;
    }
    if ((this.wait -= dt) > 0 || clock.hour < 8 || clock.hour > 20) return;
    this.wait = 1.5;
    // a quiet street round the corner
    const a = Math.random() * 6.283, d = 80 + Math.random() * 90, hit = this.nav.nearest(car.x + Math.cos(a) * d, car.z + Math.sin(a) * d, 40, (e) => e.main && (e.cls === 3 || e.cls === 4) && e.len > 30);
    if (!hit || this.traffic.seen(hit.x, hit.z, car)) return;
    const e = hit.e, dir = e.one || Math.random() < 0.5 ? 1 : -1;
    if (!(dir > 0 ? e.fwd : e.bwd).length) return;
    const L = this.traffic.lane(e, dir, 0);
    this.scrap = this.make(L, L.len / 2, { kind: this.kind, eager: 0.42, call: 2 });
    if (!this.scrap) return; // somebody was already standing there
    this.truck = things.put('pickup', this.scrap.x, 0, this.scrap.z, 0, { far: 260, tint: PICKUP[Math.floor(Math.random() * 3)], blob: null });
    if (!this.truck) this.drop(this.scrap), (this.scrap = null);
  }
}
