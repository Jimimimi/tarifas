// The buildings one knows Serres by. Same table and same words as in famous.mjs, which adds these for that city.
// Measures: the mosques, the Bezesteni, the old cathedral and the tower are as published; what nobody has measured follows its outline on the map.
import * as G from './geo.mjs';
import { archway, balcony, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, GLASS, MARBLE, NEO, OFFICE, PUNCHED, ROUGH, SLABS, TILES, WHITE, circle, doorway, grow, palace, portico, range, rect } from './site.mjs';

const BRICK = 0xb27a5c, RUBBLE = 0xc4b294, STONE = 0xd2c19c, LEAD = 0x8d9190, ROOF = 0xb4aca0, WORN = 0xa39a88;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const far = (x, z, r, a) => [x + Math.cos(a) * r, z + Math.sin(a) * r];
const old = { pat: [ROUGH, 1, 0.4], flood: 0.7, lit: 0 };

/** Courses of brick between the stone, as the Byzantines built here and the Ottomans after them. */
function courses(S, ring, y0, y1, step = 1.15, col = BRICK, out = 0.04) {
  for (let y = y0 + step; y < y1 - 0.3; y += step) S.prism(grow(ring, out), y, y + 0.2, col, { flood: 0.6 });
}
/** A dome on its drum of eight sides. */
function dome(S, x, z, r, y, { drum = 1.4, rise = r * 0.8, wall = STONE, roof = LEAD, turn = 0, pat } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn), oct = circle(0, 0, r + 0.55, 8).map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]);
  S.prism(oct, y, y + drum, wall, { ...old, ...(pat && { pat, from: y + 0.2, lit: 0.2 }), roof }), S.prism(grow(oct, 0.18), y + drum - 0.22, y + drum, 0xe0d2b2, { roof });
  S.prism(circle(x, z, r, 28), y + drum, y + drum + rise, roof, { shape: 5, rh: rise - 0.05, roof, flood: 0.7 });
}

