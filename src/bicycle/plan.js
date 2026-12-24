// The car-free centre: a plan laid over today's Athens. Inside the ring of avenues (zone.js) no private car drives or parks, there are no
// traffic lights and no kerbs, and every street is one of three: for walking, for walking and bicycles, or for buses, bicycles and walking.
// Nothing here changes the map itself. The page and its workers read it, and the other modes never load it.
import { CHUNK, Hash, rnd, X0, Z0 } from '../../tools/geo.mjs';
import { KERB } from '../world/kerb.js';
import { AVENUES, OPEN, RING } from './zone.js';

export const WALK = 1, BIKE = 2, TRANSIT = 3;
const CELL = 10, FAR = 45; // metres: of the grid below, and how far inside it bothers to count
const BUS = 3.4, TRACK = 2.8, STRIP = 0.9; // metres: a bus lane, a bicycle track for both directions, and what lies between the two
const FLUSH = 0.02; // what is left of a kerb
const QUIET = 9; // metres behind the avenues: from there on nobody waits for a light
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

// ---------------------------------------------------------------- where it is
let field = null;
function lay() {
  const xs = RING.map((p) => p[0] / 10), zs = RING.map((p) => p[1] / 10), x0 = Math.min(...xs) - 50, z0 = Math.min(...zs) - 50, nx = Math.ceil((Math.max(...xs) + 50 - x0) / CELL), nz = Math.ceil((Math.max(...zs) + 50 - z0) / CELL);
  const d = new Float32Array(nx * nz).fill(-FAR);
  for (let j = 0; j < nz; j++) {
    // where this row runs in and out of the ring
    const z = z0 + j * CELL, cuts = [];
    for (let i = 0, k = RING.length - 1; i < RING.length; k = i++) if (zs[i] > z !== zs[k] > z) cuts.push(((xs[k] - xs[i]) * (z - zs[i])) / (zs[k] - zs[i]) + xs[i]);
    cuts.sort((a, b) => a - b);
    for (let c = 0; c < cuts.length; c += 2) for (let i = Math.ceil((cuts[c] - x0) / CELL); x0 + i * CELL < cuts[c + 1]; i++) d[j * nx + i] = FAR;
  }
  const near = (ax, az, bx, bz, hw, both) => {
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, R = FAR + hw;
    for (let j = Math.max(0, Math.floor((Math.min(az, bz) - R - z0) / CELL)); j <= Math.min(nz - 1, (Math.max(az, bz) + R - z0) / CELL); j++)
      for (let i = Math.max(0, Math.floor((Math.min(ax, bx) - R - x0) / CELL)); i <= Math.min(nx - 1, (Math.max(ax, bx) + R - x0) / CELL); i++) {
        const x = x0 + i * CELL, z = z0 + j * CELL, t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), q = Math.hypot(ax + dx * t - x, az + dz * t - z) - hw, k = j * nx + i;
        if (d[k] > 0) d[k] = Math.max(Math.min(d[k], q), 0.01);
        else if (both) d[k] = Math.max(d[k], -Math.max(q, 0));
        if (!both && q < 0) d[k] = Math.min(d[k], q);
      }
  };
  for (let i = 0, k = RING.length - 1; i < RING.length; k = i++) near(xs[k], zs[k], xs[i], zs[i], 0, true);
  for (const s of AVENUES) near(...s.map((v) => v / 10), false);
  return { d, nx, nz, x0, z0 };
}
/** Metres from the avenues of the ring into the car-free centre, 45 at most. Less than nothing: outside. */
export function depth(x, z) {
  const { d, nx, nz, x0, z0 } = (field ??= lay()), u = (x - x0) / CELL, v = (z - z0) / CELL, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return -FAR;
  const k = j * nx + i, a = u - i, b = v - j;
  return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + nx] * (1 - a) + d[k + nx + 1] * a) * b;
}
/** The pavement comes down to the street over a few metres behind the avenues. */
export function level(x, z) {
  const t = clamp((depth(x, z) - 5) / 12, 0, 1);
  return KERB + (FLUSH - KERB) * t * t * (3 - 2 * t);
}

