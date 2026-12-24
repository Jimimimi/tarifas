// The buildings one knows Thessaloniki by. Same table and same words as in famous.mjs, which adds these for that city.
import * as G from './geo.mjs';
import { archway, balcony, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, ARCHES, GLASS, LOUVRE, MARBLE, NEO, OFFICE, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, TILES, WHITE, circle, grow, palace, range, rect } from './site.mjs';

const BRICK = 0xb27a5c, RUBBLE = 0xc9b79c, LEAD = 0x8d9190, ROOF = 0xb4aca0;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);

/** Merlons round the top of a round tower. */
function battlements(S, x, z, r, y, { n, h = 1.5, w = 0.55, t = 0.7, col, o }) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.2832, b = ((k + w) / n) * 6.2832, at = (q, d) => [x + Math.cos(q) * d, z + Math.sin(q) * d];
    S.prism([at(a, r), at((a + b) / 2, r), at(b, r), at(b, r - t), at(a, r - t)], y, y + h, col, o);
  }
}
const far = (x, z, r, a, d = 0) => [x + Math.cos(a) * (r + d), z + Math.sin(a) * (r + d)];
/** A small opening in a round wall, looking out at angle a. */
function slit(S, x, z, r, a, y, { w = 0.5, h = 1.5, frame = 0xe4ddcd, dark = 0x2a2622 } = {}) {
  const F = S.face(far(x, z, r, a - w / r), far(x, z, r, a + w / r), [x, z]);
  F.box(F.L / 2 - w, F.L / 2 + w, -0.4, 0.07, y - 0.25, y + h + 0.3, frame, { flood: 0.7 });
  F.box(F.L / 2 - w * 0.55, F.L / 2 + w * 0.55, -0.4, 0.09, y, y + h, dark, { flood: 0.1 });
}

/** The White Tower, Ottoman, about 1535: 23 m across, pale weathered stone, a turret on its top. */
function whiteTower(S) {
  const [x, z] = [641.3, 652.2], R = 11.4, W = 0xe6decf, o = { pat: [ROUGH, 1.1, 0.5], flood: 0.95, lit: 0 };
  S.prism(circle(x, z, R + 0.75, 48), 0, 1.1, 0xc9c0ae, o);
  S.prism(circle(x, z, R + 0.35, 48), 1.1, 2.6, 0xd6cdbb, o);
  S.prism(circle(x, z, R, 48), 2.6, 24.6, W, o);
  S.prism(circle(x, z, R + 0.22, 48), 9.8, 10.15, 0xd8cfbd, o);
  // the parapet stands out on a row of brackets
  for (const [k, y] of [[0.25, 24], [0.5, 24.5]]) S.prism(circle(x, z, R + k, 48), y, y + 0.5, 0xd8cfbd, o);
  for (let k = 0; k < 56; k++) { const a = (k / 56) * 6.2832, F = S.face(far(x, z, R, a - 0.02), far(x, z, R, a + 0.02), [x, z]); F.box(0, F.L, -0.3, 0.75, 24.3, 25.3, 0xcfc5b2, o); }
  S.prism(circle(x, z, R + 0.8, 48), 25.3, 26.5, W, { ...o, roof: 0xc3b9a6, holes: [circle(x, z, R - 0.2, 48)] });
  S.prism(circle(x, z, R, 48), 24.6, 25.4, W, { ...o, roof: 0xc3b9a6 });
  battlements(S, x, z, R + 0.8, 26.5, { n: 34, h: 1.35, w: 0.6, t: 0.85, col: W, o });
  // the turret, with the flag
  S.prism(circle(x, z, 6.1, 32), 25.4, 31.4, W, { ...o, roof: 0xc3b9a6 });
  S.prism(circle(x, z, 6.4, 32), 31, 31.6, 0xd8cfbd, { ...o, roof: 0xc3b9a6 });
  battlements(S, x, z, 6.4, 31.6, { n: 20, h: 1.2, w: 0.6, col: W, o });
  for (let k = 0; k < 8; k++) slit(S, x, z, 6.1, k * 0.785 + 0.3, 27.6, { w: 0.35, h: 1.2 });
  flag(S.face([x - 1, z], [x + 1, z], [x, z + 3]), 1, 0, 31.4, 'gr', 7);
  // slits and small windows, floor by floor, more of them higher up
  for (const [y, n, turn, w, h] of [[5, 6, 0.4, 0.28, 1], [8, 9, 0.1, 0.3, 1.1], [12.2, 11, 0.45, 0.4, 1.3], [16.4, 12, 0.2, 0.45, 1.4], [20.4, 13, 0, 0.45, 1.3]])
    for (let k = 0; k < n; k++) slit(S, x, z, R, turn + (k / n) * 6.2832, y + ((k * 7) % 3) * 0.35, { w, h });
  // the door looks away from the sea, up some steps
  const a = -1.05, F = S.face(far(x, z, R + 0.35, a - 0.16), far(x, z, R + 0.35, a + 0.16), [x, z]);
  F.box(F.L / 2 - 1.7, F.L / 2 + 1.7, -1, 0.3, 0, 5.2, 0xe9e3d6, { flood: 0.9 });
  F.box(F.L / 2 - 1, F.L / 2 + 1, -1, 0.36, 0.7, 3.7, 0x4a3526);
  F.steps(F.L / 2 - 2, F.L / 2 + 2, 0.3, 4, 0xd9d2c2);
}

