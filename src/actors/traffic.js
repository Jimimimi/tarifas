// Other drivers. Every car follows a lane, then a curve through the junction, then the next lane.
import * as THREE from 'three';
import { paintOf, TAXI } from './vehicles.js';

const _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
// How full the streets are over the day, as a share of the level's usual number of cars: [hour, share].
const DAY = [[0, 0.6], [2, 0.32], [5, 0.32], [6.5, 0.9], [8, 1.6], [9.5, 1.5], [11.5, 1.2], [14, 1.35], [16, 1.55], [18.5, 1.6], [20.5, 1.2], [22.5, 0.85], [24, 0.6]];
const RUSH = 1.6;
const busy = (h) => {
  const k = Math.max(1, DAY.findIndex((d) => d[0] >= h)), [a, u] = DAY[k - 1], [b, v] = DAY[k];
  return u + ((v - u) * (h - a)) / (b - a);
};
const SIGNAL_BACK = 6.4; // painted stop line, metres before the junction's edge

/** A stretch of path with arc length: a lane of a street, or a curve joining two lanes. */
class Piece {
  constructor(pts, info) {
    Object.assign(this, info);
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.len = this.cum[pts.length - 1];
    this.cars = [];
    // speeds that keep a bend comfortable
    this.slow = [];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1], l1 = this.cum[i] - this.cum[i - 1], l2 = this.cum[i + 1] - this.cum[i];
      if (l1 < 0.05 || l2 < 0.05) continue;
      const cr = ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) / (l1 * l2), dt = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (l1 * l2);
      const ang = Math.abs(Math.atan2(cr, dt)), v = Math.sqrt((2.4 * clamp((l1 + l2) / 2, 1, 14)) / Math.max(ang, 1e-3));
      if (v < 14) this.slow.push([this.cum[i], Math.max(v, 3.2)]);
    }
  }
  at(s, out) {
    const { pts, cum } = this, n = pts.length;
    let k = 1;
    while (k < n - 1 && cum[k] < s) k++;
    const a = pts[k - 1], b = pts[k], l = cum[k] - cum[k - 1] || 1e-6, t = (s - cum[k - 1]) / l;
    out[0] = a[0] + (b[0] - a[0]) * t;
    out[1] = a[1] + (b[1] - a[1]) * t;
    out[2] = (b[0] - a[0]) / l;
    out[3] = (b[1] - a[1]) / l;
    return out;
  }
}

export class Traffic {
  constructor(scene, city, nav, vehicles, count, others = 0) {
    Object.assign(this, { city, nav, vehicles, usual: count, count });
    this.pools = vehicles.pool(scene, Math.ceil(count * RUSH) + 2 + others);
    this.shade = vehicles.shade(scene, Math.ceil(count * RUSH) + 2 + others);
    this.cars = [];
    this.cabs = []; // driven by people: ours first, then the others near it. Everybody here has to mind them
    this.time = 0;
    this.pieces = new Map();
    this.boxes = new Map(); // node -> cars allowed into the junction
    this.touched = [];
  }