// ---------------------------------------------------------------- what each street is
/** The cross-section of a street that buses or bicycles have a part of, in metres to the right of its middle. */
export function section(e) {
  const W = e.hw, out = { bus: [], bike: null }, both = !e.one || (e.bus & 2 && W >= 3.3);
  if (e.calm === BIKE) out.bike = { o: 0, w: Math.min(TRACK, 2 * W - 1.6) };
  if (e.calm !== TRANSIT) return out;
  const side = Math.max(W - 0.3 - BUS / 2, both ? W / 2 : 0), w = Math.min(BUS, both ? W - 0.2 : 2 * W - 0.4);
  out.bus.push({ o: side, w, dir: 1 });
  if (both) out.bus.push({ o: -side, w, dir: -1 });
  const free = both ? 2 * (side - w / 2) : side - w / 2 + W; // what the buses leave
  if (free >= TRACK + STRIP * (both ? 2 : 1)) out.bike = { o: both ? 0 : side - w / 2 - STRIP - TRACK / 2, w: TRACK };
  return out;
}
/** Marks the streets of the centre: e.calm says which of the three each one is, e.plan where its lanes are. Buses keep today's lines and directions. */
export function apply(nav) {
  const open = new Set(OPEN);
  nav.calm = RING.map(([x, z]) => [x / 10, z / 10]); // the paper map draws it
  for (const e of nav.edges) {
    const [x, z] = nav.at(e, e.len / 2);
    if (open.has(e.i) || depth(x, z) <= 0) continue;
    e.calm = e.cls <= 1 || (e.cls === 2 && (e.bus || e.wire)) ? TRANSIT : e.cls <= 3 && e.hw >= 2.1 ? BIKE : WALK;
    const { bus, bike } = (e.plan = section(e));
    e.speed = Math.min(e.speed, 30);
    if (e.calm === TRANSIT) {
      const [a, b] = bus;
      e.fwd = e.one && b ? [b.o, a.o] : [a.o]; // the first lane of a one-way street with buses both ways is theirs who come towards us
      e.bwd = e.one ? [] : [a.o];
      e.contra = e.one && b ? -b.o : null;
      e.free = [1 - e.hw, e.hw - 1];
      const { buses = [] } = nav.nodes[e.b];
      if (e.contra !== null && !buses.some((o) => o.e === e)) nav.nodes[e.b].buses = [...buses, { e, dir: -1, to: e.a }];
      else if (e.one && e.contra === null) nav.nodes[e.b].buses = buses.filter((o) => o.e !== e);
    }
    // people have all that the lanes leave them. sides: from and to along the street, then nearest and furthest from the old kerb
    e.sides = [1, -1].map((sgn, i) => {
      const P = e.sides[i], reach = P ? P[3] : 0;
      let from = 0.25; // from the middle of the street
      for (const l of [...bus, ...(bike ? [bike] : [])]) from = Math.max(from, l.o * sgn + l.w / 2 + 0.35);
      if (from > e.hw + reach) return P;
      return [P ? P[0] : Math.min(2, e.len * 0.2), P ? P[1] : e.len - Math.min(2, e.len * 0.2), from - e.hw, Math.max(reach, from - e.hw)];
    });
  }
  // no lights in there
  const quiet = new Set();
  nav.nodes.forEach((n, i) => n.cl && depth(n.x, n.z) > QUIET && ((n.cl = 0), quiet.add(i)));
  nav.stops = nav.stops.filter((s) => !quiet.has(s.node) || (delete s.e.stop[s.dir], false));
  return nav;
}

// ---------------------------------------------------------------- what stands in them
/** Trees, planters, benches and lamps where cars used to be: Map of "i_j" -> { trees, stuff }, as in the map's own files (1/50 m from the corner of the piece).
    blocked(x, z, r): whether something else is there, the rails for one. */
