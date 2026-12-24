// The two bridges of Chalcis. The old one lies low over the narrowest place of the Euripus, two halves of iron that slide away under the road when
// ships pass; the high one, of 1993, hangs from two slender pylons, 34 m above the water. How they run is in decks.json, which src/world/decks.js
// reads too, so what is drawn is what one drives on. Measurements are published ones, the shapes are our own.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const TAR = 0x46474a, LINE = 0xd8d6cc, PAVING = 0xa8a49a, CONCRETE = 0xc4bfb3, PALE = 0xd6d2c7, IRON = 0x8b979c, DARK = 0x4a5256, STAY = 0xe4e4de;
const UP = 0.03; // how far the surface lies above the line one drives on, so that it covers the end of the street
const KERB = 0.16;

/** Something of the same section all along a deck. */
class Run {
  constructor(pts) {
    this.s = [0];
    this.pts = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (i) this.s.push(this.s[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[2] - pts[i - 1][2]));
      return { p, u: [(b[0] - a[0]) / l, (b[2] - a[2]) / l] };
    });
    this.L = this.s.at(-1);
  }
  /** The place s metres along, v to the right and y above the deck, and which way the deck goes there. */
  at(s, v = 0, y = 0) {
    let k = 1;
    while (k < this.s.length - 1 && this.s[k] < s) k++;
    const A = this.pts[k - 1], B = this.pts[k], t = (s - this.s[k - 1]) / (this.s[k] - this.s[k - 1]), mix = (a, b) => a + (b - a) * t;
    const u = [mix(A.u[0], B.u[0]), mix(A.u[1], B.u[1])];
    return { x: mix(A.p[0], B.p[0]) - u[1] * v, y: mix(A.p[1], B.p[1]) + y, z: mix(A.p[2], B.p[2]) + u[0] * v, u };
  }
  /** A strip between two lines, each [to the right, above], seen from the side where the first one is at the left hand. */
  strip(kit, [v0, y0], [v1, y1], col, from = 0, to = this.L) {
    const cuts = [from, ...this.s.filter((s) => s > from + 0.01 && s < to - 0.01), to], pos = [];
    for (let i = 1; i < cuts.length; i++) {
      const [a, b, c, d] = [[cuts[i - 1], v0, y0], [cuts[i - 1], v1, y1], [cuts[i], v1, y1], [cuts[i], v0, y0]].map((q) => { const p = this.at(...q); return [p.x, p.y, p.z]; });
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    kit.add(g, col);
  }
  /** A closed section: its corners in order round it. */
  bar(kit, ring, col, from, to) {
    ring.forEach((p, i) => this.strip(kit, p, ring[(i + 1) % ring.length], col, from, to));
    for (const s of [from ?? 0, to ?? this.L]) {
      const P = ring.map((q) => { const p = this.at(s, ...q); return [p.x, p.y, p.z]; }), pos = [];
      for (let i = 2; i < P.length; i++) pos.push(...P[0], ...P[i - 1], ...P[i]);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      kit.add(g, col);
    }
  }
  /** A matrix with +x along the deck, +z to the right, standing at height y (of the world) or on the deck. */
  frame(s, v = 0, y) {
    const p = this.at(s, v);
    return new THREE.Matrix4().makeRotationY(-Math.atan2(p.u[1], p.u[0])).setPosition(p.x, y ?? p.y, p.z);
  }
}
const oblong = (v0, v1, y0, y1) => [[v0, y1], [v1, y1], [v1, y0], [v0, y0]];