/** The covered market, about 1493: 31 by 21 metres, six domes under tiles, a door in the middle of every side. The museum since 1970. */
function bezesteni(S, own) {
  const q = rect(own[0].rings[0]), F = S.face(q[0], q[1], mean(q)), W = S.face(q[1], q[2], mean(q)).L, h = 7.4;
  S.prism(q, 0, h, STONE, { ...old, roof: TILES }), S.prism(grow(q, 0.15), 0, 0.7, RUBBLE, old), courses(S, q, 0.7, h);
  for (const [d, y] of [[0.15, h - 0.4], [0.32, h - 0.2]]) S.prism(grow(q, d), y, y + 0.22, BRICK, { roof: TILES, flood: 0.6 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) dome(S, ...F.at((F.L * (i + 0.5)) / 3, (-W * (j + 0.5)) / 2), 4.1, h, { drum: 1.3, rise: 2.9, roof: 0xb0664a, turn: 0.39 + Math.atan2(F.d[1], F.d[0]) });
  for (const E of S.faces(q)) {
    const m = E.L / 2;
    E.box(m - 2.1, m + 2.1, -0.3, 0.35, 0, 5.2, 0xdccba6, { flood: 0.8 }), pane(E, m, 2.6, 0.1, 4.2, ARCHED, 0x5a4634, { v: 0.36, lit: 0.6 });
    for (let k = 0, n = Math.round(E.L / 5.2); k < n; k++) { const u = (E.L * (k + 0.5)) / n; if (Math.abs(u - m) > 2.6) pane(E, u, 1.1, 4.6, 6.4, ARCHED, STONE, { v: 0.06, lit: 0.7 }); }
  }
}

/** Five arches on marble columns, with a small dome over each. y: where the arches begin, top: of the wall. */
function porch(S, F, u0, u1, depth, { spring, top, mid = 0, wall = STONE, roof = LEAD, rise = 1.5 }) {
  const n = 5, extra = mid, w = (u1 - u0 - extra) / n, at = [u0];
  for (let k = 0; k < n; k++) at.push(at[k] + w + (k === 2 ? extra : 0));
  F.box(u0, u1, -depth, 0.3, 0, 0.35, 0xcfc4ac, { flood: 0.6 });
  for (let k = 0; k < n; k++) {
    const m = (at[k] + at[k + 1]) / 2, r = (at[k + 1] - at[k]) / 2 - 0.38, up = Math.min(spring, top - r - 0.6);
    archway(F, m, r, -0.75, 0, up, top, wall, { n: 10, ring: 0.35, o: old });
    F.box(at[k] - 0.1, at[k] + 0.4, -0.75, 0, up, top, wall, old), F.box(at[k + 1] - 0.4, at[k + 1] + 0.1, -0.75, 0, up, top, wall, old);
    dome(S, ...F.at(m, -depth / 2), Math.min(r, depth / 2 - 0.3), top + 0.2, { drum: k === 2 ? 1 : 0.5, rise: k === 2 ? rise * 1.3 : rise, wall, roof });
  }
  F.columns(at.slice(1, -1), -0.38, 0.27, 0.35, Math.min(spring, top - w / 2) + 0.05, MARBLE, 12);
  for (const u of [u0 + 0.35, u1 - 0.35]) F.box(u - 0.45, u + 0.45, -0.85, 0.05, 0, top, wall, old);
  F.box(u0, u1, -depth, 0.1, top - 0.1, top + 0.25, 0xe0d2b2, { roof, flood: 0.6 });
}

/** The mosque «with the chain», 16th century: a hall of 11 metres under its dome, galleries of two floors on three sides of it, and a porch of five bays. The minaret is gone. */
function zincirli(S) {
  const F = S.face([299.1, 338], [314.2, 325], [314.2, 340.2]), L = F.L, D = 23, h = 8.6;
  S.settle([F.at(1, 1), F.at(L / 2, 1), F.at(L - 1, 1)], 0.5);
  const body = F.quad(0, L, -D + 2.4, -5.5), hall = F.quad(L / 2 - 6.4, L / 2 + 6.4, -D + 2.4, -8.6);
  S.prism(body, 0, h, STONE, { ...old, roof: LEAD }), courses(S, body, 0.6, h), S.prism(grow(body, 0.28), h - 0.2, h + 0.1, 0xe0d2b2, { roof: LEAD });
  S.prism(hall, h, 11, STONE, { ...old, roof: LEAD }), courses(S, hall, h, 11), S.prism(grow(hall, 0.25), 10.8, 11.1, 0xe0d2b2, { roof: LEAD });
  dome(S, ...F.at(L / 2, -D + 8.6), 5.7, 11.1, { drum: 2.2, rise: 4.9, turn: 0.39 + Math.atan2(F.d[1], F.d[0]) });
  for (const E of S.faces(body)) for (let k = 0, n = Math.round(E.L / 3.7); k < n; k++) {
    const u = (E.L * (k + 0.5)) / n;
    E.box(u - 0.75, u + 0.75, -0.1, 0.1, 1.3, 3.8, MARBLE, { flood: 0.7 }), pane(E, u, 1.1, 1.6, 3.6, PUNCHED, 0x3b332b, { v: 0.12, lit: 0.6 }), pane(E, u, 1.1, 5, 7.2, ARCHED, STONE, { v: 0.08, lit: 0.6 });
  }
  F.box(L / 2 - 2.1, L / 2 + 2.1, -D, -D + 2.6, 0, 7.4, STONE, { ...old, shape: 3, rh: 0.9, dir: (F.along() + 270) % 360, roof: LEAD }); // the niche that shows the way to Mecca
  F.box(L / 2 - 1.78, L / 2 + 1.78, -5.6, -5.05, 0, 5.4, MARBLE, { flood: 0.8 }), F.box(L / 2 - 0.9, L / 2 + 0.9, -5.6, -5, 0.3, 3.4, 0x4a3426);
  porch(S, F, 0.4, L - 0.4, 5.5, { spring: 3.5, top: 5.9, mid: 1.2, wall: 0xdccfb0 });
}

/** The mosque of Mehmet Bey, 1492, by the stream: one dome of 14.58 metres on pale yellow stone, two low rooms at each side, five arches in front. It has long lost its lead and its people. */
function mehmet(S) {
  const F = S.face([780.8, -44.7], [804.4, -62.8], [799, -40]), L = F.L, m = L / 2, wall = 0xd8c08c, bare = { ...old, pat: [SLABS, 1.4, 0.55] };
  S.settle([F.at(1, 1), F.at(m, 1), F.at(L - 1, 1)], 0.5);
  const cube = F.quad(m - 8.4, m + 8.4, -20.4, -4.4);
  F.box(0, L, -19.6, -5, 0, 6.6, wall, { ...bare, roof: WORN }), F.box(-0.2, L + 0.2, -19.8, -4.8, 6.3, 6.7, 0xe6d6ac, { roof: WORN });
  for (const u of [3.3, L - 3.3]) for (const v of [-8.7, -15.8]) dome(S, ...F.at(u, v), 2.8, 6.7, { drum: 0.9, rise: 2, wall, roof: 0xa8785e });
  S.prism(cube, 0, 12.6, wall, { ...bare, roof: WORN }), S.prism(grow(cube, 0.35), 12.2, 12.8, 0xe6d6ac, { roof: WORN });
  dome(S, ...F.at(m, -12.4), 7.6, 12.8, { drum: 2.6, rise: 6.4, wall, roof: 0xa07a62, turn: 0.39 + Math.atan2(F.d[1], F.d[0]) });
  const apse = [F.at(m - 4.6, -20), F.at(m - 4.6, -22.6), F.at(m - 1.9, -25.2), F.at(m + 1.9, -25.2), F.at(m + 4.6, -22.6), F.at(m + 4.6, -20)];
  S.prism(apse, 0, 9.4, wall, { ...bare, roof: WORN }), S.prism(grow(apse, 0.25), 9.2, 9.6, 0xe6d6ac, { roof: WORN }), S.prism(grow(apse, -0.3), 9.6, 11.6, 0xa07a62, { shape: 6, rh: 1.9, roof: 0xa07a62 }), S.block(apse);
  for (const E of S.faces(cube)) for (const u of [3.4, 8, 12.6]) pane(E, Math.min(u, E.L - 2), 1.3, 7.8, 10.4, ARCHED, wall, { v: 0.05, lit: 0 });
  for (const u of [3.3, L - 3.3]) F.box(u - 0.7, u + 0.7, -5.2, -4.94, 1.4, 3.6, 0x2c2620, { flood: 0.2 });
  F.box(m - 2, m + 2, -4.6, -4.1, 0, 7.2, 0xeadcb8, { flood: 0.8 }), F.box(m - 1, m + 1, -4.6, -4.04, 0.3, 3.7, 0x2c2620, { flood: 0.2 });
  porch(S, F, m - 9.6, m + 9.6, 4.4, { spring: 4.2, top: 7, wall, roof: 0xa8785e });
}

/** The mosque of Mustafa Bey in Kamenikia, 1519: small and roughly built, behind a porch of five domes. */
function mustafa(S) {
  const F = S.face([-1285.2, 526.2], [-1266, 518], [-1273, 528.5]), L = F.L, m = L / 2, wall = 0xcdb893;
  const body = F.quad(1.4, L - 1.4, -13.4, -4.2), cube = F.quad(m - 5.4, m + 5.4, -13.4, -4.2);
  S.prism(body, 0, 5.8, wall, { ...old, shape: 2, rh: 0.9, roof: TILES }), S.prism(cube, 0, 8, wall, { ...old, roof: TILES }), courses(S, cube, 5.8, 8);
  dome(S, ...F.at(m, -8.8), 4.1, 8, { drum: 1.5, rise: 3.3, wall, roof: 0xa8785e, turn: 0.39 + Math.atan2(F.d[1], F.d[0]) });
  for (const E of S.faces(body)) for (let k = 0, n = Math.round(E.L / 4); k < n; k++) pane(E, (E.L * (k + 0.5)) / n, 1, 1.4, 3.4, ARCHED, wall, { v: 0.05, lit: 0 });
  porch(S, F, 0.2, L - 0.2, 4.2, { spring: 3, top: 5.1, wall, roof: 0xa8785e, rise: 1.3 });
}

/** The old cathedral, Saints Theodore, 12th century: three aisles under a timber roof, burned in 1849 and in 1913, and put up again. */
function theodoroi(S) {
  const q = [[323.3, -379.9], [329, -363.6], [356, -372.9], [350.3, -389.2]], F = S.face(q[1], q[2], mean(q)), W = 17.3, L = F.L, wall = 0xcbaa86;
  S.settle(q, 0.6);
  const N = F.quad(4.2, L, -12.4, -4.9), o = { flood: 0.65, lit: 0.3 };
  S.prism(q, 0, 6.2, wall, { ...old }), S.prism(grow(q, 0.12), 0, 0.8, RUBBLE, old), courses(S, q, 0.8, 6.2);
  for (const E of [F, S.face(q[3], q[0], mean(q))]) {
    for (let k = 0; k < 6; k++) pane(E, 3.2 + (k * (L - 6.4)) / 5, 1.5, 2.2, 5, ARCHED, wall, { v: 0.06, ...o });
    E.box(-0.3, E.L + 0.3, -5.1, 0.5, 6.2, 8.5, wall, { shape: 3, rh: 2.1, dir: (E.along() + 90) % 360, roof: TILES });
  }
  F.box(0, 4.6, -W - 0.1, 0.1, 6.2, 8.8, wall, { shape: 3, rh: 2.2, dir: (F.along() + 180) % 360, roof: TILES }); // the narthex
  S.prism(N, 6.2, 11.4, wall, { pat: [ARCHED, 2.6, 2.2], from: 8.8, ...o }), courses(S, N, 10.6, 11.6), S.prism(grow(N, 0.5), 11.4, 14.6, 0xdccbb0, { shape: 1, rh: 3, dir: F.along(), roof: TILES });
  const [x, z] = F.at(L, -W / 2), apse = circle(x, z, 3.7, 18);
  S.prism(apse, 0, 7.6, wall, { ...old }), courses(S, apse, 0.8, 7.6), S.prism(circle(x, z, 4.1, 18), 7.6, 9.6, TILES, { shape: 6, rh: 1.9, roof: TILES });
  const E = S.face(q[2], q[3], mean(q));
  for (const d of [-1.7, 0, 1.7]) pane(E, E.L / 2 + d, 1.3, 2.6, 5.6, ARCHED, wall, { v: 3.66 - Math.abs(d) * 0.55, ...o });
  // the door, and a low porch before it
  const D = S.face(q[0], q[1], mean(q));
  D.box(4.2, D.L - 4.2, 0, 2.6, 3.6, 5, 0x8f5a42, { shape: 3, rh: 0.8, dir: (D.along() + 90) % 360, roof: TILES }), D.columns([4.5, 7.2, D.L - 7.2, D.L - 4.5], 2.2, 0.2, 0, 3.7, MARBLE, 10), D.box(D.L / 2 - 1.2, D.L / 2 + 1.2, 0, 0.12, 0, 3.2, 0x4a3324);
}

/** The Tower of Orestes, 14th century: a foot of 16 by 12.5 metres, 7 high, a shaft of 12.5 by 11 on it, and 18 in all. The top is broken. */
function orestes(S) {
  const q = rect([[41.7, -711.7], [37.1, -699.6], [46, -696.2], [50.6, -708.3]]), c = mean(q), F0 = S.face(q[0], q[1], c), ax = F0.d, o = { ...old, flood: 0.95 }, wall = 0xc7a988;
  const box = (l, w) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + ax[0] * a * l / 2 - ax[1] * b * w / 2, c[1] + ax[1] * a * l / 2 + ax[0] * b * w / 2]);
  const foot = box(16, 12.5), shaft = box(12.5, 11);
  S.prism(foot, 0, 6.4, RUBBLE, o), S.prism(box(15.4, 11.9), 6.4, 7, RUBBLE, o), S.block(foot);
  S.prism(shaft, 0, 15.6, wall, { ...o, roof: 0x9d8b70, holes: [grow(shaft, -2.1)] });
  for (let y = 7.6; y < 15.4; y += 1.05) S.prism(grow(shaft, 0.05), y, y + 0.3, BRICK, { flood: 0.95, holes: [grow(shaft, -0.4)] });
  S.faces(shaft).forEach((F, i) => {
    for (let k = 0, n = 7; k < n; k++) F.box((F.L * k) / n, (F.L * (k + 1)) / n, -2.1, 0, 15.6, 15.9 + 2.3 * G.rnd(k, i, 21) + (i === 1 ? 0.3 : 0), wall, o); // what weather and neighbours have left of the edge
    // letters and suns of brick, as they remain on one of the sides
    if (i === 0) for (let k = 0; k < 5; k++) F.box(1.5 + k * 2.3, 1.8 + k * 2.3, 0, 0.12, 12.4, 13.8, BRICK, { flood: 1 }), F.box(1 + k * 2.3, 2.3 + k * 2.3, 0, 0.12, 13, 13.25, BRICK, { flood: 1 });
    for (const [u, y] of [[F.L * 0.5, 10.2], [F.L * 0.3, 12.6]]) F.box(u - 0.35, u + 0.35, -0.2, 0.08, y, y + 1.6, 0x2a2622, { flood: 0.1 });
  });
  const D = S.face(shaft[0], shaft[1], c);
  D.box(D.L / 2 - 1.1, D.L / 2 + 1.1, -0.2, 0.1, 7, 9.4, 0x2a2622, { flood: 0.1 });
  flag(D, D.L / 2, -1, 15.6, 'gr', 7.4);
}