/** The Rotunda of Galerius, 306: a drum of brick six metres thick under a shallow tiled cone, and the only minaret left in town. */
function rotunda(S) {
  const [x, z] = [1020.9, -124.7], o = { pat: [ROUGH, 0.9, 0.35], flood: 0.7, lit: 0 }, wall = 0xb4967c;
  S.prism(circle(x, z, 18.6, 40), 0, 2.2, RUBBLE, o);
  S.prism(circle(x, z, 18.2, 40), 2.2, 15.2, wall, { ...o, roof: 0xa8674c });
  for (let k = 0; k < 8; k++) {
    // the bays: great round windows below, small ones higher up
    const a = 0.39 + k * 0.7854, F = S.face(far(x, z, 18.2, a - 0.13), far(x, z, 18.2, a + 0.13), [x, z]), m = F.L / 2;
    pane(F, m, 4, 4.5, 11.2, ARCHED, wall, { v: 0.1, flood: 0.7, lit: 0.3 });
    pane(F, m, 2.4, 11.8, 14.6, ARCHED, wall, { v: 0.1, flood: 0.7, lit: 0.3 });
  }
  for (const y of [4, 8.2, 12.4, 15]) S.prism(circle(x, z, 18.4, 40), y, y + 0.35, 0xd8c6a8, o);
  S.prism(circle(x, z, 18.7, 40), 15.2, 16, 0xa8674c, { ...o, shape: 6, rh: 0.7, roof: TILES });
  S.prism(circle(x, z, 15, 40), 15.2, 22.6, wall, o);
  for (const y of [18.4, 22]) S.prism(circle(x, z, 15.25, 40), y, y + 0.4, 0xd8c6a8, o);
  for (let k = 0; k < 16; k++) { const a = k * 0.3927, F = S.face(far(x, z, 15, a - 0.06), far(x, z, 15, a + 0.06), [x, z]); pane(F, F.L / 2, 1.5, 18.9, 21.8, ARCHED, wall, { v: 0.06, flood: 0.7, lit: 0.1 }); }
  S.prism(circle(x, z, 15.9, 40), 22.6, 29.2, 0x8f5a42, { shape: 6, rh: 6.3, roof: 0xb0654a, flood: 0.6 });
  // the sanctuary that made a church of it
  const E = S.face([1034.5, -111.5], [1040.8, -120.6], [x, z]);
  E.box(0, E.L, -4, 10, 0, 12.4, wall, { ...o, shape: 1, rh: 2.4, roof: TILES });
  S.prism(circle(1043.2, -109.4, 5.4, 20), 0, 10, wall, { pat: [ARCHED, 2.6, 8], from: 1.5, flood: 0.7 });
  S.prism(circle(1043.2, -109.4, 5.9, 20), 10, 12.2, 0x8f5a42, { shape: 6, rh: 1.9, roof: TILES });
  // the minaret
  const [mx, mz] = [1004.4, -136.5], M = 0xd9cdb6;
  S.prism(circle(mx, mz, 2.6, 8), 0, 7.6, RUBBLE, o), S.prism(circle(mx, mz, 2.2, 12), 7.6, 9, M, { shape: 6, rh: 1 });
  S.prism(circle(mx, mz, 1.5, 16), 7.6, 25, M, o), S.prism(circle(mx, mz, 1.85, 16), 24.2, 24.9, M, o);
  S.prism(circle(mx, mz, 2.35, 16), 24.9, 25.4, M, o), S.prism(circle(mx, mz, 2.3, 16), 25.4, 26.4, M, { pat: [SLOTS, 0.4, 1], from: 25.4, lit: 0, holes: [circle(mx, mz, 2.1, 16)] });
  S.prism(circle(mx, mz, 1.2, 16), 25, 31.6, M, o), S.prism(circle(mx, mz, 1.45, 16), 31.6, 35.4, 0x7c8184, { shape: 6, rh: 3.7, roof: 0x7c8184 });
}

/** The Arch of Galerius, 303, "Kamara": two piers with their marble pictures, a brick arch between them, and what is left of a third. */
function kamara(S) {
  const F = S.face([938.7, -5.3], [923.4, 15.1], [945, 20]), L = 25.6, m = 11.2, D = [-5.6, 0], o = { pat: [ROUGH, 0.8, 0.34], flood: 0.95, lit: 0 }, relief = 0xc9c0b0, brick = 0xa98d78;
  S.y = Math.min(S.H(941, -8.6), S.H(921, 8.6)) + 0.1;
  const pier = (u0, u1, top, stone = 6.4) => {
    F.box(u0 - 0.25, u1 + 0.25, D[0] - 0.25, D[1] + 0.25, 0, 1.3, 0xd6cfc0, { flood: 0.9 });
    F.box(u0, u1, ...D, 1.3, stone, relief, { flood: 0.9 });
    // four rows of figures between carved bands
    for (let k = 0; k < 4; k++) {
      const y = 1.5 + k * ((stone - 1.5) / 4), h = (stone - 1.5) / 4;
      F.box(u0 - 0.12, u1 + 0.12, D[0] - 0.12, D[1] + 0.12, y + h - 0.2, y + h, 0xded7c9, { flood: 0.9 });
      const n = Math.round((u1 - u0) / 0.42);
      for (let q = 0; q < n; q++) for (const [v0, v1] of [[D[1], D[1] + 0.09], [D[0] - 0.09, D[0]]]) {
        const u = u0 + 0.25 + ((u1 - u0 - 0.5) * (q + 0.5)) / n, t = 0.62 + 0.3 * G.rnd(q, k, u0 | 0), w = 0.1 + 0.05 * G.rnd(q, k, 7);
        F.box(u - w, u + w, v0, v1, y + 0.04, y + (h - 0.24) * t, 0xbdb3a2, { flood: 0.8 });
        F.box(u - w * 0.55, u + w * 0.55, v0, v1, y + (h - 0.24) * t, y + (h - 0.24) * t + 0.16, 0xc6bcab, { flood: 0.8 });
      }
    }
    F.box(u0, u1, ...D, stone, top, brick, o);
  };
  const half = 4.85, side = 2.4, w = 4.2;
  pier(m - half - w, m - half, 9.6), pier(m + half, m + half + w, 9.6);
  // the great arch, 9.7 m wide and 12.5 m high, under what remains of the wall over it
  archway(F, m, half, ...D, 7.6, 14, brick, { n: 14, ring: 0.9, o });
  F.box(m - half - w, m - half, ...D, 9.6, 14, brick, o), F.box(m + half, m + half + w, ...D, 9.6, 13.2, brick, o);
  F.box(m - half - w + 0.8, m + half + 2, D[0] + 0.5, D[1] - 0.5, 14, 14.7, 0x9d6a50, o);
  // the lower arch to the third pier
  const s = m + half + w + side;
  archway(F, s, side, ...D, 4.6, 8.6, brick, { n: 10, ring: 0.7, o });
  F.box(s + side, L + 1.4, ...D, 0, 8.6, brick, o), F.box(s + side, L + 1.4, D[0] - 0.05, D[1] + 0.05, 0, 1.6, 0xcfc6b6, { flood: 0.9 });
  for (const [a, b] of [[m - half - w, m - half], [m + half, m + half + w], [s + side, L + 1.4]]) S.block(F.quad(a, b, ...D));
}

