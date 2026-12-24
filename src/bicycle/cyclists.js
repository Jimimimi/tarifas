// The other cyclists. Each follows the tracks that lanes.js lays, on the right-hand side of them, and picks a way where they meet.
import * as THREE from 'three';
import { look } from '../actors/people.js';
import { BICYCLE } from './velo.js';

const LEAST = 45, MOST = 170, GONE = 215; // metres: from where to where they come into being, and where they are forgotten
const AHEAD = 2.6; // metres: what they steer for
const PAINTS = [0x8c2f28, 0x2f6f73, 0x1f2a44, 0xd9d3c3, 0x3d5a3a, 0x202020, 0xc98a2b, 0x7f8c95, 0x5b3a5e].map((c) => new THREE.Color(c));
/** Somebody dressed as people are, but without the bag over one shoulder: that would hang in the spokes. */
export const dressed = () => { const l = look(); if (l.kind[3] % 4 === 2) l.kind[3]--; return l; };
const pick = (a) => a[Math.floor(Math.random() * a.length)], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(Math.max(v, a), b);

/** The tracks as ways to follow, from the ribbons of lanes.js. */
export class Tracks {
  constructor(ribbons) {
    this.all = [];
    this.at = new Map(); // node -> the ways that begin there
    for (const R of ribbons) {
      if (R.bus || R.at.length < 2) continue;
      for (const dir of [1, -1]) {
        const pts = dir > 0 ? R.at : [...R.at].reverse(), cum = [0];
        for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
        const w = { e: R.e, dir, pts, cum, len: cum.at(-1), from: dir > 0 ? R.e.a : R.e.b, to: dir > 0 ? R.e.b : R.e.a };
        this.all.push(w);
        (this.at.get(w.from) || this.at.set(w.from, []).get(w.from)).push(w);
      }
    }
  }
  /** [x, z, dx, dz] so many metres along, and off metres to the right. */
  point(w, s, off, out = []) {
    const { pts, cum } = w;
    let k = 1;
    while (k < pts.length - 1 && cum[k] < s) k++;
    const a = pts[k - 1], b = pts[k], l = cum[k] - cum[k - 1] || 1, t = clamp((s - cum[k - 1]) / l, 0, 1), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    (out[0] = a[0] + (b[0] - a[0]) * t - dz * off), (out[1] = a[1] + (b[1] - a[1]) * t + dx * off), (out[2] = dx), (out[3] = dz);
    return out;
  }
  /** Where to at the end: rather straight on, and back only if there is nothing else. */
  after(w) {
    const [, , dx, dz] = this.point(w, w.len, 0);
    let best = null, most = 0;
    for (const o of this.at.get(w.to) || []) {
      if (o.e === w.e) continue;
      const [, , x, z] = this.point(o, 0, 0), dot = dx * x + dz * z, v = (0.25 + Math.random()) * (dot > 0.7 ? 3 : dot > -0.5 ? 1 : 0.02) * (o.len > 12 ? 1 : 0.6);
      if (v > most) (best = o), (most = v);
    }
    return best;
  }
}