/** Saint Nicholas on the same hill, 14th century, put up again in 1937: brick, a dome no wider than a table, and a narthex. */
function nicholas(S) {
  const c = [359, -634], wall = 0xc08e6c, o = { ...old };
  S.settle([[350.7, -626.2], [366.9, -629.9], [366.8, -637.5], [350.5, -642]], 0.5);
  const nave = [[356, -629.8], [366.9, -629.8], [366.9, -637.5], [356, -637.5]], north = [[350.6, -626.2], [356.6, -626.2], [356.6, -642], [350.6, -642]];
  S.prism(north, 0, 4.4, wall, { ...o, shape: 0, roof: TILES }), courses(S, north, 0.4, 4.4, 0.7, 0xe0cfb0), S.prism(grow(north, 0.4), 4.4, 6, 0x8f5a42, { shape: 2, rh: 1.5, roof: TILES });
  S.prism(nave, 0, 5.4, wall, { ...o, roof: TILES }), courses(S, nave, 0.4, 5.4, 0.7, 0xe0cfb0), S.prism(grow(nave, 0.4), 5.4, 7, 0x8f5a42, { shape: 2, rh: 1.4, roof: TILES });
  const x = 361.4, z = -633.65;
  S.prism(circle(x, z, 1.85, 8), 5.8, 9.4, wall, { pat: [ARCHED, 1.42, 2.6], from: 6.6, flood: 0.8, lit: 0.4 }), S.prism(circle(x, z, 2.2, 8), 9.4, 11.2, TILES, { shape: 6, rh: 1.7, roof: TILES });
  for (const F of S.around(nave)) pane(F, F.L / 2, 1.3, 1.6, 4, ARCHED, wall, { v: 0.06, lit: 0.3 });
  const W = S.face(north[0], north[3], c); W.box(W.L / 2 - 1, W.L / 2 + 1, 0, 0.12, 0, 2.7, 0x4a3324);
}