// ---------------------------------------------------------------- Aristotelous
// The street runs from the sea to Egnatia. Ernest Hebrard drew it in 1918, after the fire: arcades along both sides, one cornice, and two quarter circles where it opens to the square.
const AXIS = [[-16, 23], [240, -345]], RUN = (() => { const [a, b] = AXIS, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
const across = ([x, z]) => (x - AXIS[0][0]) * -RUN[1] + (z - AXIS[0][1]) * RUN[0]; // metres to the right of the axis, going up from the sea
/** A wall that belongs to the avenue or the square, and not to a side street or a yard. */
const onAxis = (F) => { const m = F.at(F.L / 2, 0), d = across(m), side = -(F.n[0] * -RUN[1] + F.n[1] * RUN[0]) * Math.sign(d); return side > 0.45 && Math.abs(d) < 66; };

function hebrard({ wall = 0xf0e2c6, trim = 0xfaf5e9, sea = false, tone = 0xe7d6b6, name } = {}) {
  return (S, own) => {
    const b = own[0], ring = b.rings[0], A = 7.6, floors = Math.max(3, Math.min(6, (b.levels || 7) - 2)), H = 3.55, top = A + floors * H, bay = 4.3, sides = S.around(ring);
    const fronts = sides.filter((F) => F.L > 3.4 && (onAxis(F) || (sea && -(F.n[0] * RUN[0] + F.n[1] * RUN[1]) > 0.35)));
    S.settle(fronts.length ? fronts.map((F) => F.at(F.L / 2, 1)) : ring, 0.5);
    S.flood = 0.5;
    S.prism(ring, A, top, wall, { pat: [PUNCHED, 3.3, H], from: A, roof: ROOF, lit: 0.45 });
    S.prism(grow(ring, -3.6), 0, A, 0x3a3631, { pat: [GLASS, 2.4, 3.6], from: 0.2, lit: 0.95 });
    for (const F of sides) if (!fronts.includes(F)) F.box(0, F.L, -3.7, 0, 0, A, tone, { pat: [PUNCHED, 3.6, 3.7], from: 0.2, lit: 0.5 });
    for (const F of fronts) {
      const n = Math.max(1, Math.round(F.L / bay)), w = F.L / n, r = w / 2 - 0.62;
      F.box(0, F.L, -3.7, 0, A - 0.5, A, trim, { flood: 0.8 }); // the ceiling of the arcade
      F.box(0, F.L, -0.6, 0.16, A - 0.15, A + 0.25, trim);
      for (let k = 0; k <= n; k++) {
        const u0 = Math.max(0, w * k - 0.62), u1 = Math.min(F.L, w * k + 0.62);
        F.box(u0, u1, -0.95, 0.06, 0, A - 0.4, tone, { pat: [SLABS, 1.3, 0.62], flood: 0.7 });
        F.box(u0 - (k ? 0.08 : 0), u1 + (k < n ? 0.08 : 0), -1, 0.12, 4.9, 5.12, trim);
      }
      for (let k = 0; k < n; k++) {
        const u = w * (k + 0.5);
        archway(F, u, r, -0.9, 0, 5.1, A - 0.2, tone, { n: 8, ring: 0.25, o: { flood: 0.7 } });
        // the first floor has arches again, the ones above it pairs of windows, some with a balcony
        F.box(u - w / 2, u + w / 2, -0.3, 0.05, A, A + H, wall, { pat: [ARCHED, w / 2, H], from: A, lit: 0.6 });
        for (let f = 1; f < floors; f++) F.box(u - w / 2, u + w / 2, -0.3, 0.05, A + f * H, A + (f + 1) * H, wall, { pat: [f === floors - 1 ? ARCHED : NEO, w / 2, H], from: A + f * H, lit: 0.5 });
        if (n > 1) for (let f = 1; f < floors - 1; f += 1) if ((k + f) % 2) balcony(F, u - w * 0.42, u + w * 0.42, A + f * H + 0.1, { out: 0.8, col: trim });
      }
      for (let k = 0; k <= n; k++) F.box(Math.max(0, w * k - 0.28), Math.min(F.L, w * k + 0.28), 0, 0.17, A + 0.25, top - H - 0.1, trim);
      for (const f of [1, floors - 1]) F.box(0, F.L, -0.1, 0.26, A + f * H - 0.18, A + f * H + 0.1, trim);
    }
    S.prism(grow(ring, 0.12), top - 0.5, top, trim, { roof: ROOF });
    for (const F of fronts) F.box(-0.1, F.L + 0.1, -0.6, 1, top - 0.45, top - 0.1, trim), F.box(0, F.L, -0.3, 0.7, top - 0.95, top - 0.45, trim, { pat: [SLOTS, 0.7, 0.5], from: top - 0.95, lit: 0 }), F.box(0, F.L, -0.35, 0.05, top, top + 1.05, trim, { pat: [ARCHES, 0.45, 1], from: top + 0.05, lit: 0 });
    S.prism(grow(ring, -3.2), top, top + 3.2, wall, { pat: [PUNCHED, 3.4, 3.2], from: top, roof: ROOF, lit: 0.5 });
    if (name) { const F = fronts.reduce((a, f) => (Math.abs(f.L) > a.L ? f : a), fronts[0]); F.sign(name, F.L / 2, -0.2, top + 1.7, 1.5, 0xf6f1e4, { glow: 1, serif: 1 }); }
  };
}

// ---------------------------------------------------------------- churches
/** A long basilica: a high nave, lower aisles on both sides, tiled roofs. q: its four corners, the long sides first. */
function nave(S, q, { wall, aisle = 9, high = 15, low = 8.4, ridge = 4, tiles = TILES, band = 0xdccbb0 }) {
  const [a, b, c, d] = S.faces(q), W = b.L, o = { flood: 0.6, lit: 0.35 };
  S.prism(q, 0, low, wall, { pat: [ARCHED, 3.2, low - 1.2], from: 1.4, ...o, roof: tiles });
  S.prism(grow(q, 0.12), 0, 1.1, RUBBLE), S.prism(grow(q, 0.1), low - 0.4, low, band);
  const N = a.quad(0, a.L, -W + aisle, -aisle);
  for (const F of [a, c]) S.prism(F.quad(-0.3, F.L + 0.3, -aisle, 0.5), low, low + 2.6, wall, { shape: 3, rh: 2.4, dir: (F.along() + 90) % 360, roof: tiles });
  S.prism(N, low, high, wall, { pat: [ARCHED, 2.7, high - low - 2.6], from: low + 2.5, ...o });
  S.prism(grow(N, 0.55), high, high + ridge, band, { shape: 1, rh: ridge - 0.3, roof: tiles });
  return { a, b, c, d, N };
}
/** Saint Demetrius, rebuilt after the fire of 1917: five aisles, brick and stone in stripes, two low towers on the front. */
function demetrius(S, own) {
  const q = [[575, -756.3], [560.4, -733.1], [604.3, -705.4], [619.3, -729]], wall = 0xcf9f7d;
  const { a, b, c, d } = nave(S, [q[1], q[2], q[3], q[0]], { wall, aisle: 8.6, high: 17.4, low: 9.4, ridge: 4.4 });
  for (const F of [a, b, c, d]) for (let y = 1.6; y < 9; y += 1.5) F.box(0, F.L, -0.1, 0.05, y, y + 0.28, 0xe6d5b9);
  // the transept and the apse
  const C = mean(q), E = b, m = E.L / 2;
  a.box(a.L - 12, a.L - 3, -a.S.face(q[1], q[0], C).L - 2.5, 2.5, 0, 14.6, wall, { pat: [ARCHED, 3, 9], from: 3, flood: 0.6, shape: 1, rh: 3, roof: TILES });
  const [ax, az] = E.at(m, 0.6);
  S.prism(circle(ax, az, 5.4, 20), 0, 11.6, wall, { pat: [ARCHED, 1.7, 5], from: 4.6, flood: 0.7 }), S.prism(circle(ax, az, 5.8, 20), 11.6, 14.4, TILES, { shape: 6, rh: 2.6, roof: TILES });
  // the front: two towers, a gable with five arches between them
  for (const u of [5, d.L - 5]) {
    const t = d.quad(u - 3.3, u + 3.3, -6, 0.7);
    S.prism(t, 0, 17.6, wall, { pat: [ARCHED, 2.2, 4.4], from: 9, flood: 0.65, lit: 0.1 });
    for (const y of [4, 8.6, 13, 17.3]) S.prism(grow(t, 0.15), y, y + 0.4, 0xe6d5b9);
    S.prism(grow(t, 0.5), 17.6, 20.4, TILES, { shape: 6, rh: 2.6, roof: TILES });
  }
  const mid = d.L / 2;
  for (let k = -2; k <= 2; k++) pane(d, mid + k * 2.6, 2.4, 10.4, 15.4, ARCHED, wall, { v: -0.0, lit: 0.6 });
  d.box(9, d.L - 9, 0, 3.4, 0, 6.2, wall, { pat: [ARCADE, 3.6, 6], from: 0, shape: 3, rh: 1.2, dir: (d.along() + 90) % 360, roof: TILES, lit: 0.6 });
}
/** The Holy Wisdom, 8th century: a heavy cube of ochre plaster under a wide low dome. */
function sophia(S, own) {
  const ring = own[0].rings[0], wall = 0xdcb98a, c = [525.5, -65.5], q = rect([[516.1, -91.5], [544.1, -73.4], [525.1, -44], [497.3, -63.4]]), o = { flood: 0.6, lit: 0.3 };
  S.prism(ring, 0, 9.6, wall, { pat: [ARCHED, 3.4, 4.6], from: 0.4, roof: LEAD, ...o }), S.prism(grow(ring, 0.25), 9.4, 9.9, 0xe9d3ad, { roof: LEAD }), S.prism(grow(ring, 0.12), 0, 0.9, RUBBLE);
  // the arms of the cross, and the drum, square with its corners off
  const F = S.face(q[0], q[1], c), G2 = S.face(q[1], q[2], c), u = F.L / 2, v = -G2.L / 2;
  for (const [a, b, d, e] of [[u - 6, u + 6, v - 13.5, v + 13.5], [u - 14, u + 14, v - 6, v + 6]]) F.box(a, b, d, e, 9.6, 14.6, wall, { pat: [ARCHED, 2.6, 4.4], from: 9.9, shape: 4, rh: 1.6, dir: (F.along() + (b - a > 20 ? 90 : 0)) % 360, roof: LEAD, ...o });
  const [x, z] = F.at(u, v);
  F.box(u - 7.3, u + 7.3, v - 7.3, v + 7.3, 11, 16.4, wall, { pat: [ARCHED, 2.4, 2.4], from: 13.8, roof: LEAD, ...o });
  S.prism(circle(x, z, 6.9, 28), 16.4, 18.4, wall, { pat: [ARCHED, 1.8, 1.9], from: 16.5, ...o }), S.prism(circle(x, z, 7.2, 28), 18.4, 23.2, LEAD, { shape: 5, rh: 4.7, roof: LEAD });
  S.prism(circle(x, z, 0.12, 6), 23, 25, 0xc9a640), S.prism(circle(x, z, 0.35, 8), 23, 23.5, 0xc9a640);
  // the porch along the west front, with its arches
  const W = S.face([497.3, -63.4], [516.1, -91.5], c);
  W.box(1, W.L - 1, 0, 3.6, 0, 5.6, wall, { pat: [ARCADE, 3.6, 5.4], from: 0, shape: 3, rh: 0.9, dir: (W.along() + 90) % 360, roof: TILES, lit: 0.5 });
}
/** Our Lady "not made by hands", 5th century: one of the oldest basilicas there are. */
function acheiropoietos(S) {
  const q = [[574.6, -310.6], [612.5, -284.3], [630.4, -310.1], [592.6, -336.3]];
  const { b } = nave(S, q, { wall: 0xc99a78, aisle: 8, high: 14, low: 8, ridge: 3.6 }), [x, z] = b.at(b.L / 2, 0.3);
  S.prism(circle(x, z, 5.2, 18), 0, 9.6, 0xc99a78, { pat: [ARCHED, 2.6, 6], from: 2.4, flood: 0.6 }), S.prism(circle(x, z, 5.6, 18), 9.6, 12, TILES, { shape: 6, rh: 2.2, roof: TILES });
}
/** The cathedral by the sea front, by Ziller and Paeonidis, 1914: cream plaster, a cross with a dome, two bell towers. */
function gregory(S) {
  const c = [276.5, 143.5], F = S.face([260.1, 138.1], [281.8, 159.7], c), d = 29, wall = 0xf3dca8, m = F.L / 2, o = { flood: 0.6, lit: 0.3 }, y = 10.4;
  F.box(0, F.L, -d + 13, 0, 0, y, wall, { pat: [ARCHED, 3.1, 7.6], from: 1.6, roof: LEAD, ...o }), F.box(3, F.L - 3, -d + 8, 0.6, 0, y, wall, { pat: [ARCHED, 3.1, 7.6], from: 1.6, roof: LEAD, ...o });
  const v = -10.5, [x, z] = F.at(m, v);
  for (const t of [0, 1]) F.box(...(t ? [m - 5, m + 5, -d + 9, 1.6] : [0.5, F.L - 0.5, v - 5, v + 5]), 0, 15.4, wall, { pat: [ARCHED, 3.2, 10], from: 4.6, shape: 1, rh: 2.6, dir: (F.along() + (t ? 0 : 90)) % 360, roof: LEAD, ...o });
  S.prism(circle(x, z, 6, 24), 12, 19.6, wall, { pat: [ARCHED, 2.35, 5.4], from: 13.8, ...o }), S.prism(circle(x, z, 6.4, 24), 19.4, 19.9, WHITE), S.prism(circle(x, z, 6.2, 24), 19.9, 25.6, LEAD, { shape: 5, rh: 5.5, roof: LEAD }), S.prism(circle(x, z, 0.1, 6), 25.4, 27.6, 0xc9a640);
  const [ax, az] = F.at(m, -d + 9);
  S.prism(circle(ax, az, 4.2, 18), 0, 9.6, wall, { pat: [ARCHED, 2.6, 6], from: 3, ...o }), S.prism(circle(ax, az, 4.5, 18), 9.6, 12.6, LEAD, { shape: 5, rh: 2.8, roof: LEAD });
  for (const u of [2.6, F.L - 2.6]) {
    const t = F.quad(u - 2.6, u + 2.6, -4.6, 0.6);
    S.prism(t, 0, 19.4, wall, { pat: [ARCHED, 2.6, 5.2], from: 14, ...o });
    for (const h of [10.2, 14, 19.2]) S.prism(grow(t, 0.3), h, h + 0.45, WHITE);
    S.prism(circle(...F.at(u, -2), 2.3, 12), 19.6, 23, LEAD, { shape: 5, rh: 3, roof: LEAD });
  }
}
/** The Alaca Imaret, 1484: two domes in a row, five small ones over the porch. */
function imaret(S, own) {
  const ring = own[0].rings[0], wall = 0xcdb592, q = rect(ring), F = S.face(q[0], q[1], mean(q)), o = { pat: [ROUGH, 1, 0.4], flood: 0.6, lit: 0.1 };
  S.prism(ring, 0, 8.4, wall, { ...o, roof: LEAD });
  const W = S.face(q[1], q[2], mean(q)).L;
  for (const u of [F.L * 0.3, F.L * 0.68]) { const [x, z] = F.at(u, -W / 2); S.prism(circle(x, z, 6, 8), 8.4, 11, wall, { ...o }), S.prism(circle(x, z, 5.8, 24), 11, 15.6, LEAD, { shape: 5, rh: 4.5, roof: LEAD }); }
}
/** Six lead domes over the cloth market, 1460; and the like. */
function domes(nx, nz, r, { wall = 0xcbb08c, h = 6.5, rise = 2.6, pat = [ROUGH, 1, 0.4] } = {}) {
  return (S, own) => {
    const ring = own[0].rings[0], q = rect(ring), F = S.face(q[0], q[1], mean(q)), W = S.face(q[1], q[2], mean(q)).L;
    S.prism(ring, 0, h, wall, { pat, flood: 0.5, lit: 0.4, roof: LEAD }), S.prism(grow(ring, 0.25), h - 0.3, h + 0.15, 0xdccbb0, { roof: LEAD });
    for (const F of S.around(ring)) if (F.L > 7) for (let k = 0, n = Math.round(F.L / 4.2); k < n; k++) pane(F, (F.L * (k + 0.5)) / n, 3.2, 0.2, 4.3, ARCADE, wall);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const [x, z] = F.at((F.L * (i + 0.5)) / nx, (-W * (j + 0.5)) / nz); S.prism(circle(x, z, r + 0.3, 8), h, h + 1.2, wall), S.prism(circle(x, z, r, 20), h + 1.2, h + 1.2 + rise, LEAD, { shape: 5, rh: rise - 0.05, roof: LEAD }); }
  };
}

// ---------------------------------------------------------------- the modern city
/** The telephone company's tower at the fair, 1970: a shaft of concrete, and a restaurant that turns once an hour. */
function ote(S) {
  const [x, z] = [1163.4, 661.8], C = 0xe9e6de, o = { flood: 0.7 }, disc = (r, y0, y1, col, more) => S.prism(circle(x, z, r, 36), y0, y1, col, { ...o, ...more });
  disc(8, 0, 4.4, 0x2f3a42, { pat: [GLASS, 1.6, 4.4], lit: 0.7 }), disc(9.6, 4.4, 5.2, C);
  for (let k = 0; k < 6; k++) { const a = k * 1.0472, F = S.face(far(x, z, 3, a - 0.2), far(x, z, 3, a + 0.2), [x, z]); F.box(F.L / 2 - 0.45, F.L / 2 + 0.45, -1, 4.6, 0, 26, C, { shape: 0, flood: 0.7 }), F.box(F.L / 2 - 0.45, F.L / 2 + 0.45, -1, 2.4, 26, 44, C, { flood: 0.7 }); }
  disc(3.5, 5, 62, C, { pat: [SLABS, 30, 3] });
  for (const [y, r] of [[27, 7.4], [32.4, 7.4]]) disc(r, y, y + 0.7, C), disc(r - 0.5, y + 0.7, y + 3.4, 0x2f3a42, { pat: [GLASS, 1.4, 2.8], lit: 0.6 }), disc(r, y + 3.4, y + 4.4, C);
  for (const [r, a, b] of [[6, 41, 42.2], [8.5, 42.2, 43.4], [11, 43.4, 44.8]]) disc(r, a, b, C);
  disc(11.2, 44.8, 48.4, 0x26323b, { pat: [GLASS, 1.7, 3.6], lit: 0.95 }), disc(11.8, 48.4, 50, C), disc(9.6, 50, 53, 0x26323b, { pat: [GLASS, 1.7, 3], lit: 0.8 }), disc(10.2, 53, 54.2, C, { roof: ROOF });
  disc(5.4, 54.2, 57.6, C, { pat: [LOUVRE, 4, 0.6] }), disc(5.9, 57.6, 58.4, C);
  for (const [r, a, b, c] of [[1.3, 62, 66, 0xd9d6ce], [0.75, 66, 70, 0xc8402f], [0.6, 70, 73, 0xf0eee8], [0.4, 73, 76, 0xc8402f]]) disc(r, a, b, c, { flood: 1 });
}
/** The Alexandreio sports hall, 1966. */
function melathron(S, own) {
  const [x, z] = [1399, 591.4], C = 0xeae6dc;
  S.prism(circle(x, z, 36.5, 48), 0, 5, 0x39434a, { pat: [GLASS, 2.6, 5], lit: 0.7 }), S.prism(circle(x, z, 40.4, 48), 5, 6.4, C, { flood: 0.6 });
  S.prism(circle(x, z, 39.6, 48), 6.4, 13.2, C, { pat: [LOUVRE, 5.2, 0.9], flood: 0.5 }), S.prism(circle(x, z, 40.6, 48), 13.2, 19, C, { shape: 6, rh: 4.4, roof: 0xd9d6cd, flood: 0.5 });
  for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832, F = S.face(far(x, z, 40, a - 0.01), far(x, z, 40, a + 0.01), [x, z]); F.box(F.L / 2 - 0.4, F.L / 2 + 0.4, -1.4, 1, 0, 14.6, WHITE, { flood: 0.6 }); }
}
/** The concert hall on the new sea front, 2000: red brick and arches, as in the old churches of the town. */
function megaro(S, own) {
  const ring = own[0].rings[0], brick = 0xa8583f, F = S.face([654.8, 3788.9], [553.7, 3822.7], mean(ring)), B = S.face([539.3, 3780], [640.1, 3745.3], mean(ring)), W = S.face([553.7, 3822.7], [539.3, 3780], mean(ring));
  S.prism(ring, 0, 15.6, brick, { pat: [ARCHED, 5, 6.2], from: 3, roof: ROOF, flood: 0.5, lit: 0.5 }), S.prism(grow(ring, 0.3), 15.4, 16.2, 0xe2cfae, { roof: ROOF }), S.prism(grow(ring, 0.2), 0, 1.4, 0xd8c8a8);
  for (const E of [F, B, W]) for (let y = 3; y < 15; y += 2.4) E.box(0, E.L, -0.1, 0.06, y, y + 0.22, 0xdcc3a0);
  for (const E of [F, B]) E.box(2, E.L - 2, -0.2, 4, 0, 6.6, brick, { pat: [ARCADE, 4.6, 6.4], from: 0, roof: 0xc9b998, lit: 0.9 }), E.box(1.8, E.L - 1.8, -0.2, 4.3, 6.6, 7.2, 0xe2cfae);
  F.box(22, 62, -34, -8, 16, 25.5, brick, { pat: [ARCHED, 5, 7], from: 17, flood: 0.5, roof: ROOF }), F.box(21.6, 62.4, -34.4, -7.6, 25.5, 26.4, 0xe2cfae, { roof: ROOF });
  F.sign('ΜΕΓΑΡΟ ΜΟΥΣΙΚΗΣ ΘΕΣΣΑΛΟΝΙΚΗΣ', F.L / 2, 0.1, 13.6, 1.5, 0xf3e8d0, { glow: 0.9 });
}
/** Its second house, by Arata Isozaki, 2010: a box of stone on a box of glass. */
function isozaki(S, own) {
  const ring = own[0].rings[0];
  S.prism(grow(ring, -1.6), 0, 7, 0x2b3a42, { pat: [GLASS, 2.2, 3.5], lit: 0.9 }), S.prism(ring, 7, 19, 0xe8e2d3, { pat: [SLABS, 1.8, 1.2], roof: ROOF, flood: 0.5 });
  const F = S.face(ring[0], ring[1], mean(ring));
  F.box(3, F.L - 3, -0.2, 0.1, 9, 17, 0x2b3a42, { pat: [GLASS, 2.2, 4], lit: 0.9 });
}
/** The State Theatre by the White Tower, 1962. */
function theatre(S, own) {
  const ring = own[0].rings[0], W = 0xe9dfc9;
  S.prism(ring, 0, 11.6, W, { pat: [SLABS, 2.6, 1.3], roof: ROOF, flood: 0.5 }), S.prism(grow(ring, 0.5), 11.4, 12.3, WHITE, { roof: ROOF });
  const F = S.face([735.9, 640.6], [790.1, 640.7], mean(ring)), E = S.face([737.2, 608.3], [771.9, 609.6], mean(ring));
  for (const K of [F, E]) K.box(1.5, K.L - 1.5, -0.3, 0.1, 0.4, 10.2, 0x2c3840, { pat: [GLASS, 2.1, 4.9], lit: 0.95 }), K.fins(1.5, K.L - 1.5, Math.round(K.L / 4.2), 0.5, 0, 1.3, 0, 11.4, WHITE, { flood: 0.7 });
  F.box(16, 44, -28, -9, 12.3, 24, W, { pat: [SLABS, 2.6, 1.3], roof: ROOF, flood: 0.4 });
  F.sign('ΚΡΑΤΙΚΟ ΘΕΑΤΡΟ ΒΟΡΕΙΟΥ ΕΛΛΑΔΟΣ', F.L / 2, 1.4, 10.8, 0.85, 0x5a4c36, { glow: 0.7 });
}
/** The Royal Theatre, 1940, with its white wings. */
function royal(S, own) {
  const ring = own[0].rings[0], W = 0xf2eee3;
  S.prism(ring, 0, 9.4, W, { pat: [NEO, 3.8, 8.4], from: 1, roof: ROOF, flood: 0.6 }), S.prism(grow(ring, 0.6), 9.2, 10, WHITE, { roof: ROOF });
  const F = S.face([739.7, 734.3], [772.3, 764.5], mean(ring)), K = S.face([707.7, 768.5], [739.7, 734.3], mean(ring));
  K.box(8, K.L - 8, -20, -4, 10, 17, W, { roof: ROOF, flood: 0.5, pat: [SLABS, 3, 1.4] });
  for (const E of [F, K]) E.columns(range(4, E.L - 4, Math.round(E.L / 4.2)), 0.9, 0.42, 0, 8.8, MARBLE), E.box(2.6, E.L - 2.6, 0, 1.6, 8.8, 9.9, WHITE);
}
/** The YMCA, 1934: round corners, arches and a tower, half Byzantine and half Californian. */
function ymca(S, own) {
  const ring = own[0].rings[0], wall = 0xead2a4, trim = 0xf7efdc;
  S.prism(ring, 0, 5, 0xdcc49a, { pat: [ARCADE, 4.2, 5], from: 0, lit: 0.6 }), S.prism(grow(ring, 0.2), 4.8, 5.2, trim);
  S.prism(ring, 5, 16.4, wall, { pat: [ARCHED, 3.2, 3.8], from: 5.2, roof: TILES, flood: 0.5 }), S.prism(grow(ring, 0.8), 16.2, 16.8, trim, { roof: TILES });
  const T = S.face([935, 608.4], [947.5, 620.8], mean(ring)), [x, z] = T.at(T.L / 2, -7);
  S.prism(circle(x, z, 6.4, 8), 16.8, 22.4, wall, { pat: [ARCHED, 2.4, 4.6], from: 17.4, flood: 0.7 }), S.prism(circle(x, z, 7, 8), 22.4, 26, TILES, { shape: 6, rh: 3.4, roof: TILES });
  T.sign('ΧΑΝΘ', T.L / 2, 0.1, 15.2, 1.2, 0x5a4326, { glow: 0.9, serif: 1 });
}
/** The law courts on the way to the station: rows of concrete tubs round five yards. */
function courts(S, own) {
  const [ring, ...holes] = own[0].rings, W = 0xdcd6c8;
  S.prism(grow(ring, -1.2), 0, 21, 0x2e383f, { pat: [OFFICE, 2.4, 3.6], from: 0.2, roof: ROOF, holes, lit: 0.4 });
  for (let f = 1; f <= 5; f++) S.prism(ring, f * 3.6 - 0.5, f * 3.6 + 0.95, W, { roof: ROOF, holes, flood: 0.35 });
  S.prism(grow(ring, 0.3), 20.8, 22.4, W, { roof: ROOF, holes, flood: 0.4 });
  for (const F of S.around(ring)) if (F.L > 12) F.fins(0.4, F.L - 0.4, Math.round(F.L / 7.2), 0.8, -1.2, 0.15, 0, 21, W);
}
/** The tower at the corner of the eastern walls, 15th century. */
function trigonion(S) {
  const [x, z] = [1635.7, -941.4], o = { pat: [ROUGH, 1.1, 0.5], flood: 0.8, lit: 0 }, W = 0xd2c3a6;
  S.prism(circle(x, z, 12, 40), 0, 4, 0xc4b498, o), S.prism(circle(x, z, 11.5, 40), 4, 19.4, W, o), S.prism(circle(x, z, 11.8, 40), 11, 11.5, 0xdccdb0, o);
  S.prism(circle(x, z, 12, 40), 19.4, 20.8, W, { ...o, roof: 0xb7a98d, holes: [circle(x, z, 11, 40)] }), S.prism(circle(x, z, 11.2, 40), 19.2, 19.7, W, { ...o, roof: 0xb7a98d });
  battlements(S, x, z, 12, 20.8, { n: 30, h: 1.5, col: W, o });
  for (let k = 0; k < 9; k++) slit(S, x, z, 11.5, k * 0.7 + 0.2, 13.4, { w: 0.4, h: 1.1 });
}