export class Cyclists {
  /** riders: see riders.js, or nothing if nobody looks. count: how many around the player. */
  constructor({ city, nav, people, traffic, trams }, tracks, riders, count) {
    Object.assign(this, { city, nav, people, traffic, trams, tracks, riders, count, all: [] });
    this.solid = this.all;
    this.own = null;
  }
  spawn(x, z, start) {
    const near = (this.near && Math.hypot(this.near.x - x, this.near.z - z) < 30 ? this.near : (this.near = { x, z, ways: this.tracks.all.filter((w) => { const p = w.pts[w.pts.length >> 1]; return Math.hypot(p[0] - x, p[1] - z) < MOST + w.len / 2; }) })).ways;
    if (!near.length) return;
    let r = Math.random() * near.reduce((s, w) => s + w.len, 0);
    const w = near.find((w) => (r -= w.len) <= 0) || near[0], s = Math.random() * w.len, [px, pz, dx, dz] = this.tracks.point(w, s, 0.65), d = Math.hypot(px - x, pz - z);
    if (d < (start ? 14 : LEAST) || d > MOST || this.all.some((o) => Math.hypot(o.x - px, o.z - pz) < 5)) return;
    const want = 3.4 + Math.random() * 2.6;
    this.all.push({ w, next: this.tracks.after(w), s, x: px, z: pz, h: Math.atan2(dz, dx), v: want * 0.8, want, side: 0, roll: 0, len: 1.8, hw: 0.3, kind: BICYCLE, look: dressed(), paint: pick(PAINTS), crank: Math.random() * 6, beat: 0, travel: 0, foot: 0, stuck: 0, struck: 0, rolls: 0 });
  }
  /** Metres to whatever is in the way, and which side it is on. */
  ahead(c, player) {
    const cs = Math.cos(c.h), sn = Math.sin(c.h), far = 4 + c.v * 1.5;
    let gap = far, side = 0, moving = 0;
    const see = (o, hw, len, own) => {
      const dx = o.x - c.x, dz = o.z - c.z;
      if (o === c || Math.abs(dx) > 14 || Math.abs(dz) > 14) return;
      const f = dx * cs + dz * sn, l = -dx * sn + dz * cs, turn = Math.abs(Math.cos((o.h || 0) - c.h)), half = len * turn / 2 + hw * (1 - turn), wide = hw * turn + (len / 2) * (1 - turn);
      if (f < 0.2 || Math.abs(l) > wide + 0.45 + (own ? 0.1 : 0)) return;
      const g = f - half - 0.95;
      if (g < gap) (gap = g), (side = l), (moving = (o.v || 0) * Math.cos((o.h || 0) - c.h));
    };
    see(player, player.hw, player.len, true);
    for (const o of this.all) see(o, 0.3, 1.8);
    for (const p of this.people?.walkers || []) see(p, 0.25, 0.5);
    for (const o of this.traffic?.cars || []) see(o, o.hw, o.len);
    for (const o of this.trams?.solid || []) see(o, o.hw ?? 1.2, o.len);
    return { gap, side, moving, far };
  }
  update(dt, player) {
    const { all, tracks } = this;
    for (let k = this.started ? 1 : this.count * 6; k && all.length < this.count; k--) this.spawn(player.x, player.z, !this.started);
    this.started = true;
    const p = [];
    for (let i = all.length - 1; i >= 0; i--) {
      const c = all[i];
      if (Math.hypot(c.x - player.x, c.z - player.z) > GONE || c.stuck > 25) { all.splice(i, 1); continue; }
      const { gap, side, moving, far } = this.ahead(c, player);
      // round whoever is slower, on the side where there is more room, or behind them
      const slow = gap < far && moving < c.want * 0.7;
      c.side += ((slow ? (side > -0.05 ? -1.15 : 0.6) : 0) - c.side) * Math.min(1, dt * (slow ? 1.6 : 0.7));
      if (c.s > c.w.len) {
        if (!c.next) { all.splice(i, 1); continue; }
        (c.s -= c.w.len), (c.w = c.next), (c.next = tracks.after(c.w));
      }
      const off = c.w.pts[0][5] / 4 + c.side, to = c.s + AHEAD;
      if (to > c.w.len && c.next) tracks.point(c.next, to - c.w.len, off, p);
      else tracks.point(c.w, Math.min(to, c.w.len), off, p);
      const turn = wrap(Math.atan2(p[1] - c.z, p[0] - c.x) - c.h), grade = (this.city.H(c.x + Math.cos(c.h), c.z + Math.sin(c.h)) - this.city.H(c.x - Math.cos(c.h), c.z - Math.sin(c.h))) / 2;
      const want = Math.min(clamp(c.want * (1 - grade * 6), 1.6, 8), gap < far ? Math.max(0, moving + (gap - 0.4) * 1.1) : 99, 1.6 + 4.5 / (0.4 + Math.abs(turn) * 2.2));
      const a = clamp((want - c.v) * 2, -4, 0.9);
      c.v = Math.max(0, c.v + a * dt);
      c.struck = Math.max(0, c.struck - dt);
      if (c.struck > 1.5) c.v *= Math.max(0, 1 - dt * 6);
      c.stuck = c.v < 0.25 ? c.stuck + dt : 0;
      const yaw = clamp(turn * 2.4, -1.7, 1.7) * Math.min(1, c.v / 1.2);
      c.h += yaw * dt;
      (c.x += Math.cos(c.h) * c.v * dt), (c.z += Math.sin(c.h) * c.v * dt);
      // how far that is along the way: it goes by the way, not by the wheels, or they would run ahead of themselves in a bend
      tracks.point(c.w, clamp(c.s, 0, c.w.len), off, p);
      c.s += clamp((c.x - p[0]) * p[2] + (c.z - p[1]) * p[3], -0.2, 0.2 + c.v * dt * 2);
      c.travel += c.v * dt;
      c.roll += (Math.atan((yaw * c.v) / 9.8) - c.roll) * Math.min(1, dt * 6);
      const push = a > -0.3 && c.v > 0.3; // they roll when they slow down
      c.beat += ((push ? clamp((c.v * 6.28) / clamp(c.v * 0.85, 2, 5.6), 2, 9) : 0) - c.beat) * Math.min(1, dt * 4);
      c.crank += c.beat * dt;
      c.foot += ((c.v < 0.3 ? 1 : 0) - c.foot) * Math.min(1, dt * 5);
    }
  }
  /** Everybody into the picture. eye: from where. */
  show(eye) {
    const { riders, city, own } = this;
    for (const c of [...this.all].sort((a, b) => (a.x - eye.x) ** 2 + (a.z - eye.z) ** 2 - (b.x - eye.x) ** 2 - (b.z - eye.z) ** 2)) {
      const cs = Math.cos(c.h), sn = Math.sin(c.h), f = city.H(c.x + cs * 0.5, c.z + sn * 0.5), b = city.H(c.x - cs * 0.5, c.z - sn * 0.5);
      _at.makeRotationFromEuler(_e.set(c.roll + c.foot * -0.05, -c.h, Math.atan2(f - b, 1), 'YZX')).setPosition(c.x, (f + b) / 2, c.z);
      riders.add({ ...c, at: _at });
    }
    if (own) riders.add(own);
    this.own = null;
    riders.show(eye);
  }
}
const _at = new THREE.Matrix4(), _e = new THREE.Euler();