  // ---------------------------------------------------------------- paths
  /** How far before a node the lane ends and the turning curve begins. */
  trim(e, n) {
    const N = this.nav.nodes[n];
    return Math.min(N.deg > 2 ? N.hw + 1.4 : 3.6, e.len * 0.36);
  }
  lane(e, dir, k) {
    const key = `${e.i}:${dir}:${k}`;
    let p = this.pieces.get(key);
    if (p) return p;
    const off = (dir > 0 ? e.fwd : e.bwd)[k] ?? 0, src = dir > 0 ? e.pts : [...e.pts].reverse();
    const from = dir > 0 ? e.a : e.b, to = dir > 0 ? e.b : e.a;
    // the centre line moved sideways
    let pts = src.map((q, i) => {
      const a = src[Math.max(0, i - 1)], b = src[Math.min(src.length - 1, i + 1)];
      const u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
      const d = [(lu ? u[0] / lu : 0) + (lv ? v[0] / lv : 0), (lu ? u[1] / lu : 0) + (lv ? v[1] / lv : 0)], l = Math.hypot(...d) || 1;
      const mitre = Math.min(1.6, lu && lv ? 2 / l : 1);
      return [q[0] - (d[1] / l) * off * mitre, q[1] + (d[0] / l) * off * mitre];
    });
    pts = this.round(this.cut(pts, this.trim(e, from), this.trim(e, to)));
    p = new Piece(pts, { key, e, dir, k, node: to, lane: true, v: e.speed / 3.6 });
    const N = this.nav.nodes[to];
    const [, , dx, dz] = this.nav.at(e, e.len - 0.1, dir);
    p.sig = null;
    if (N.cl && !(this.nav.nodes[from].cl === N.cl && e.len < 34)) {
      const s = p.len + this.trim(e, to) - N.hw - SIGNAL_BACK;
      if (s > 5) p.sig = { s, dx, dz };
    }
    this.pieces.set(key, p);
    return p;
  }
  /** Bends in the map are drawn as corners; nobody drives like that. */
  round(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
      const ang = Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])), r = Math.min(2 + ang * 4, lu * 0.46, lv * 0.46);
      if (ang < 0.12 || r < 0.4) { out.push(b); continue; }
      const n = Math.min(7, 2 + Math.ceil(ang * 4));
      for (let k = 0; k <= n; k++) {
        const t = k / n, w = 1 - t, p = [b[0] - (u[0] / lu) * r, b[1] - (u[1] / lu) * r], q = [b[0] + (v[0] / lv) * r, b[1] + (v[1] / lv) * r];
        out.push([w * w * p[0] + 2 * w * t * b[0] + t * t * q[0], w * w * p[1] + 2 * w * t * b[1] + t * t * q[1]]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  cut(pts, a, b) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1];
    b = L - b;
    if (b - a < 0.6) (a = L / 2 - 0.3), (b = L / 2 + 0.3);
    const at = (s) => {
      let k = 1;
      while (k < pts.length - 1 && cum[k] < s) k++;
      const t = (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1);
      return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t];
    };
    return [at(a), ...pts.filter((_, i) => cum[i] > a + 0.05 && cum[i] < b - 0.05), at(b)];
  }
  turn(A, B) {
    const key = `${A.key}>${B.key}`;
    let p = this.pieces.get(key);
    if (p) return p;
    const a = A.at(A.len, [0, 0, 0, 0]), b = B.at(0, [0, 0, 0, 0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = d * 0.42;
    const P = [[a[0], a[1]], [a[0] + a[2] * k, a[1] + a[3] * k], [b[0] - b[2] * k, b[1] - b[3] * k], [b[0], b[1]]], pts = [];
    const n = Math.max(3, Math.min(14, Math.ceil(d / 1.4)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      pts.push([0, 1].map((q) => c[0] * P[0][q] + c[1] * P[1][q] + c[2] * P[2][q] + c[3] * P[3][q]));
    }
    const cross = a[2] * b[3] - a[3] * b[2], dot = a[2] * b[2] + a[3] * b[3], ang = Math.atan2(cross, dot);
    p = new Piece(pts, { key, from: A, to: B, node: A.node, lane: false, ang, v: Math.min(A.v, B.v, Math.abs(ang) > 0.35 ? Math.max(3.4, Math.sqrt((2.3 * d) / Math.abs(ang))) : 99) });
    p.slow = [];
    p.hits = new Map();
    p.merge = this.nav.nodes[A.node].deg <= 2 && (A.dir > 0 ? A.e.fwd : A.e.bwd).length > (B.dir > 0 ? B.e.fwd : B.e.bwd).length; // fewer lanes from here on
    this.pieces.set(key, p);
    return p;
  }
  /** Do two curves through the same junction get in each other's way? */
  clash(p, q) {
    if (p === q || p.from === q.from) return false;
    let h = p.hits.get(q);
    if (h === undefined) {
      h = p.to === q.to || p.pts.some((a) => q.pts.some((b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 < 5.3));
      p.hits.set(q, h);
      q.hits.set(p, h);
    }
    return h;
  }

  /** Picks the next street from a lane: right turns from the right lane, left turns from the left one. */
  after(L) {
    const { nav } = this, n = (L.dir > 0 ? L.e.fwd : L.e.bwd).length;
    const [, , dx, dz] = nav.at(L.e, L.e.len - 0.1, L.dir);
    let best = null, bw = 0;
    const bend = nav.nodes[L.node].deg <= 2;
    // the usual choice first; where that leads nowhere any street will do, and at a dead end one turns round if the street is wide enough
    for (let last = 0; last < 3 && !best; last++) for (const o of nav.nodes[L.node].out) {
      if (last === 2 ? o.e !== L.e || o.e.hw < 4.5 : o.e === L.e || o.e.cls > (last ? 5 : 4) || !o.e.main) continue;
      const [, , ox, oz] = nav.at(o.e, 0.1, o.dir), dot = dx * ox + dz * oz, cross = dx * oz - dz * ox;
      if (!last && dot < -0.8) continue;
      const m = (o.dir > 0 ? o.e.fwd : o.e.bwd).length;
      if (!m || (!last && !nav.nodes[o.to].out.some((q) => q.e !== o.e && q.e.main && q.e.cls <= 4))) continue;
      const turn = dot > 0.75 || bend ? 0 : Math.sign(cross); // 1 right, -1 left
      let w = [2.4, 2.2, 1.7, 1.1, 0.45, 0.2][o.e.cls] * (o.e.name === L.e.name ? 2.6 : 1) * (turn ? 1 : 2);
      if (n > 1 && ((turn > 0 && L.k !== n - 1) || (turn < 0 && L.k !== 0))) w *= 0.01;
      if (dot < -0.45) w *= 0.02; // hardly anybody doubles back
      w *= 0.15 + Math.random();
      if (w > bw) (bw = w), (best = { o, turn, m });
    }
    if (!best) return null;
    const { o, turn, m } = best;
    const k = turn > 0 ? m - 1 : turn < 0 ? 0 : n === m ? L.k : L.k === n - 1 ? m - 1 : Math.min(L.k, m - 1);
    return this.lane(o.e, o.dir, k);
  }
  /** Keeps at least two streets planned ahead. */
  plan(c) {
    let last = c.route[c.route.length - 1], far = -c.s;
    c.end = false;
    for (let i = c.i; i < c.route.length; i++) far += c.route[i].len;
    while (far < 90 && c.route.length < c.i + 14) {
      const next = this.after(last);
      if (!next) return void (c.end = true);
      const t = this.turn(last, next);
      c.route.push(t, next);
      far += t.len + next.len;
      last = next;
    }
    while (c.i > 2) c.route.shift(), c.i--;
  }

  // ---------------------------------------------------------------- comings and goings
  seen(x, z, p) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d > 300) return false;
    if (d < 45) return true;
    const ahead = (h) => (dx * Math.cos(h) + dz * Math.sin(h)) / d > 0.35;
    return d < 70 || ahead(p.h) || (p.gaze !== undefined && ahead(p.gaze)); // also where the driver has turned to look
  }
  /** Is there a block of houses in between? */
  behind(x, z, p) {
    if (Math.hypot(x - p.x, z - p.z) < 90) return false;
    for (const t of [0.5, 0.35, 0.65, 0.22, 0.8]) if (!this.nav.nearest(p.x + (x - p.x) * t, p.z + (z - p.z) * t, 17, (e) => e.cls < 6)) return true;
    return false;
  }
  spawn(player, start) {
    const nav = this.nav;
    for (let tries = 0; tries < (start ? 10 : 4); tries++) {
      // most of the traffic belongs on the avenues, the rest wherever it happens to be
      const big = Math.random() < 0.72, back = Math.random() < 0.5;
      // out of the driver's sight: some way behind, far down the road, or round a corner
      const a = start ? Math.random() * 6.283 : player.h + (back ? Math.PI : 0) + (Math.random() - 0.5) * 2.3, d = start ? 22 + Math.random() * 270 : back ? 72 + Math.random() * 150 : 95 + Math.random() * 245;
      const hit = nav.nearest(player.x + Math.cos(a) * d, player.z + Math.sin(a) * d, big ? 60 : 30, (e) => e.main && e.cls < (big ? 3 : 5) && e.len > 16);
      if (!hit || (!big && Math.random() > [1, 1, 0.9, 0.55, 0.16][hit.e.cls])) continue;
      if (Math.hypot(hit.x - player.x, hit.z - player.z) > 345 || (!start && this.seen(hit.x, hit.z, player) && !this.behind(hit.x, hit.z, player))) continue;
      // and on its way towards the cab rather than leaving
      const e = hit.e, [, , ex, ez] = nav.at(e, hit.s, 1), come = ex * (player.x - hit.x) + ez * (player.z - hit.z) > 0 ? 1 : -1;
      if (!start && e.one && come < 0 && Math.random() < 0.65) continue;
      const dir = e.one ? 1 : Math.random() < (start ? 0.5 : 0.8) ? come : -come, n = (dir > 0 ? e.fwd : e.bwd).length;
      if (!n) continue;
      const L = this.lane(e, dir, Math.floor(Math.random() * n)), s = clamp(dir > 0 ? hit.s : e.len - hit.s, 3, L.len - 3);
      if (L.len < 9) continue;
      const v = Math.floor(Math.random() * 1000), taxi = Math.random() < 0.18, kind = taxi ? 0 : v % 23 < 4 ? 3 : v % 10 < 5 ? 0 : v % 10 < 8 ? 1 : 2;
      const c = {
        route: [L], i: 0, s, v: 0, kind, taxi, paint: taxi ? TAXI : paintOf(v), len: this.vehicles.len[kind] ?? 1.9, hw: kind === 3 ? 0.35 : 0.9, eager: 0.8 + Math.random() * 0.34,
        side: 0, sideTo: 0, pass: null, wait: 0, spin: 0, brake: 0, blink: 0, stuck: 0, struck: 0, held: null, think: Math.random(), x: 0, z: 0, h: 0,
      };
      this.pose(c);
      if (this.cars.some((o) => Math.hypot(o.x - c.x, o.z - c.z) < 12) || this.cabs.some((o) => Math.hypot(o.x - c.x, o.z - c.z) < 14)) continue;
      this.plan(c);
      if (c.route.length < 3) continue;
      c.v = start ? 0 : L.v * 0.7;
      this.cars.push(c);
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- geometry of one car
  /** Point ds metres along the car's way. */
  along(c, ds, out) {
    let i = c.i, s = c.s + ds;
    while (s > c.route[i].len && i < c.route.length - 1) s -= c.route[i++].len;
    while (s < 0 && i > 0) s += c.route[--i].len;
    return c.route[i].at(s, out);
  }
  pose(c) {
    const f = this.along(c, 1.35, this.p1 ??= [0, 0, 0, 0]), b = this.along(c, -1.35, this.p2 ??= [0, 0, 0, 0]);
    let hx = f[0] - b[0], hz = f[1] - b[1];
    const l = Math.hypot(hx, hz) || 1;
    (hx /= l), (hz /= l);
    c.x = (f[0] + b[0]) / 2 - hz * c.side;
    c.z = (f[1] + b[1]) / 2 + hx * c.side;
    c.way = Math.atan2(hz, hx);
    c.h = c.way + (c.lean || 0);
  }

  /** Distance to something that is not in a lane (the cab, or a car going round it), measured along c's way. */
  blockage(c, o, len, reach, pad) {
    const dx = o.x - c.x, dz = o.z - c.z;
    if (dx * dx + dz * dz > (reach + 6) ** 2) return null;
    const oc = Math.cos(o.h), os = Math.sin(o.h), p = (this.p3 ??= [0, 0, 0, 0]);
    for (let ds = 1; ds < reach; ds += 1.6) {
      this.along(c, ds, p);
      const rx = o.x - (p[0] - p[3] * c.side), rz = o.z - (p[1] + p[2] * c.side), al = rx * p[2] + rz * p[3];
      if (al > 1.6 || al < -1.6) continue;
      const co = Math.abs(oc * p[2] + os * p[3]), si = Math.abs(oc * p[3] - os * p[2]);
      if (Math.abs(rx * p[3] - rz * p[2]) > (len / 2) * si + 0.9 * co + 0.95 + pad) continue;
      return { gap: ds + al - (len / 2) * co - 0.9 * si - c.len / 2, v: Math.max(0, o.v * (oc * p[2] + os * p[3])) };
    }
    return null;
  }

  /** Room to go round a cab that has stopped: how far to move over, or null. */
  room(c, at, cab) {
    // what counts is the street the cab stands in, even while c is still on the way there
    const hit = this.nav.nearest(cab.x, cab.z, 7, (e) => e.main), ahead = hit && c.route.slice(c.i, c.i + 4).find((p) => p.lane && p.e === hit.e);
    const nodes = this.nav.nodes, open = !ahead || hit.s < (nodes[hit.e.a].hw || 0) + 2 || hit.s > hit.e.len - (nodes[hit.e.b].hw || 0) - 2;
    const L = ahead || c.route[c.i];
    const off = L.lane ? (L.dir > 0 ? L.e.fwd : L.e.bwd)[L.k] ?? 0 : 0, h = c.h - (c.lean || 0), cs = Math.cos(h), sn = Math.sin(h);
    // in the open space of a junction there is always some room
    const [lo, hi] = !L.lane || open ? [-4, 4] : L.dir > 0 ? L.e.free : [-L.e.free[1], -L.e.free[0]];
    for (const to of [at - 2.35, at + 2.35]) {
      if (off + to < lo - 0.25 || off + to > hi + 0.25) continue;
      const clear = this.cars.every((o) => {
        if (o === c) return true;
        const dx = o.x - c.x, dz = o.z - c.z, u = dx * cs + dz * sn, w = -dx * sn + dz * cs + c.side - to, oncoming = Math.cos(o.h - c.h) < 0.2;
        return Math.abs(w) > (oncoming ? 2.2 : 1.85) || u < (oncoming ? -4 : -8 - o.v * 1.6) || u > 24 + (oncoming ? Math.max(o.v, 5) * 5 : 0);
      });
      if (clear) return to;
    }
    return null;
  }

  // ---------------------------------------------------------------- junctions
  mayEnter(c, T, dist, chain = 0) {
    const node = T.node, N = this.nav.nodes[node];
    let box = this.boxes.get(node);
    if (!box) this.boxes.set(node, (box = new Map()));
    if (box.has(c)) return true;
    if (N.deg <= 2 && !T.merge) return true;
    c.queued = (c.queued || 0) + this.dt / (chain + 1);
    // whoever has waited long enough goes next, or a steady stream would keep them there for ever
    const first = box.first;
    if (first && first.c !== c && this.time - first.t < 0.4 && this.clash(T, first.T)) return (c.no = 'turn'), false;
    if (c.queued > 9) {
      if (first?.c === c && this.time - first.t < 0.4) {
        first.t = this.time;
        if (this.time - first.from > 7) (box.first = null), (c.queued = 0); // did not work out: let somebody else try
      } else box.first = { c, T, t: this.time, from: this.time };
    }
    for (const [o, P] of box) if (o !== c && this.clash(T, P) && !(T.to !== P.to && o.stuck > 12 && c.stuck > 18)) return (c.no = 'box'), false;
    // never stop in the middle: there must be space on the far side
    let s = -T.len, i = c.route.indexOf(T, c.i);
    for (let far = 0; i < c.route.length && far < 16; far += c.route[i].lane ? c.route[i].len : 0, i++) {
      const P = c.route[i];
      s += i === c.route.indexOf(T, c.i) ? T.len : c.route[i - 1].len;
      for (const o of P.cars) if (o.c !== c && o.c.v < 2.5 && s + o.s - o.c.len / 2 < T.len + c.len + 1.5) return (c.no = 'exit'), false;
    }
    // give way: side street to avenue, left turn to oncoming
    if (c.queued < 14 && !T.merge) {
      const mine = T.from.e.cls, eta = Math.max(dist, 0) / Math.max(c.v, 3);
      for (const o of this.cars) {
        if (o === c || box.has(o)) continue;
        const L = o.route[o.i], P = L.lane && o.route[o.i + 1];
        if (!P || P.node !== node || !this.clash(T, P)) continue;
        if (L.sig && this.state(L) === 2) continue;
        const prior = L.e.cls < mine || (L.e.cls === mine && T.ang < -0.5 && Math.abs(P.ang) < 0.5);
        const od = L.len - o.s - o.len / 2;
        if (prior && o.v > 1.5 && od < 45 && od / o.v < eta + 3) return (c.no = 'yield'), false;
      }
      for (const cab of this.cabs) {
        const dx = N.x - cab.x, dz = N.z - cab.z, d = Math.hypot(dx, dz), to = dx * Math.cos(cab.h) + dz * Math.sin(cab.h);
        if (cab.v > 2 && d < 40 && to > d * 0.86 && d / cab.v < eta + 2.6 && mine >= 3 && Math.abs(Math.atan2(Math.sin(cab.h - c.h), Math.cos(cab.h - c.h))) > 0.6) return false;
      }
    }
    // the two sides of an avenue are two junctions close together: go only when both can be crossed
    const at = c.route.indexOf(T, c.i), B = c.route[at + 1], T2 = c.route[at + 2];
    if (chain < 3 && B && T2 && !B.sig && B.len < c.len + 2.5 && !this.mayEnter(c, T2, dist + T.len + B.len, chain + 1)) return false;
    box.set(c, T);
    c.queued = 0;
    (c.boxes ??= []).push([node, T]);
    return true;
  }
  leave(c, all) {
    if (!c.boxes?.length) return;
    c.boxes = c.boxes.filter(([node, T]) => {
      const at = c.route.indexOf(T);
      if (!all && at >= c.i) return true; // still ahead or on it
      if (!all && at === c.i - 1 && c.s < c.len / 2 + 0.4) return true; // tail still inside
      this.boxes.get(node)?.delete(c);
      return false;
    });
  }
  state(L) {
    return this.nav.signal(L.node, L.sig.dx, L.sig.dz, this.time);
  }

  /** Moves into a neighbouring lane when the own one is slow. */
  overtake(c, L, gap, wish) {
    const lanes = L.dir > 0 ? L.e.fwd : L.e.bwd;
    if (lanes.length < 2 || Math.abs(c.side) > 0.2 || L.len - c.s < 32 || c.s < 4 || gap < 8 || c.v < 1) return;
    for (const k of [L.k - 1, L.k + 1]) {
      if (k < 0 || k >= lanes.length) continue;
      const M = this.lane(L.e, L.dir, k), s = clamp((c.s / L.len) * M.len, 0, M.len);
      if (!M.cars.every((o) => (o.s > s ? o.s - s > gap + 9 : s - o.s > 8 + Math.max(0, o.c.v - c.v) * 2.2 + o.c.v * 0.5))) continue;
      const shift = lanes[k] - lanes[L.k], cs = Math.cos(c.h), sn = Math.sin(c.h);
      if (this.cabs.some((o) => {
        const dx = o.x - c.x, dz = o.z - c.z, u = dx * cs + dz * sn, w = -dx * sn + dz * cs;
        return Math.abs(w - shift) < 2.1 && u > -9 - Math.max(0, o.v - c.v) * 2 && u < gap + 12;
      })) continue;
      this.leave(c, true);
      c.route.length = c.i;
      c.route.push(M);
      c.s = s;
      c.side = -shift;
      c.blink = Math.sign(shift);
      this.plan(c);
      return void wish;
    }
  }

  // ---------------------------------------------------------------- one tick
  /** Somewhere else altogether: everybody new, already on their way. */
  anew() {
    for (const c of this.cars) this.leave(c, true);
    this.cars.length = 0;
    this.started = false;
  }
  /** time: the city's, in seconds. The lights go by it. others: the cabs of the other players. */
  update(dt, player, wet, night, hour, time, others = []) {
    this.time = time;
    this.others = others;
    this.cabs = [player, ...others.filter((o) => !o.idle && Math.hypot(o.x - player.x, o.z - player.z) < 420)];
    this.count = Math.round(this.usual * busy(hour));
    this.playerAt = player;
    if (!this.started) {
      this.started = true;
      for (let k = 0; k < this.count * 3 && this.cars.length < this.count; k++) this.spawn(player, true);
      for (let k = 240; k; k--) (this.time = time - k / 20), this.step(1 / 20, player, wet);
      this.time = time;
    } else for (let k = 0; k < 3 && this.cars.length < this.count; k++) this.spawn(player, false);
    this.step(dt, player, wet);
    const lit = night > 0.25 || wet > 0.4 ? 1 : 0;
    for (const list of [this.cars, others]) for (const c of list) c.lights = lit;
    this.draw();
  }

  step(dt, player, wet) {
    this.dt = dt;
    const cars = this.cars;
    // who is on which piece, tails included
    for (const p of this.touched) p.cars.length = 0;
    this.touched.length = 0;
    const put = (p, c, s) => (p.cars.length || this.touched.push(p), p.cars.push({ c, s }));
    for (const c of cars) {
      put(c.route[c.i], c, c.s);
      if (c.i > 0 && c.s < c.len / 2 + 0.5) put(c.route[c.i - 1], c, c.route[c.i - 1].len + c.s);
    }
    const loose = cars.filter((c) => Math.abs(c.side) > 0.7);
    const walkers = this.people ? this.people.walkers.filter((w) => w.on) : [];

    for (let n = cars.length - 1; n >= 0; n--) {
      const c = cars[n], pd = Math.hypot(c.x - player.x, c.z - player.z);
      const hidden = !this.seen(c.x, c.z, player);
      // gone from sight: far behind, stuck, at the end of the road, or one too many for this hour
      if (pd > 380 || (hidden && (pd > 250 || c.stuck > 25 || c.done || (pd > 120 && cars.length > this.count + 1)))) {
        this.leave(c, true);
        cars.splice(n, 1);
        continue;
      }
      c.done = false;
      const P = c.route[c.i], brakes = 2.3;
      // speed for the street, and for the bends to come
      let wish = Math.min(P.v * c.eager, 17) * (1 - 0.18 * wet), a = 1e9;
      const reach = Math.max(14, c.v * 3.2 + 10);
      const follow = (gap, vl, s0, why) => {
        const T = 1.05, star = s0 + Math.max(0, c.v * T + (c.v * (c.v - vl)) / 4.1);
        const w = 1.9 * (1 - (c.v / Math.max(wish, 0.5)) ** 4 - (star / Math.max(gap, 0.15)) ** 2);
        if (w < a) (a = w), (c.why = why);
      };
      let run = -c.s, lead = null, gapTo = 1e9;
      for (let i = c.i; i < c.route.length && run < reach + 25; i++) {
        const Q = c.route[i];
        if (i > c.i) wish = Math.min(wish, Math.sqrt(Q.v * Q.v * c.eager ** 2 + 2 * brakes * Math.max(0, run - 1)));
        for (const [s, v] of Q.slow) if (run + s > -2) wish = Math.min(wish, Math.sqrt(v * v + 2 * brakes * Math.max(0, run + s)));
        // the car in front
        if (!lead) {
          let best = 1e9;
          for (const o of Q.cars) if (o.c !== c) {
            const d = run + o.s;
            if (d > 0.01 && d < best && !(o.c.i !== undefined && d < 0.3 && o.c.route[o.c.i] !== Q)) (best = d), (lead = o.c);
          }
          if (lead) gapTo = best - (c.len + lead.len) / 2;
        }
        if (Q.lane) {
          const left = run + Q.len;
          if (Q.sig) {
            const d = run + Q.sig.s - c.len / 2;
            if (d > -1.2 && d < reach + 12) {
              const st = this.state(Q);
              if (st === 2 || (st === 1 && d > (c.v * c.v) / 7)) follow(Math.max(d, 0.05) + 0.6, 0, 0.7, 'light'), (c.atLight = d < 40);
            }
          }
          const T = c.route[i + 1];
          if (!T && !c.end) break; // simply not planned that far yet
          if (!T) follow(Math.max(left - c.len / 2 - 3, 0.05), 0, 0.8, 'end'), (c.done = true);
          else if (left - c.len / 2 < reach) {
            const N = this.nav.nodes[T.node], line = Q.sig ? run + Q.sig.s - c.len / 2 : left - c.len / 2 - 0.6;
            const red = Q.sig && line > -1.2 && this.state(Q) === 2;
            if ((N.deg > 2 || T.merge) && !red && left < c.len / 2 + Math.max(7, (c.v * c.v) / 4.4 + 5) && !this.mayEnter(c, T, left - c.len / 2)) follow(Math.max(line > 0 ? line : left - c.len / 2 - 0.3, 0.05) + 0.4, 0, 0.6, 'junction ' + c.no);
          }
        }
        run += Q.len;
      }
      if (lead) follow(Math.max(gapTo, 0.05), lead.v, 1.9, 'lead');

      // a cab with somebody at the wheel, wherever it is, and where it will be in a moment: the nearest that is in the way
      let mine = null, cab = null;
      for (const o of this.cabs) {
        if (Math.hypot(c.x - o.x, c.z - o.z) > reach + 14) continue;
        let b = this.blockage(c, o, 4.6, reach + 6, 0.1);
        if (!b && Math.abs(o.v) > 1.5) {
          const q = (this.soon ??= {});
          Object.assign(q, { x: o.x + Math.cos(o.h) * o.v * 0.7, z: o.z + Math.sin(o.h) * o.v * 0.7, h: o.h, v: o.v });
          b = this.blockage(c, q, 4.6, reach, -0.15);
        }
        if (b && (!mine || b.gap < mine.gap)) (mine = b), (cab = o);
      }
      const stands = (o) => Math.abs(o.v) < 0.7;
      if (mine && c.pass === null) follow(Math.max(mine.gap, 0.05), mine.v, stands(cab) ? 3.6 : 2.2, 'cab');
      for (const o of loose) if (o !== c && o !== lead) {
        const b = this.blockage(c, o, o.len, reach, 0);
        // leave someone going round the cab enough space to get back in
        if (b && b.gap > -c.len) follow(Math.max(b.gap, 0.05), b.v, o.pass !== null && Math.cos(o.h - c.h) < -0.4 ? 11 : 2, 'loose');
      }
      // somebody on the zebra
      for (const w of walkers) if (Math.abs(w.x - c.x) < 26 && Math.abs(w.z - c.z) < 26) {
        const b = this.blockage(c, w, 0.7, Math.min(reach, 24), 0.25);
        if (b && b.gap > -0.5) follow(Math.max(b.gap, 0.05), 0, 1.4, 'walker');
      }
      // half way into the next lane: mind whoever is still in front in this one
      if (c.pass === null && Math.abs(c.side) > 0.3) for (const o of cars) if (o !== c && o !== lead && Math.abs(o.x - c.x) < 22 && Math.abs(o.z - c.z) < 22) {
        const b = this.blockage(c, o, o.len, 16, -0.1);
        if (b && b.gap > -c.len / 2) follow(Math.max(b.gap, 0.05), b.v, 1.2, 'beside');
      }
      if (c.pass !== null) for (const o of cars) if (o !== c && o !== lead && Math.cos(o.h - c.h) < 0.4) {
        const b = this.blockage(c, o, o.len, 12, 0);
        if (b && b.gap > -c.len) follow(Math.max(b.gap, 0.05), 0, 1.2, 'oncoming');
      }

      // going round the cab
      if (c.pass !== null) {
        const o = c.round, dx = o.x - c.x, dz = o.z - c.z, u = dx * Math.cos(c.h) + dz * Math.sin(c.h);
        if (u < -5.6 || Math.hypot(dx, dz) > 22 || !this.cabs.includes(o)) c.pass = null;
        else if ((!stands(o) || ((c.think += dt) > 0.4 && ((c.think = 0), this.room(c, c.pass0, o) === null))) && u > 4.2 && Math.abs(c.side) < 0.7) c.pass = null;
        else wish = Math.min(wish, 4);
      } else if (mine && stands(cab) && c.v < 0.4 && mine.gap < 9) {
        if ((c.wait += dt) > 2.2) {
          const dx = cab.x - c.x, dz = cab.z - c.z, h = c.h - (c.lean || 0), at = -dx * Math.sin(h) + dz * Math.cos(h) + c.side;
          c.pass0 = at;
          c.pass = this.room(c, at, cab);
          c.round = cab;
          c.wait = 1.2;
        }
      } else c.wait = 0;

      if (a > 1e8) a = 1.9 * (1 - (c.v / Math.max(wish, 0.5)) ** 4);
      if (c.v > wish + 0.3) a = Math.min(a, -1.4 * (c.v - wish));
      if (c.struck > 0) (c.struck -= dt), (a = -9);
      a = clamp(a, -8.5, 2.1);
      c.v = Math.max(0, c.v + a * dt);
      if (c.v < 0.06 && a < 0.05) c.v = 0;
      c.brake = a < -0.6 || c.v < 0.1 ? 1 : 0;
      const red = c.atLight, T1 = P.lane && c.route[c.i + 1];
      // waiting outside a junction: do not keep others from using it
      if (T1 && c.v < 0.3 && c.s + c.len / 2 < P.len + 0.6) {
        if (c.boxes?.length) c.boxes = c.boxes.filter(([node, T]) => c.route.indexOf(T) <= c.i || (this.boxes.get(node)?.delete(c), false));
      }
      c.atLight = false;
      c.stuck = c.v < 0.3 && (!red || (mine && mine.gap < 6)) ? c.stuck + dt : 0;
      if (mine && mine.gap < 6 && c.stuck > 4 && !c.honked && Math.random() < dt * 0.35) (c.honked = true), this.onHonk?.(c);
      if (c.v > 2) c.honked = false;

      // slow car ahead: try the next lane
      if (P.lane && (c.think += dt) > 0.8) {
        c.think = 0;
        const g = Math.min(gapTo, mine ? mine.gap : 1e9), vl = mine && mine.gap < gapTo ? mine.v : lead?.v ?? 99;
        if (g < 26 && vl < wish - 2.5 && c.pass === null) this.overtake(c, P, g, wish);
      }

      // sideways: ease into the lane, or round the cab
      const go = c.v * dt, to = c.pass ?? 0, over = to - c.side, sh = Math.sign(over) * Math.min(Math.abs(over), go * clamp(Math.abs(over) * 0.35, 0.05, c.pass !== null ? 0.62 : 0.2));
      c.side += sh;
      const lean = go > 1e-4 ? Math.atan2(sh, go) : c.lean || 0;
      c.lean = (c.lean || 0) + (lean - (c.lean || 0)) * Math.min(1, go * 0.9);
      if (Math.abs(over) < 0.05 && c.pass === null) c.side = 0;

      c.s += go;
      c.spin -= go / 0.32;
      while (c.s >= c.route[c.i].len && c.i < c.route.length - 1) (c.s -= c.route[c.i].len), c.i++;
      if (c.i === c.route.length - 1) c.s = Math.min(c.s, c.route[c.i].len);
      this.plan(c);
      this.leave(c, false);
      // indicators: for the turn to come, or while changing lane
      const nx = c.route[c.i].lane ? c.route[c.i + 1] : c.route[c.i], near = c.route[c.i].lane ? c.route[c.i].len - c.s < 32 : true;
      c.blink = Math.abs(c.side) > 0.6 ? Math.sign(to - c.side) : nx && near && Math.abs(nx.ang) > 0.6 ? Math.sign(nx.ang) : 0;
      const was = c.way;
      this.pose(c);
      if (c.kind === 3 && dt > 0) {
        // motorcycles tip into the bend, as far as speed and curve ask for; `lean` above only steers
        const turn = c.way - was, rate = Math.atan2(Math.sin(turn), Math.cos(turn)) / dt;
        c.roll = (c.roll || 0) + (clamp(Math.atan((c.v * rate) / 9.8), -0.42, 0.42) - (c.roll || 0)) * Math.min(1, dt * 4);
      }
    }
    if (this.pieces.size > 9000) {
      const keep = new Set(cars.flatMap((c) => c.route));
      for (const [k, p] of this.pieces) if (!keep.has(p)) this.pieces.delete(k);
      for (const p of keep) p.hits?.clear();
    }
  }

  draw() {
    for (const p of this.pools) (p.n = 0), p.low && (p.low.n = p.least.n = 0);
    let shades = 0;
    const eye = this.playerAt, on = (this.time * 1.5) % 1 < 0.5;
    for (const list of [this.cars, this.others]) for (const c of list) {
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
      if (c.kind === 3) {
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