/** The Government House, by Xenophon Paionidis, about 1900: ochre plaster and white stone, two wings and a gable in the middle of the long front. */
function prefecture(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xe6c98f;
  S.settle([[-180.1, 382.3], [-175.7, 373.6], [-167.7, 350.6], [-194.9, 404.6]], 0.5);
  palace(S, ring, { h: 13.4, floors: 2, wall, bay: 3.1, base: 1.5, cornice: 0.8, flood: 0.6, balconies: [] });
  for (const F of S.around(ring)) if (F.L > 5) S.prism(F.quad(0, F.L, -0.2, 0.16), 6.9, 7.5, WHITE, { flood: 0.6 });
  const F = S.face([-180.1, 382.3], [-175.7, 373.6], c), m = F.L / 2;
  F.box(-0.3, F.L + 0.3, -6, 0.5, 13.4, 15, wall, { flood: 0.6 }), F.pediment(-0.9, F.L + 0.9, -6, 1.1, 15, 2.6, WHITE, wall);
  portico(F, m - 4, m + 4, 4, { v: 3, r: 0.38, y0: 1.5, y1: 6.9, gable: 0, steps: 8 });
  balcony(F, m - 4.2, m + 4.2, 8.3, { stone: true, out: 3.4 }), F.box(m - 1.1, m + 1.1, 0, 0.12, 1.5, 5, 0x4a3324);
  flag(F, m, 0, 17.4, 'gr', 5), F.sign('ΔΙΟΙΚΗΤΗΡΙΟ', m, 0.6, 14.1, 0.8, 0x5a4326, { serif: 1, glow: 0.7 });
}