/** What both have: the road, its lines, two footways and what is under them. */
function road(S, r, { hw, walk, slab, col }) {
  const W = hw + walk;
  r.strip(S, [-hw, UP], [hw, UP], TAR);
  for (const s of [-1, 1]) {
    r.strip(S, [s * (hw - 0.3) - 0.06, UP + 0.012], [s * (hw - 0.3) + 0.06, UP + 0.012], LINE);
    r.bar(S, s < 0 ? oblong(-W, -hw, -0.1, KERB) : oblong(hw, W, -0.1, KERB), PAVING);
  }
  for (let s = 2; s < r.L - 4; s += 9) r.strip(S, [-0.06, UP + 0.012], [0.06, UP + 0.012], LINE, s, s + 3.5);
  r.bar(S, [[-W, -0.02], [W, -0.02], [W, -slab * 0.6], [W * 0.72, -slab], [-W * 0.72, -slab], [-W, -slab * 0.6]], col);
}
/** Posts and rails along both edges. */
function railing(M, r, v, { h = 1.1, every = 2.2, col, bars = 3, from = 0, to = r.L }) {
  const n = Math.max(1, Math.round((to - from) / every));
  for (const side of [-v, v]) {
    for (let k = 0; k <= n; k++) M.box(0.07, h, 0.07, 0, KERB, 0, col, r.frame(from + ((to - from) * k) / n, side));
    for (let b = 1; b <= bars; b++) r.bar(M, oblong(side - 0.025, side + 0.025, KERB + (h * b) / bars - 0.05, KERB + (h * b) / bars), col, from, to);
  }
}
/** A stone or a post nobody drives through. */
function stop(city, m, l, w, top) {
  const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
  P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, top]); });
}
function lamp(M, B, glows, r, s, v, h) {
  const m = r.frame(s, v), y = r.at(s).y, side = Math.sign(v), head = r.at(s, v - side * 1.5, h);
  M.tube([0, KERB, 0], [0, h, 0], 0.09, 0.05, DARK, m, 6), M.tube([0, h, 0], [0, h + 0.1, -side * 1.6], 0.045, 0.035, DARK, m, 5);
  M.box(0.24, 0.1, 0.7, 0, h + 0.04, -side * 1.6, DARK, m), B.box(0.18, 0.03, 0.55, 0, h, -side * 1.6, 0xffffff, m);
  glows.push(head.x, y, head.z, 11, 5.4, 4.2, 2.6);
}

function oldBridge(S, M, B, glows, r, d, city) {
  road(S, r, { ...d, slab: 1.1, col: DARK });
  const W = d.hw + d.walk, a = 6, b = r.L - 6, mid = r.L / 2;
  // girders of iron with their ribs, and the joint where the halves meet
  for (const s of [-1, 1]) {
    r.bar(M, oblong(s * W - 0.12, s * W + 0.12, -1.25, 0.1), IRON, a, b);
    for (let k = a + 1; k < b; k += 1.6) M.box(0.1, 1.2, 0.16, 0, -1.2, s * 0.17, IRON, r.frame(k, s * W));
  }
  for (const v of [-2, 0, 2]) r.bar(M, oblong(v - 0.15, v + 0.15, -1.6, -1), DARK, a, b);
  for (const s of [a, mid, b]) r.strip(M, [-d.hw, UP + 0.02], [d.hw, UP + 0.02], IRON, s - 0.22, s + 0.22);
  railing(M, r, W - 0.08, { col: PALE, every: 1.6, bars: 4 });
  // abutments of stone, each with the cabin of those who open the bridge, and the lights that stop the traffic and the ships
  for (const [s, dir] of [[a, -1], [b, 1]]) {
    S.box(1.6, 5, W * 2 + 3, dir * 1.2, -5.6, 0, CONCRETE, r.frame(s));
    const side = dir * (W + 2.2), m = r.frame(s + dir * 2.4, side), y = city.H(m.elements[12], m.elements[14]);
    m.setPosition(m.elements[12], y, m.elements[14]);
    S.box(3, 0.4, 3, 0, -0.1, 0, CONCRETE, m), S.box(2.5, 2.7, 2.5, 0, 0.3, 0, PALE, m), M.box(2.56, 1.1, 2.56, 0, 1.6, 0, 0x27343b, m), S.box(3.1, 0.22, 3.1, 0, 3, 0, CONCRETE, m);
    stop(city, m, 3, 3, y + 3);
    for (const v of [-W + 0.3, W - 0.3]) lamp(M, B, glows, r, s - dir * 3, v, 6.5);
    const q = r.frame(s + dir * 3.4, -dir * (W - 0.35));
    M.tube([0, 0, 0], [0, 3.1, 0], 0.06, 0.05, DARK, q, 6), M.box(0.3, 0.9, 0.34, 0, 2.6, 0, 0x1b1d1e, q), M.ball(-dir * -0.17, 3.2, 0, 0.05, 0.11, 0.11, 0x8c1a16, q);
  }
}