// ---------------------------------------------------------------- houses
/** Where Ataturk was born: three floors of pink plaster with a room that hangs over the street. */
function kemal(S, own) {
  const ring = own[0].rings[0], wall = 0xe39a86, q = rect(ring), F = S.face([1144.6, -385.9], [1149.5, -399.8], mean(ring)), wood = 0x6d3b2a;
  S.prism(ring, 0, 3.2, 0xd98d79, { pat: [PUNCHED, 2.4, 3], from: 0.4 }), S.prism(ring, 3.2, 9.4, wall, { pat: [SHUTTERS, 2.1, 3.1], from: 3.2 });
  S.prism(grow(ring, 0.9), 9.3, 9.6, wood), S.prism(grow(rect(ring), 0.9), 9.6, 12, wood, { shape: 2, rh: 2.2, roof: TILES });
  F.box(F.L * 0.3, F.L * 0.72, 0, 1.2, 3.1, 9.3, wall, { pat: [SHUTTERS, 2, 3.1], from: 3.2 }), F.box(F.L * 0.3 - 0.1, F.L * 0.72 + 0.1, 0, 1.3, 2.95, 3.15, wood);
}
/** The villas that the rich of 1900 built along the road to the east. */
const villa = ({ wall, trim = WHITE, h = 12, floors = 3, roof = TILES, tower, pat = NEO, peak = 4 }) => (S, own) => {
  const ring = own[0].rings[0], H = (h - 1.4) / floors, q = rect(ring);
  S.prism(grow(ring, 0.15), 0, 1.4, 0xb8b1a2), S.prism(ring, 1.4, h, wall, { pat: [pat, 2.9, H], from: 1.4, flood: 0.55, roof: ROOF });
  for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.15), 1.4 + f * H - 0.16, 1.4 + f * H + 0.14, trim);
  S.prism(grow(ring, 0.7), h - 0.4, h + 0.15, trim, { roof: ROOF }), S.prism(grow(q, -0.6), h + 0.1, h + 0.1 + peak, 0x5d4a3c, { shape: 2, rh: peak - 0.15, roof });
  for (const F of S.around(ring)) if (F.L > 4) for (const [a, b] of [[-0.1, 0.55], [F.L - 0.55, F.L + 0.1]]) F.box(a, b, -0.4, 0.16, 1.4, h - 0.4, trim);
  const F = S.around(ring).reduce((a, f) => (f.L > a.L ? f : a)), m = F.L / 2;
  F.box(m - 2.6, m + 2.6, 0, 2.4, 0, 1.4, 0xd9d2c2), F.columns([m - 2.1, m + 2.1], 2, 0.24, 1.4, 1.4 + H - 0.3, trim, 10), balcony(F, m - 2.6, m + 2.6, 1.4 + H, { stone: true, out: 2.5, col: trim }), F.box(m - 1, m + 1, 0, 0.1, 1.4, 4.4, 0x4a3324);
  if (tower) {
    const [x, z] = tower.at;
    S.prism(circle(x, z, tower.r, tower.n || 8), 0, h + 3.4, wall, { pat: [ARCHED, 2, H], from: 1.4, flood: 0.55 }), S.prism(circle(x, z, tower.r + 0.35, tower.n || 8), h + 3.2, h + 3.7, trim);
    S.prism(circle(x, z, tower.r, 16), h + 3.7, h + 3.7 + tower.rise, tower.col, { shape: tower.shape ?? 5, rh: tower.rise - 0.05, roof: tower.col }), S.prism(circle(x, z, 0.12, 6), h + 3.6 + tower.rise, h + 5.6 + tower.rise, 0x6b6a5f);
  }
};
const customs = (S, own) => {
  const ring = own[0].rings[0];
  palace(S, ring, { h: 13, floors: 3, wall: 0xf1e3bd, bay: 4, cornice: 0.8 });
};