/** A public house of the twenties: plinth, two floors, a hipped roof, and an entrance with columns under a gable. */
const hall = ({ wall, h = 12.6, floors = 2, front, wide = 7, tiles = true, sign, flags }) => (S, own) => {
  const ring = own[0].rings[0], q = rect(ring), c = mean(ring);
  S.settle(front, 0.5);
  palace(S, ring, { h, floors, wall, bay: 3.2, base: 1.3, cornice: 0.7, flood: 0.55 });
  if (tiles) S.prism(grow(q, -1), h + 0.4, h + 4, 0x5d4a3c, { shape: 2, rh: 3.4, roof: TILES });
  const F = S.face(front[0], front[1], c), m = F.L / 2, w = Math.min(wide, F.L);
  F.box(m - w / 2, m + w / 2, -4, 0.4, h, h + 1.2, wall), F.pediment(m - w / 2 - 0.4, m + w / 2 + 0.4, -4, 0.8, h + 1.2, 1.9, WHITE, wall);
  doorway(F, m, { w: Math.min(5, w), h: 5.8 });
  if (sign) F.sign(sign, m, 0.45, h - 1.5, 0.75, 0x5a4326, { serif: 1, glow: 0.6 });
  if (flags) flag(F, m, 0, h + 2.9, 'gr', 4);
};