// Boeotia to Euboea, in metres: four spans of 35.875, then 90 + 215 + 90 on cables, then four of 39
const BEFORE = 4 * 35.875, SIDE = 90, MAIN = 215, AFTER = 4 * 39, TOTAL = BEFORE + 2 * SIDE + MAIN + AFTER;
const HIGH = 45; // the pylons above the deck
function highBridge(S, M, B, glows, r, d, city, nav) {
  road(S, r, { ...d, slab: 0.55, col: PALE });
  const W = d.hw + d.walk, east = r.at(r.L).x > r.at(0).x, k = r.L / TOTAL, along = (s) => (east ? s : TOTAL - s) * k, low = (p) => Math.min(city.H(p.x, p.z), 1) - 5;
  for (const s of [-1, 1]) r.bar(S, oblong(s * W - 0.12, s * W + 0.12, -0.45, 0.42), PALE);
  railing(M, r, W, { h: 1.25, every: 3, col: IRON });
  // the approaches stand on slim walls of concrete, thick beams under them
  const free = (s) => r.at(s).y - city.H(r.at(s).x, r.at(s).z) > 2;
  for (const [from, to] of [[0, BEFORE], [BEFORE + 2 * SIDE + MAIN, TOTAL]]) {
    const [a, b] = [along(from), along(to)].sort((p, q) => p - q);
    for (const v of [-W * 0.5, W * 0.5]) r.bar(S, oblong(v - 0.75, v + 0.75, -2.1, -0.4), CONCRETE, a, b);
  }
  const piers = [0, 1, 2, 3, 4].flatMap((i) => [i * 35.875, BEFORE + 2 * SIDE + MAIN + i * 39]).map(along);
  // none of them in a street that passes underneath: it moves along the bridge until it is out of the way
  const blocked = (s) => [-1, -0.5, 0, 0.5, 1].some((v) => { const p = r.at(s, v * W * 0.6), n = nav.nearest(p.x, p.z, 14, (e) => !e.deck); return n && n.d < n.e.hw + 1.4; });
  for (const s0 of piers) {
    const s = [0, 2, -2, 4, -4, 6, -6, 8, -8, 10, -10, 12, -12, 14, -14].map((o) => s0 + o).find((o) => o > 0 && o < r.L && !blocked(o));
    if (s === undefined || !free(s)) continue;
    const p = r.at(s), y = low(p), m = r.frame(s, 0, y), top = p.y - 2.1 - y;
    S.box(1.5, top, W * 1.15, 0, 0, 0, CONCRETE, m), S.box(1.9, 1.1, W * 1.5, 0, top - 1.1, 0, CONCRETE, m);
    stop(city, m, 1.5, W * 1.15, p.y - 3);
  }
  // each pylon: two legs beside the deck, a beam under it and two high up
  for (const [s0, land] of [[BEFORE + SIDE, -1], [BEFORE + SIDE + MAIN, 1]]) {
    const s = along(s0), p = r.at(s), y = low(p), m = r.frame(s, 0, y), h = p.y - y, leg = W + 1.05;
    for (const v of [-1, 1]) {
      const body = new THREE.CylinderGeometry(1.35, 1.95, h + HIGH, 4, 1).rotateY(Math.PI / 4).scale(1.15, 1, 0.72).translate(0, (h + HIGH) / 2, v * leg);
      S.add(body, PALE, m);
      M.ball(0, h + HIGH + 0.5, v * leg, 0.25, 0.3, 0.25, 0xb32018, m);
      const f = r.frame(s, v * leg, y);
      stop(city, f, 3, 2, p.y - 1.5); // under the deck one drives round it
    }
    S.box(2.2, 2, leg * 2, 0, h - 2.7, 0, PALE, m), S.box(1.7, 1.7, leg * 2, 0, h + HIGH - 12, 0, PALE, m), S.box(1.6, 1.5, leg * 2, 0, h + HIGH - 2.4, 0, PALE, m);
    S.box(8, 6.4, leg * 2 + 7, 0, 0, 0, CONCRETE, m); // its foot
    // a fan of cables, one every five or six metres of deck
    for (const [dir, len, n] of [[land, SIDE, 16], [-land, MAIN / 2, 19]]) for (let i = 1; i <= n; i++) {
      const at = s0 + dir * ((len - 2.5) * i) / n;
      for (const v of [-1, 1]) {
        const a = r.at(along(at), v * (W + 0.1), 0.1), b = r.at(s, v * leg, HIGH - 13 + (i / n) * 11.5);
        M.tube([a.x, a.y, a.z], [b.x, b.y, b.z], 0.11, 0.11, STAY, undefined, 5);
      }
    }
  }
  for (let s = 14, q = 1; s < r.L - 10; s += 32, q = -q) lamp(M, B, glows, r, s, q * (W - 0.2), 8);
}

export function dressChalcis(scene, city, mats, nav) {
  const S = new Kit(), M = new Kit(), B = new Kit(), glows = [];
  for (const d of city.decks.list) (d.id === 'high' ? highBridge : oldBridge)(S, M, B, glows, new Run(d.pts), d, city, nav);
  const bulbs = new THREE.MeshBasicMaterial();
  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), null, { relief: [MASONRY, 2.4, 0.06, 0.2] });
  const metal = mats.lit('iron', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }));
  const lights = B.mesh(bulbs);
  lights.castShadow = false;
  scene.add(S.mesh(stone), M.mesh(metal), lights);
  return { glows, bulbs };
}