export function furnish(nav, blocked = () => false) {
  const all = new Map(), taken = new Hash(8);
  const put = (what, x, z, r, ...more) => {
    if (depth(x, z) < 6 || blocked(x, z, r)) return;
    for (const [a, b, q] of taken.query(x - r, z - r, x + r, z + r)) if (Math.hypot(a - x, b - z) < q + r) return;
    // in the middle of another street, where two of them run into each other at an angle
    for (const { e } of nav.hash.query(x - 1, z - 1, x + 1, z + 1)) if (e.plan) {
      const hit = nav.nearest(x, z, 14, (o) => o === e);
      if (!hit) continue;
      const [cx, cz, dx, dz] = nav.at(e, hit.s), o = (z - cz) * dx - (x - cx) * dz;
      for (const l of [...e.plan.bus, ...(e.plan.bike ? [e.plan.bike] : [])]) if (Math.abs(o - l.o) < l.w / 2 + r + 0.15) return;
    }
    taken.insert(x - r, z - r, x + r, z + r, [x, z, r]);
    const i = Math.floor((x - X0) / CHUNK), j = Math.floor((z - Z0) / CHUNK), key = i + '_' + j;
    if (!all.has(key)) all.set(key, { trees: [], stuff: [] });
    all.get(key)[what].push(Math.round((x - X0 - i * CHUNK) * 50), Math.round((z - Z0 - j * CHUNK) * 50), ...more);
  };
  for (const e of nav.edges) {
    if (!e.calm || !e.main || e.len < 24) continue;
    const { bus, bike } = e.plan, W = e.hw, off = (n) => { const N = nav.nodes[n]; return (N.deg > 2 ? N.hw : 0) + 5; }, a = off(e.a), b = e.len - off(e.b);
    const at = (s, o) => { const [x, z, dx, dz] = nav.at(e, s); return [x - dz * o, z + dx * o, Math.atan2(dz, dx)]; };
    const tree = (s, o, kind) => { const [x, z] = at(s, o); put('trees', x, z, 0.5, kind, 78 + Math.round(rnd(e.i, s, 1) * 34)); };
    const thing = (s, o, type, r, turn = 0) => { const [x, z, h] = at(s, o); put('stuff', x, z, r, Math.round(Math.atan2(Math.sin(h + turn), Math.cos(h + turn)) * 1000), type); };
    const kind = [0, 0, 3, 2][Math.floor(rnd(e.name || e.i, 5) * 4)]; // one sort for a whole street
    /** A strip of free ground between two offsets: trees along it, and between them somewhere to sit. */
    const garden = (o0, o1, step) => {
      const wide = o1 - o0, rows = wide > 5.5 ? 2 : 1;
      if (wide < 1.1) return;
      for (let s = a, k = 0; s < b; s += step / 2, k++) for (let r = 0; r < rows; r++) {
        const o = o0 + (wide * (r + 0.5)) / rows, in_ = o > 0 ? Math.PI : 0;
        if ((k + r) % 2 === 0) wide > 1.9 ? tree(s, o, kind) : thing(s, o, 2, 0.6);
        else if ((k + r) % 4 === 1) thing(s, o, 5, 0.75, in_);
        else thing(s, o, (k >> 2) % 2 ? 8 : 2, 0.6);
      }
    };
    if (e.calm === TRANSIT) {
      const left = Math.min(...bus.map((l) => l.o - l.w / 2), ...(bike ? [bike.o - bike.w / 2] : []));
      if (bus.length < 2) garden(-W + 0.2, left - 0.2, 15);
      if (bike) for (const l of bus) {
        const [p, q] = l.o > bike.o ? [bike.o + bike.w / 2, l.o - l.w / 2] : [l.o + l.w / 2, bike.o - bike.w / 2];
        if (q - p > 1.6) garden(p + 0.1, q - 0.1, 15);
        else for (let s = a; s < b; s += 9) thing(s, (p + q) / 2, Math.round(s / 9) % 3 ? 6 : 2, 0.4);
      }
    } else if (bike) for (const sgn of [1, -1]) {
      const p = bike.w / 2 + 0.25;
      if (W - p > 1.1) garden(sgn > 0 ? p : -W, sgn > 0 ? W : -p, 17);
    }
    else if (W > 2.9) for (const sgn of [1, -1]) garden(sgn > 0 ? 1.7 : -W, sgn > 0 ? W : -1.7, 21);
    else for (let s = a, k = 0; s < b; s += 13, k++) thing(s, (k % 2 ? 1 : -1) * (W - 0.55), k % 3 === 1 ? 5 : 2, 0.6, k % 2 ? Math.PI : 0);
  }
  return all;
}

// ---------------------------------------------------------------- for the workers that build the pieces
/** Takes out of a piece of the map what belongs to cars, and puts in what furnish() has for it. c: as unpacked, more: { trees, stuff } or nothing. */
export function clear(c, ox, oz, more) {
  const in_ = (x, z, d) => depth(ox + x / 50, oz + z / 50) > d;
  const keep = (name, n, ok) => {
    const S = c.s[name];
    if (!S) return;
    const out = [];
    for (let k = 0; k < S.length; k += n) if (ok(S, k)) for (let q = 0; q < n; q++) out.push(S[k + q]);
    c.s[name] = S.constructor.from(out);
  };
  keep('cars', 4, (S, k) => !in_(S[k], S[k + 1], 0.5));
  keep('mark', 6, (S, k) => !in_((S[k] + S[k + 2]) / 2, (S[k + 1] + S[k + 3]) / 2, 0.5));
  keep('signals', 5, (S, k) => !in_(S[k], S[k + 1], QUIET));
  keep('stuff', 4, (S, k) => S[k + 3] !== 0 || !in_(S[k], S[k + 1], 0.5)); // scooters
  if (c.traffic) c.traffic = c.traffic.filter(([x, z]) => !in_(x, z, QUIET));
  for (const name of ['trees', 'stuff']) if (more?.[name].length) c.s[name] = Int16Array.from([...(c.s[name] || []), ...more[name]]);
}