/** The National Bank, by Xenophon Aigidis, 1928: pure neoclassical, at the corner of the square. */
function bank(S, own) {
  const ring = own[0].rings[0], F = S.face([-38.5, -36.4], [-26.8, -40.9], mean(ring)), W = 0xeee3cc;
  palace(S, ring, { h: 12.4, floors: 2, wall: W, bay: 3.3, base: 1.2, cornice: 1, attic: 0, flood: 0.65 });
  F.box(0, F.L, -0.3, 0.3, 1.2, 11.4, W, { flood: 0.7 }), F.columns(range(1, F.L - 1, 4), 0.75, 0.48, 1.2, 10.9, MARBLE, 14), F.box(-0.2, F.L + 0.2, 0, 1.5, 0, 1.2, MARBLE), F.box(-0.2, F.L + 0.2, 0, 1.5, 10.9, 12.5, WHITE, { flood: 0.8 });
  F.pediment(-0.6, F.L + 0.6, -3, 1.7, 12.5, 2.4, WHITE, W), F.box(F.L / 2 - 1.1, F.L / 2 + 1.1, 0.2, 0.42, 1.2, 5, 0x3a2c20);
  F.sign('ΕΘΝΙΚΗ ΤΡΑΠΕΖΑ', F.L / 2, 1.5, 11.6, 0.75, 0x4f4636, { serif: 1, glow: 0.8 });
}
/** Banks and clubs of the same years, two floors of cut stone or its imitation. */
const stately = (wall, h, floors, ground = 0) => (S, own) => palace(S, own[0].rings[0], { h, floors, wall, bay: 3.4, cornice: 0.8, ground, flood: 0.5, balconies: [1] });