const W = [0xf0e2c6, 0xf4ead4, 0xecdcbc, 0xf2dfbe], front = (ids, k = 0) => ids.map((id, i) => ['Αριστοτέλους', [id], hebrard({ wall: W[(i + k) % 4] })]);
/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const SALONICA = [
  ['Λευκός Πύργος', [], whiteTower, circle(641.3, 652.2, 11.4, 24)],
  ['Ροτόντα', ['w59559434'], rotunda],
  ['Καμάρα', [], kamara, [[941.1, -8.6], [936.3, -12.1], [920.9, 8.6], [925.8, 12.2]]],
  ['Electra Palace', ['w144215746'], hebrard({ sea: true, name: 'ELECTRA PALACE' })],
  ['Ολύμπιον', ['w26751274'], hebrard({ sea: true, name: 'ΟΛΥΜΠΙΟΝ' })],
  ...front(['w26751269', 'w1571866963', 'w26753945', 'w26753947', 'w26753948', 'w756637952', 'w55063742', 'w55063741', 'w27716091', 'w55063749', 'w27715739', 'w27715716', 'w27715712', 'w27715710']),
  ...front(['w26753898', 'w26753900', 'w1315390445', 'w973954140', 'w973954139', 'w26636228', 'w26636230', 'w973942648', 'w973942644', 'w973942647', 'w138721548', 'w973942640'], 1),
  ...front(['w37080247', 'w37080246', 'w37080245', 'w41461582', 'w26751273', 'w26751272', 'w972553254', 'w26751270', 'w26751271'], 2),
  ['Άγιος Δημήτριος', ['w27406327'], demetrius],
  ['Αγία Σοφία', ['w27715355'], sophia],
  ['Αχειροποίητος', ['w32624145'], acheiropoietos],
  ['Μητρόπολη', ['w758679375'], gregory],
  ['Αλατζά Ιμαρέτ', ['w158773003'], imaret],
  ['Μπεζεστένι', ['w23189946'], domes(3, 2, 3.6)],
  ['Πύργος ΟΤΕ', ['w59717047'], ote],
  ['Αλεξάνδρειο', ['w14789800'], melathron],
  ['Μέγαρο Μουσικής', ['w19954785'], megaro],
  ['Μέγαρο Μουσικής Μ2', ['w545567508'], isozaki],
  ['Κρατικό Θέατρο', ['w19790720'], theatre],
  ['Βασιλικό Θέατρο', ['w19855083'], royal],
  ['ΧΑΝΘ', ['w424636826'], ymca],
  ['Δικαστήρια', ['r13084944'], courts],
  ['Τριγώνιο', ['w19804199'], trigonion],
  ['Σπίτι του Κεμάλ', ['w132618910'], kemal],
  ['Casa Bianca', ['w195271899'], villa({ wall: 0xf3ead6, h: 12.6, tower: { at: [1258, 3960], r: 2.6, rise: 3.4, col: 0x8a4a3a, shape: 6, n: 4 } })],
  ['Βίλα Αλλατίνι', ['w223434666'], villa({ wall: 0xb4573f, trim: 0xe8d6b4, h: 14.6, roof: 0x6f7478, peak: 3.4 })],
  ['Βίλα Μορδώχ', ['w195271328'], villa({ wall: 0xe9d3a6, h: 12.4, tower: { at: [1146.4, 3692.3], r: 2.8, rise: 4.2, col: 0x7d5a4a } })],
  ['Βίλα Καπαντζή', ['w27445351'], villa({ wall: 0xd98f6a, h: 12.2, trim: 0xf4e6cc })],
  ['Βίλα Μοδιάνο', ['w223427552'], villa({ wall: 0xe5c98f, h: 12.8, trim: WHITE })],
  ['Τελωνείο', ['w972816983'], customs],
];