/** The new cathedral, of the Archangels: a big cross with a dome, three apses to the east and two bell towers on the front. */
function archangels(S) {
  const F = S.face([-10.1, -163.9], [0.6, -143.2], [10, -164]), L = F.L, m = L / 2, wall = 0xe4cfa8, band = 0xb9795a, o = { flood: 0.6, lit: 0.35 };
  S.settle([F.at(0, 1), F.at(m, 1), F.at(L, 1)], 0.5);
  const D = 27;
  F.box(0, L, -D, 0, 0, 10.6, wall, { pat: [ARCHED, 3.4, 4.8], from: 1, roof: TILES, ...o }), F.box(-0.3, L + 0.3, -D - 0.3, 0.3, 10.2, 10.8, WHITE, { roof: TILES });
  for (const y of [1, 5.7, 9.4]) F.box(-0.06, L + 0.06, -D - 0.06, 0.06, y, y + 0.35, band);
  const v = -14.6, [x, z] = F.at(m, v);
  F.box(m - 5.6, m + 5.6, -D - 1, -0.4, 10.6, 17.4, wall, { pat: [ARCHED, 2.8, 4.4], from: 11.4, shape: 1, rh: 2.6, dir: (F.along() + 90) % 360, roof: TILES, ...o });
  F.box(0.6, L - 0.6, v - 5.6, v + 5.6, 10.6, 17.4, wall, { pat: [ARCHED, 2.8, 4.4], from: 11.4, shape: 1, rh: 2.6, dir: F.along(), roof: TILES, ...o });
  const round = (px, pz, r, y0, y1, up) => (S.prism(circle(px, pz, r, 24), y0, y1, wall, { pat: [ARCHED, (6.283 * r) / Math.round(r * 2.2), y1 - y0 - 0.8], from: y0 + 0.4, ...o }), S.prism(circle(px, pz, r + 0.35, 24), y1 - 0.2, y1 + 0.25, WHITE), S.prism(circle(px, pz, r + 0.1, 24), y1 + 0.25, y1 + 0.25 + up, 0xa8583a, { shape: 5, rh: up - 0.05, roof: TILES }), S.prism(circle(px, pz, 0.12, 6), y1 + up, y1 + up + 2, 0xc9a640));
  round(x, z, 6, 16, 22.4, 5);
  for (const [a, b] of [[4, -7], [L - 4, -7], [4, -22.4], [L - 4, -22.4]]) round(...F.at(a, b), 2.2, 10.6, 14.4, 1.9);
  for (const [u, r, h] of [[m, 5, 11.4], [3.9, 2.9, 8.6], [L - 3.9, 2.9, 8.6]]) { const [ax, az] = F.at(u, -D); S.prism(circle(ax, az, r, 20), 0, h, wall, { pat: [ARCHED, 2.4, 5], from: 2.4, ...o }), S.prism(circle(ax, az, r + 0.35, 20), h, h + r * 0.55, TILES, { shape: 5, rh: r * 0.5, roof: TILES }); }
  for (const u of [2.5, L - 2.5]) {
    const t = F.quad(u - 2.5, u + 2.5, -4.4, 0.6);
    S.prism(t, 0, 25, wall, { pat: [ARCHED, 2.5, 4.4], from: 11.6, flood: 0.6, lit: 0.1 });
    for (const y of [10.4, 15.8, 20.2, 24.7]) S.prism(grow(t, 0.25), y, y + 0.45, WHITE);
    S.prism(grow(t, 0.3), 25.1, 28.4, TILES, { shape: 6, rh: 3.2, roof: TILES }), S.prism(circle(...F.at(u, -1.9), 0.1, 6), 28.2, 30, 0xc9a640);
  }
  F.box(5.4, L - 5.4, 0, 3.6, 0, 6.4, wall, { pat: [ARCADE, 4.1, 6.2], from: 0, shape: 3, rh: 1, dir: (F.along() + 90) % 360, roof: TILES, lit: 0.6 });
}

/** The town hall, between the square and the shops: a block of today, white bands and glass, that follows the bend of the streets. */
function townhall(S, own) {
  const ring = own[0].rings[0], c = mean(ring), W = 0xe8e2d4;
  S.prism(grow(ring, -2.2), 0, 4.2, 0x2b353c, { pat: [GLASS, 2.2, 4], lit: 0.8 }), S.prism(grow(ring, -0.5), 4.2, 18.2, 0x35414a, { pat: [OFFICE, 2.4, 3.5], from: 4.2, lit: 0.45, roof: ROOF });
  for (let f = 0; f < 5; f++) S.prism(ring, 4 + f * 3.5, 5 + f * 3.5, W, { roof: ROOF, flood: 0.45 });
  for (const F of S.around(ring)) if (F.L > 8) F.fins(0.4, F.L - 0.4, Math.max(1, Math.round(F.L / 5)), 0.5, -1.2, 0.05, 0, 18.4, W, { flood: 0.4 });
  const F = S.face([-15.3, 59.8], [3.8, 52.1], c), m = F.L / 2;
  F.sign('ΔΗΜΑΡΧΕΙΟ ΣΕΡΡΩΝ', m, 0.1, 18.9, 1.1, 0x3d4a58, { glow: 0.9 }), flag(F, m - 3, -1, 19, 'gr', 4), flag(F, m + 3, -1, 19, 'eu', 4);
}
/** The law courts, and whatever else the state built in the seventies. */
const offices = (floors, sign, a, b) => (S, own) => {
  const ring = own[0].rings[0], W = 0xdfd7c6, H = 3.5, top = floors * H + 0.6;
  S.prism(grow(ring, -0.6), 0, top, 0x35404a, { pat: [OFFICE, 2.4, H], from: 0.3, roof: ROOF, lit: 0.3 });
  for (let f = 1; f <= floors; f++) S.prism(ring, f * H - 0.4, f * H + 0.7, W, { roof: ROOF, flood: 0.35 });
  for (const F of S.around(ring)) if (F.L > 5) F.fins(0.3, F.L - 0.3, Math.max(1, Math.round(F.L / 4.8)), 0.6, -0.8, 0.12, 0, top, W);
  if (sign) { const F = S.face(a, b, mean(ring)); F.sign(sign, F.L / 2, 0.15, H + 0.1, 0.75, 0x3d3a34, { glow: 0.6 }); }
};
/** The coach station: a glass hall, a wide flat roof over the bays. */
function coaches(S, own) {
  const ring = own[0].rings[0], c = mean(ring);
  S.prism(grow(ring, -2.4), 0, 5.4, 0x31404a, { pat: [GLASS, 2.4, 5], lit: 0.9 }), S.prism(grow(ring, 0.8), 5.4, 6.5, 0xe9e6de, { roof: 0xc4bfb4, flood: 0.5 });
  for (const F of S.around(ring)) if (F.L > 10) F.columns(range(1, F.L - 1, Math.round(F.L / 6)), -0.5, 0.22, 0, 5.4, 0xd8d5cc, 8), F.L > 28 && F.sign('ΚΤΕΛ ΣΕΡΡΩΝ', F.L / 2, 0.85, 6, 1, 0x1f5fa8, { glow: 0.9 });
  void c;
}
/** The stands round the pitch where Panserraikos play. */
function stands(S, own) {
  const [ring, ...holes] = own[0].rings;
  for (let k = 0; k < 7; k++) S.prism(grow(ring, 0), k * 0.75, (k + 1) * 0.75, k % 2 ? 0xc9c4b8 : 0xb9423a, { holes: holes.map((h) => grow(h, Math.min(k * 1.35, 9))), roof: k % 2 ? 0xc9c4b8 : 0xb9423a });
}

/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const SERRES = [
  ['Μπεζεστένι', ['w181929492'], bezesteni],
  ['Ζιντζιρλί τζαμί', ['w382689465'], zincirli],
  ['Τζαμί Μεχμέτ Μπέη', ['w1027282069'], mehmet],
  ['Τζαμί Μουσταφά Μπέη', ['w1027288696'], mustafa],
  ['Άγιοι Θεόδωροι', ['w183486465'], theodoroi],
  ['Πύργος του Ορέστη', ['w691269235'], orestes],
  ['Άγιος Νικόλαος', ['w183487903'], nicholas],
  ['Διοικητήριο', ['w181617668'], prefecture],
  ['Παμμέγιστοι Ταξιάρχες', ['w182081291'], archangels],
  ['Εθνική Τράπεζα', ['w289913048'], bank],
  ['Τράπεζα της Ελλάδος', ['w382709948'], stately(0xe3d8c0, 10.6, 2)],
  ['Λέσχη Αξιωματικών', ['w181620789'], stately(0xead2a0, 11, 2)],
  ['1ο Γυμνάσιο', ['w183498051'], hall({ wall: 0xe9d3a2, front: [[18.9, -256.6], [25.2, -260.5]], sign: 'Α΄ ΓΥΜΝΑΣΙΟΝ', flags: true })],
  ['3ο Γυμνάσιο', ['w183498841'], hall({ wall: 0xf0e3c6, front: [[79.1, -491.9], [84.6, -491.9]], wide: 5.6, flags: true })],
  ['Δημαρχείο', ['w181929493'], townhall],
  ['Δικαστικό Μέγαρο', ['w181630318'], offices(5, 'ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ', [-297.1, 535.6], [-263.7, 509.1])],
  ['ΚΤΕΛ', ['w229835031'], coaches],
  ['Δημοτικό Στάδιο', ['r1626839'], stands],
];
