// The buildings one knows Ioannina by: the citadel on the rock over the lake with its mosques and Ali Pasha's works, the clock, the schools and
// mansions of the merchants. Same table and same words as in famous.mjs, which adds these for that city.
// Where they stand and how far they reach is from OpenStreetMap; heights are published where there are any, and otherwise our own estimate.
import * as G from './geo.mjs';
import { archway, balcony, crown, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, ARCHES, DARK, GLASS, MARBLE, NEO, OFFICE, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, TILES, WHITE, circle, grow, portico, range, rect } from './site.mjs';

const ASHLAR = 0xc4bdad, RUBBLE = 0xb3a994, PALE = 0xd9d3c4, LEAD = 0x7f8585, ROOF = 0xaaa396, WOOD = 0x5a3d2a, GOLD = 0xc9a640;
const COURSES = [ROUGH, 1, 0.42]; // the grey limestone of Epirus, in courses
const stone = { pat: COURSES, flood: 0.75, lit: 0 };
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const biggest = (S, ring) => S.around(ring).reduce((a, f) => (f.L > a.L ? f : a));

/** A dome on an eight-sided drum, with the ball and the point on it. */
function dome(S, [x, z], r, y, { drum = 1.6, rise = r * 0.82, wall = ASHLAR, col = LEAD, windows = true } = {}) {
  S.prism(circle(x, z, r + 0.5, 8), y, y + drum, wall, windows ? { pat: [ARCHED, 2.4, drum], from: y, flood: 0.75, lit: 0.3 } : stone);
  S.prism(circle(x, z, r + 0.75, 8), y + drum, y + drum + 0.22, PALE);
  S.prism(circle(x, z, r, 28), y + drum + 0.2, y + drum + 0.2 + rise, col, { shape: 5, rh: rise - 0.05, roof: col, flood: 0.6 });
  S.prism(circle(x, z, 0.09, 6), y + drum + rise, y + drum + rise + 1.7, GOLD), S.prism(circle(x, z, 0.26, 8), y + drum + rise + 0.4, y + drum + rise + 0.85, GOLD);
}
/** A slim minaret of ashlar with one balcony and a pointed cap; `top` is the height of the balcony. */
function minaret(S, [x, z], top, r = 1.25) {
  const o = { ...stone, flood: 1 };
  S.prism(circle(x, z, r + 0.75, 8), 0, 7, ASHLAR, o), S.prism(circle(x, z, r + 0.7, 8), 7, 9, ASHLAR, { ...o, shape: 6, rh: 2 });
  S.prism(circle(x, z, r, 14), 7, top, PALE, o);
  for (const [k, d] of [[0.25, 1.2], [0.55, 0.8], [0.85, 0.4]]) S.prism(circle(x, z, r + k, 14), top - d, top - d + 0.42, PALE, o);
  S.prism(circle(x, z, r + 1.05, 14), top, top + 1.05, PALE, { pat: [SLOTS, 0.36, 1], from: top, lit: 0, flood: 1, holes: [circle(x, z, r + 0.88, 14)] });
  S.prism(circle(x, z, r - 0.25, 14), top, top + 4.2, PALE, o), S.prism(circle(x, z, r, 14), top + 4, top + 4.25, PALE, o);
  S.prism(circle(x, z, r + 0.05, 14), top + 4.25, top + 9, LEAD, { shape: 6, rh: 4.7, roof: LEAD, flood: 0.8 }), S.prism(circle(x, z, 0.07, 6), top + 8.6, top + 10.2, GOLD);
}
/** Walls of stone under a hipped roof of tiles or slates. */
function hall(S, ring, h, { wall = ASHLAR, pat = [PUNCHED, 3.4, 3.4], from = 0.6, rise = 2.8, roof = TILES, base = 0.7, eave = 0.6, over, lit = 0.35, corner = PALE } = {}) {
  S.prism(ring, 0, h, wall, { pat, from, roof: ROOF, flood: 0.55, lit });
  if (base) S.prism(grow(ring, 0.15), 0, base, RUBBLE, stone);
  S.prism(grow(over || rect(ring), eave), h, h + rise, WOOD, { shape: 2, rh: rise - 0.18, roof });
  if (corner) for (const F of S.around(ring)) if (F.L > 4) for (const [a, b] of [[-0.05, 0.6], [F.L - 0.6, F.L + 0.05]]) F.box(a, b, -0.3, 0.1, base, h, corner);
}

// ---------------------------------------------------------------- the citadel of the north-east
/** The mosque of Aslan Pasha, 1618, high over the water: a square hall under one dome, a wide porch round three of its sides, the minaret at the corner. */
function aslan(S) {
  const q = [[627.6, -970.6], [643.4, -955.4], [626.2, -937.7], [609.8, -953.4]], F = S.face(q[1], q[2], mean(q)), m = F.L / 2, r = 7.2;
  S.prism(grow(q, 0.8), 0, 0.5, RUBBLE, stone);
  S.prism(q, 0.4, 5.4, 0xe6e0d2, { pat: [ARCADE, 3.05, 4.9], from: 0.5, flood: 0.8, lit: 0.45 });
  S.prism(grow(q, 0.15), 5.2, 5.6, PALE), S.prism(grow(q, 0.6), 5.6, 8.6, WOOD, { shape: 2, rh: 2.9, roof: TILES });
  // the hall leans on the wall that looks to Mecca
  F.box(m - r, m + r, -2 * r, 0.12, 0, 10.2, ASHLAR, { pat: [ARCHED, 4.6, 3.6], from: 5.9, roof: LEAD, flood: 0.85, lit: 0.35 });
  F.box(m - r - 0.25, m + r + 0.25, -2 * r - 0.25, 0.37, 9.9, 10.3, PALE, { roof: LEAD });
  dome(S, F.at(m, -r), 6.3, 10.3, { drum: 2.1, rise: 5.2 });
  minaret(S, F.at(m + r + 1.4, -2 * r + 1), 18.5);
  // the door, under the porch on the side of the town
  const B = S.face(q[3], q[0], mean(q));
  B.box(B.L / 2 - 1.6, B.L / 2 + 1.6, 0, 0.12, 0.4, 4.4, WOOD), B.steps(B.L / 2 - 2.4, B.L / 2 + 2.4, 0.1, 4, PALE);
}
/** His tomb beside it, eight-sided. */
function turbe(S, own) {
  const [x, z] = mean(own[0].rings[0]);
  S.prism(circle(x, z, 3.5, 8), 0, 4.8, ASHLAR, { pat: [ARCHED, 2.6, 3.6], from: 0.8, flood: 0.8, lit: 0.2 }), S.prism(circle(x, z, 3.8, 8), 4.6, 4.95, PALE);
  dome(S, [x, z], 3.1, 4.9, { drum: 0.5, windows: false });
}
/** The school of the mosque: a row of cells behind arches. */
function medrese(S, own) {
  const long = [[579.5, -965.3], [619.3, -920.9], [611, -913.4], [571.6, -957.6]];
  hall(S, own[0].rings[0], 4.4, { pat: [ARCADE, 3, 3.9], from: 0.1, over: long, rise: 2.4, lit: 0.3 });
  const F = S.face(long[0], long[1], mean(long));
  for (let k = 0; k < 8; k++) F.box(4 + k * 7.2, 4.9 + k * 7.2, -4.6, -3.7, 5, 7.6, PALE), F.box(3.85 + k * 7.2, 5.05 + k * 7.2, -4.75, -3.55, 7.6, 7.85, TILES);
}
/** The library: a high room under a dome between two low ones, a porch of columns in front. */
function library(S, own) {
  const q = rect(own[0].rings[0]), F = S.face(q[0], q[1], mean(q)), W = S.face(q[1], q[2], mean(q)).L, m = F.L / 2;
  S.prism(own[0].rings[0], 0, 5, ASHLAR, { pat: [ARCHED, 3.2, 3.8], from: 1, roof: LEAD, flood: 0.7, lit: 0.3 }), S.prism(grow(own[0].rings[0], 0.2), 4.8, 5.15, PALE, { roof: LEAD });
  F.box(m - 3.8, m + 3.8, -W / 2 - 3.8, -W / 2 + 3.8, 4.8, 7.4, ASHLAR, { ...stone, roof: LEAD });
  dome(S, F.at(m, -W / 2), 3.3, 7.4, { drum: 0.9, windows: false });
  for (const u of [m - 5.6, m + 5.6]) dome(S, F.at(u, -W / 2), 2.1, 5, { drum: 0.5, windows: false });
  F.box(m - 3.6, m + 3.6, 0, 3, 0, 1.2, RUBBLE), F.steps(m - 1.6, m + 1.6, 3, 6, PALE, 0.2), F.columns(range(m - 3.1, m + 3.1, 4), 2.6, 0.2, 1.2, 4.2, PALE, 10), F.box(m - 3.7, m + 3.7, 0, 3.1, 4.2, 5, ASHLAR, { shape: 3, rh: 0.5, roof: TILES, dir: (F.along() + 90) % 360 });
}
/** Soufari Sarai, where Ali Pasha's horsemen were taught, about 1820: a long house of stone on vaults. */
function soufari(S, own) {
  const ring = own[0].rings[0];
  hall(S, ring, 10.8, { pat: [PUNCHED, 3.6, 4.6], from: 5.8, rise: 4.6, base: 1 });
  S.prism(grow(ring, 0.06), 0, 5.4, ASHLAR, { pat: [ARCADE, 5, 5], from: 0.2, lit: 0.25, flood: 0.7 }), S.prism(grow(ring, 0.2), 5.4, 5.75, PALE), S.prism(grow(ring, 0.3), 10.4, 10.8, PALE);
}
/** The baths: thick walls, a row of blind domes with bull's-eyes of glass. */
function baths(S, own) {
  const ring = own[0].rings[0], q = rect(ring), F = S.face(q[0], q[1], mean(q)), W = S.face(q[1], q[2], mean(q)).L;
  S.prism(ring, 0, 4.6, RUBBLE, { ...stone, roof: ROOF });
  F.box(F.L * 0.62, F.L, -W, 0, 0, 6.2, RUBBLE, { ...stone, roof: ROOF }), dome(S, F.at(F.L * 0.81, -W / 2), 4.2, 6.2, { drum: 0.8, wall: RUBBLE, col: 0xa89a84, windows: false });
  for (const u of [0.13, 0.36]) for (const v of [0.28, 0.72]) dome(S, F.at(F.L * u, -W * v), 2, 4.6, { drum: 0.3, wall: RUBBLE, col: 0xa89a84, windows: false });
}

// ---------------------------------------------------------------- Its Kale, the citadel of the south-east
/** The Fethiye mosque, about 1795: one square room, a dome on eight sides, a tall minaret. Its porch is gone. */
function fethiye(S, own) {
  const q = rect(own[0].rings[0]), F = S.face([873.9, -618.3], [863.2, -631], mean(q));
  S.prism(q, 0, 8.6, ASHLAR, { pat: [ARCHED, 4.2, 3.8], from: 1.2, roof: LEAD, flood: 0.85, lit: 0.3 }), S.prism(grow(q, 0.12), 0, 0.9, RUBBLE, stone), S.prism(grow(q, 0.35), 8.3, 8.8, PALE, { roof: LEAD });
  dome(S, mean(q), 6.9, 8.8, { drum: 2.4, rise: 5.4 });
  minaret(S, F.at(F.L + 0.8, -2.6), 19);
  F.box(F.L / 2 - 1.5, F.L / 2 + 1.5, 0, 0.12, 0, 4.2, WOOD), F.box(F.L / 2 - 2.1, F.L / 2 + 2.1, 0, 0.1, 4.2, 5, PALE);
}
/** The grave of Ali Pasha under its cage of wrought iron. */
function tomb(S, own) {
  const q = rect(own[0].rings[0]), [x, z] = mean(q), iron = 0x2f3a36;
  S.prism(q, 0, 0.9, PALE, stone), S.prism(grow(q, -1.4), 0.9, 1.7, MARBLE);
  for (const E of S.faces(q)) E.fins(0.1, E.L - 0.1, 14, 0.07, -0.12, -0.05, 0.9, 3.4, iron), E.box(0, E.L, -0.16, 0, 3.3, 3.45, iron);
  // the bars lean together at the top
  for (let k = 0; k < 8; k++) { const a = k * 0.7854, A = S.face([x + Math.cos(a) * 2.3, z + Math.sin(a) * 2.3], [x, z], [x + Math.sin(a), z - Math.cos(a)]); A.beam(0, 3.4, 1.4, 5, 0.09, -0.04, 0.04, iron), A.beam(1.4, 5, 2.3, 5.5, 0.09, -0.04, 0.04, iron); }
  S.prism(circle(x, z, 0.06, 6), 5.4, 6.4, GOLD);
}
/** The Byzantine Museum, where the seraglio was: a quiet house of the sixties, stone below and white above, under a wide roof. */
function serai(S, own) {
  const ring = own[0].rings[0];
  hall(S, ring, 8.4, { wall: 0xe4dcc9, pat: [PUNCHED, 3.2, 3.6], from: 4.6, rise: 3.4, eave: 1.3 });
  S.prism(grow(ring, 0.08), 0, 4.3, ASHLAR, { pat: [ARCADE, 3.6, 4.1], from: 0.1, lit: 0.6, flood: 0.6 }), S.prism(grow(ring, 0.25), 4.3, 4.6, PALE);
}
/** Bohemond's tower, 11th century: round, thirteen metres of limestone, its top broken. */
function bohemond(S) {
  const [x, z] = [761, -641], R = 5.6, wall = 0xb9af9c;
  S.prism(circle(x, z, R + 0.45, 28), 0, 1.2, RUBBLE, stone), S.prism(circle(x, z, R, 28), 0.5, 10.6, wall, { ...stone, roof: 0x8f8878, holes: [circle(x, z, R - 2.1, 20)] });
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 6.2832, b = ((k + 1) / 14) * 6.2832, at = (q, r) => [x + Math.cos(q) * r, z + Math.sin(q) * r];
    S.prism([at(a, R), at((a + b) / 2, R), at(b, R), at(b, R - 2), at(a, R - 2)], 10.5, 11 + 2 * G.rnd(k, 3, 8), wall, { ...stone, roof: 0x7e8465 });
  }
  const F = S.face([x - 1.1, z + R], [x + 1.1, z + R], [x, z]);
  F.box(0.1, 2.1, -1, 0.2, 4.2, 7, PALE), F.box(0.5, 1.7, -1, 0.28, 4.4, 6.6, DARK);
  for (const [px, pz] of [[1, 0], [-0.8, -0.6], [0.3, -0.95]]) { const E = S.face([x + px * R - pz * 0.4, z + pz * R + px * 0.4], [x + px * R + pz * 0.4, z + pz * R - px * 0.4], [x, z]); E.box(0.1, 0.7, -0.6, 0.15, 7, 8.6, DARK); }
}
/** The treasury: two rooms with a dome each, and vaults in front of them. */
function treasury(S, own) {
  const q = rect(own[0].rings[0]), F = S.face(q[0], q[1], mean(q)), W = S.face(q[1], q[2], mean(q)).L;
  S.prism(own[0].rings[0], 0, 6.4, ASHLAR, { pat: [ARCHED, 4.4, 4], from: 1, roof: ROOF, flood: 0.7, lit: 0.2 }), S.prism(grow(q, 0.25), 6.2, 6.6, PALE, { roof: ROOF });
  for (const u of [0.27, 0.73]) dome(S, F.at(F.L * u, -W / 2), 4.6, 6.6, { drum: 0.7, rise: 2.8, windows: false, col: 0x9a8f7c });
}
/** Ali's kitchens: four hearths, and a chimney like a steep tent over each. */
function kitchens(S, own) {
  const q = rect(own[0].rings[0]), F = S.face(q[0], q[1], mean(q)), W = S.face(q[1], q[2], mean(q)).L;
  S.prism(q, 0, 4, RUBBLE, { ...stone, pat: [ARCHED, 4, 3.4], from: 0.2, roof: ROOF });
  for (const u of [0.25, 0.75]) for (const v of [0.26, 0.74]) { const [x, z] = F.at(F.L * u, -W * v); S.prism(circle(x, z, 2.3, 8), 4, 8.8, 0xa3987f, { shape: 6, rh: 4.6, roof: 0x9b907a }), S.prism(circle(x, z, 0.55, 8), 7.6, 9.6, PALE), S.prism(circle(x, z, 0.75, 8), 9.6, 10.1, LEAD, { shape: 6, rh: 0.45 }); }
}
/** Works of stone on the wall where silver is shown today. */
function silver(S, own) {
  const ring = own[0].rings[0];
  S.prism(ring, 0, 7.4, ASHLAR, { pat: [ARCHED, 5, 5.6], from: 0.4, roof: ROOF, flood: 0.7, lit: 0.5 }), S.prism(grow(ring, 0.2), 7.2, 7.7, PALE, { roof: ROOF });
}

// ---------------------------------------------------------------- the gate
/** The main gate: a deep arch in the wall, and on the bastion beside it a small clock tower. */
function gate(S) {
  const F = S.face([404.6, -603.6], [404.2, -585], [420, -595]), o = stone, m = 6.6;
  F.box(0, m - 2.5, -4.2, 0.6, 0, 10.4, ASHLAR, o), F.box(m + 2.5, F.L, -4.2, 0.6, 0, 10.4, ASHLAR, o);
  archway(F, m, 2.5, -4.2, 0.6, 3.4, 10.4, ASHLAR, { n: 12, ring: 0.7, o });
  archway(F, m, 3.1, 0.5, 0.9, 3.6, 8.2, PALE, { n: 12, ring: 0.5, o });
  F.box(-0.1, F.L + 0.1, -4.3, 0.95, 10.3, 10.7, PALE, o);
  for (let k = 0; k < 7; k++) F.box(0.4 + k * 2.6, 2 + k * 2.6, -0.2, 0.7, 10.7, 11.9, ASHLAR, o);
  for (const [a, b] of [[0, m - 2.5], [m + 2.5, F.L]]) S.block(F.quad(a, b, -4.2, 0.6));
  // the tower: square, a clock on every side, a steep roof
  const T = [[409.8, -592.6], [414.2, -592.9], [414.5, -588.5], [410.1, -588.2]];
  S.prism(grow(T, 0.5), 0, 10.8, ASHLAR, o), S.prism(T, 10.8, 18.6, ASHLAR, { ...o, flood: 1 }), S.prism(grow(T, 0.3), 14.4, 14.7, PALE), S.prism(grow(T, 0.45), 18.4, 18.9, PALE);
  for (const E of S.faces(T)) clock(E, E.L / 2, 16.6, 1), pane(E, E.L / 2, 1.5, 11.6, 14, ARCHED, ASHLAR, { v: 0.05, lit: 0.1, flood: 1 });
  S.prism(grow(T, 0.7), 18.9, 21.8, TILES, { shape: 6, rh: 2.8, roof: TILES });
}
/** A white face with twelve marks and two hands, at ten past ten. */
function clock(F, u, y, r) {
  const n = 12;
  for (let k = 0; k < n; k++) { const a = -r * Math.cos((Math.PI * k) / n), b = -r * Math.cos((Math.PI * (k + 1)) / n), h = r * Math.sin((Math.PI * (k + 0.5)) / n); F.box(u + a, u + b, 0, 0.12, y - h, y + h, 0xf4f1e6, { flood: 1.6 }); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832; F.box(u + Math.sin(a) * r * 0.82 - 0.04, u + Math.sin(a) * r * 0.82 + 0.04, 0.1, 0.15, y + Math.cos(a) * r * 0.82 - 0.09, y + Math.cos(a) * r * 0.82 + 0.09, 0x1c1c1c); }
  F.beam(u - r * 0.5, y + r * 0.3, u, y, 0.09, 0.1, 0.16, 0x1c1c1c), F.beam(u, y, u + r * 0.66, y + r * 0.38, 0.07, 0.1, 0.17, 0x1c1c1c);
}

// ---------------------------------------------------------------- the squares
/** The clock on the main square, by Melirrytos, 1905: stone, a fountain on each side, and on top a little dome that stands on thin columns of iron. */
function rologi(S) {
  const [x, z] = [120, -79], sq = (r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], o = { flood: 1.1, lit: 0 }, W = 0xd6c9ab;
  S.prism(sq(4), 0, 0.35, PALE), S.prism(sq(3.4), 0.35, 0.7, PALE), S.prism(sq(2.6), 0.7, 5.6, W, { ...o, pat: COURSES });
  for (const F of S.faces(sq(2.6))) {
    const m = F.L / 2;
    F.box(m - 1.15, m + 1.15, 0, 0.1, 0.9, 4.4, 0x8f8672, { pat: [ARCHED, 2.3, 3.5], from: 0.9, lit: 0 }), F.box(m - 1, m + 1, 0, 0.75, 0.7, 1.5, MARBLE), F.box(m - 0.55, m + 0.55, 0.08, 0.16, 2.4, 3.2, MARBLE);
    for (const u of [0.25, F.L - 0.25]) F.box(u - 0.35, u + 0.35, -0.3, 0.2, 0.7, 5.4, PALE, o);
  }
  S.prism(sq(3), 5.5, 5.95, PALE, o), S.prism(sq(2.75), 5.95, 6.8, PALE, { pat: [ARCHES, 0.4, 0.85], from: 5.95, lit: 0, holes: [sq(2.55)], flood: 1 });
  S.prism(sq(1.9), 5.9, 11.4, W, { ...o, pat: COURSES });
  for (const F of S.faces(sq(1.9))) clock(F, F.L / 2, 9.9, 0.95), pane(F, F.L / 2, 1.3, 6.4, 8.6, ARCHED, W, { v: 0.05, lit: 0, flood: 1.1 }), F.box(-0.05, 0.4, -0.3, 0.12, 6, 11.3, PALE, o), F.box(F.L - 0.4, F.L + 0.05, -0.3, 0.12, 6, 11.3, PALE, o);
  S.prism(sq(2.35), 11.3, 11.75, PALE, o), S.prism(sq(2.2), 11.75, 12.5, PALE, { pat: [ARCHES, 0.36, 0.75], from: 11.75, lit: 0, holes: [sq(2.02)], flood: 1 });
  for (let k = 0; k < 8; k++) { const a = 0.39 + k * 0.7854; S.prism(circle(x + Math.cos(a) * 1.5, z + Math.sin(a) * 1.5, 0.1, 8), 11.7, 14.7, 0x3b4a45, o); }
  S.prism(circle(x, z, 0.45, 12), 12.8, 13.7, 0x8a7440, { shape: 5, rh: 0.8 }); // the bell
  S.prism(circle(x, z, 1.85, 16), 14.6, 15, 0x6f7d78, o), S.prism(circle(x, z, 1.7, 20), 15, 17, 0x6f7d78, { shape: 5, rh: 1.95, roof: 0x6f7d78, flood: 1 }), S.prism(circle(x, z, 0.06, 6), 16.9, 18.4, GOLD);
  S.block(sq(3.4));
}
/** The town hall, 1928, built as a bank in the manner of the old churches of Epirus: arches of brick, columns of marble, a band of glazed tiles. */
function townhall(S, own) {
  const ring = own[0].rings[0], W = 0xd8c39a, B = 0xa9583f, H = 4.3, h = 1 + 3 * H, sides = S.around(ring);
  S.prism(grow(ring, 0.15), 0, 1, RUBBLE, stone), S.prism(ring, 1, h, W, { pat: [ARCHED, 3, H], from: 1, roof: ROOF, flood: 0.65, lit: 0.5 });
  for (const F of sides) {
    if (F.L < 5) continue;
    const n = Math.max(1, Math.round(F.L / 3)), w = F.L / n;
    for (let f = 0; f < 3; f++) for (let k = 0; k < n; k++) arch(F, w * (k + 0.5), w * 0.33, 1 + f * H + H * 0.62, B);
    F.columns(range(w, F.L - w, n - 1), 0.12, 0.17, 1 + 2 * H + 0.3, h - 1.1, MARBLE, 8);
    F.box(0, F.L, 0, 0.1, 1 + 2 * H - 0.35, 1 + 2 * H + 0.05, 0x3f7f86), F.box(0, F.L, 0, 0.13, 1 + H - 0.12, 1 + H + 0.12, B), F.box(0, F.L, 0, 0.1, h - 0.75, h - 0.35, 0x3f7f86);
    if (F.L > 9) balcony(F, F.L / 2 - 2.2, F.L / 2 + 2.2, 1 + H + 0.1);
  }
  S.prism(grow(ring, 0.9), h - 0.2, h + 0.1, WOOD, { roof: TILES }), S.prism(grow(rect(ring), -0.6), h + 0.1, h + 3, WOOD, { shape: 2, rh: 2.85, roof: TILES });
  const F = S.face([103, -161.1], [111.9, -172], mean(ring));
  F.sign('ΔΗΜΑΡΧΕΙΟ', F.L / 2, 0.25, h - 1.5, 0.75, 0x4a2f22, { glow: 0.5, serif: 1 }), flag(F, 2, 0.6, 1 + H + 0.2), flag(F, F.L - 2, 0.6, 1 + H + 0.2, 'eu');
}
/** The bricks round the head of a window. */
function arch(F, u, r, y, col) {
  for (let k = 0; k < 6; k++) { const [a, b] = [k, k + 1].map((q) => [(-r * Math.cos((Math.PI * q) / 6)), r * Math.sin((Math.PI * q) / 6)]); F.beam(u + a[0], y + a[1], u + b[0], y + b[1], 0.24, 0, 0.09, col); }
}
/** Two or three classical floors with corner stones, a cornice, and a door between columns. */
const classic = ({ wall, trim = WHITE, floors = 2, H = 4.6, base = 1.2, peak = 3, pat = NEO, face, porch = 4, name, gabled }) => (S, own) => {
  const ring = own[0].rings[0], h = base + floors * H, F = face ? S.face(...face, mean(ring)) : biggest(S, ring), m = F.L / 2;
  S.prism(grow(ring, 0.18), 0, base, RUBBLE, stone), S.prism(ring, base, h, wall, { pat: [pat, 3.1, H], from: base, roof: ROOF, flood: 0.6 });
  for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.16), base + f * H - 0.18, base + f * H + 0.14, trim);
  crown(S, ring, h, { col: trim, out: 0.7, rail: '' }), S.prism(grow(rect(ring), 0.3), h, h + peak, WOOD, { shape: 2, rh: peak - 0.15, roof: TILES });
  for (const E of S.around(ring)) if (E.L > 4) for (const [a, b] of [[-0.12, 0.7], [E.L - 0.7, E.L + 0.12]]) E.box(a, b, -0.4, 0.15, base, h - 0.4, trim);
  if (porch) portico(F, m - porch, m + porch, 4, { v: 2.2, r: 0.3, y0: base, y1: base + H - 1.1, gable: gabled ? 1.8 : 0, col: trim, steps: 6 });
  if (porch && !gabled) balcony(F, m - porch, m + porch, base + H + 0.2, { out: 2.6, stone: true, col: trim });
  if (gabled) F.pediment(m - porch - 1.5, m + porch + 1.5, -3, 0.5, h, 2.6, trim, wall);
  if (name) F.sign(name, m, 0.25, h - 0.95, 0.75, 0x4f4636, { glow: 0.5, serif: 1 });
};
/** The seat of the region: long rows of windows between slabs of pale concrete, seven floors above Pyrros square. */
function region(S, own) {
  const [ring, ...holes] = own[0].rings, W = 0xe0dacc, n = 5, H = 3.6, h = 4.6 + n * H;
  S.prism(grow(ring, -2.2), 0, 4.6, 0x2c363c, { pat: [GLASS, 2.2, 4.4], holes, lit: 0.8 });
  S.prism(grow(ring, -0.7), 4.6, h, 0x3a434a, { pat: [OFFICE, 2.4, H], from: 4.6, holes, roof: ROOF, lit: 0.35 });
  for (let f = 0; f <= n; f++) S.prism(ring, 4.4 + f * H - 0.25, 4.4 + f * H + (f === n ? 1.1 : 0.85), W, { holes, roof: ROOF, flood: 0.4 });
  for (const F of S.around(ring)) if (F.L > 9) F.fins(0.4, F.L - 0.4, Math.round(F.L / 4.8), 0.45, -0.6, 0.15, 0, h, W);
  S.face([-81.8, 37.4], [-46.3, 56.5], mean(ring)).sign('ΠΕΡΙΦΕΡΕΙΑ ΗΠΕΙΡΟΥ', 20, 0.3, h - 0.1, 0.9, 0x34404a, { glow: 0.8 });
}
/** The courts, on the other side of the same square. */
function courts(S, own) {
  const ring = own[0].rings[0], W = 0xddd2ba, h = 13;
  S.prism(ring, 0, h, W, { pat: [SLABS, 1.8, 0.9], roof: ROOF, flood: 0.5 });
  for (const F of S.around(ring)) if (F.L > 8) { F.box(1.5, F.L - 1.5, -0.2, 0.08, 1.4, h - 1.4, 0x2d363c, { pat: [OFFICE, 2.2, 3.8], from: 1.4, lit: 0.35 }), F.fins(1.5, F.L - 1.5, Math.round(F.L / 3.6), 0.6, 0, 0.7, 0, h - 0.8, 0xefe7d5); }
  S.prism(grow(ring, 0.9), h - 0.8, h + 0.4, 0xefe7d5, { roof: ROOF });
  S.face([-24.6, 197.1], [-56.1, 182.3], mean(ring)).sign('ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ', 17, 0.75, h - 0.6, 0.85, 0x4a4438, { glow: 0.6, serif: 1 });
}
/** The archaeological museum by Aris Konstantinidis, 1970: frames of raw concrete, walls of grey stone between them, low under the trees. */
function museum(S, own) {
  const [ring, ...holes] = own[0].rings, C = 0xb9b4a8;
  S.prism(grow(ring, -0.35), 0, 4.6, ASHLAR, { ...stone, holes, roof: ROOF, flood: 0.4 }), S.prism(grow(ring, 0.35), 4.5, 5.5, C, { holes, roof: 0xa29d92 });
  for (const F of S.around(ring)) { if (F.L < 3) continue; const n = Math.max(1, Math.round(F.L / 4)); F.fins(0.2, F.L - 0.2, n, 0.4, -0.5, 0.1, 0, 4.6, C); if (F.L > 9) F.box(F.L * 0.3, F.L * 0.7, -0.5, -0.25, 0.6, 4.4, DARK, { pat: [GLASS, 2, 3.8], lit: 0.7 }); }
  const [x, z] = mean(ring);
  for (const [u, v] of [[-22, 0], [-8, 1], [8, 0], [22, 1]]) S.prism(grow([[x + u - 4, z + v - 4], [x + u + 4, z + v - 4], [x + u + 4, z + v + 4], [x + u - 4, z + v + 4]], 0), 5.4, 7.4, C, { pat: [GLASS, 2, 1.8], from: 5.5, lit: 0.5, roof: 0xa29d92 });
}
/** Litharitsia, a bastion of Ali Pasha, about 1800: slanting walls of great stones on the edge of the hill, and a pavilion on its top. */
function litharitsia(S, own) {
  const ring = own[0].rings[0];
  for (const [d, a, b] of [[1, 0, 3], [0.6, 3, 6], [0.2, 6, 9.4]]) S.prism(grow(ring, d), a, b, ASHLAR, { ...stone, pat: [ROUGH, 1.3, 0.55], roof: 0x9c9686 });
  S.prism(grow(ring, 0.5), 9.2, 9.6, PALE), S.prism(grow(ring, 0.2), 9.6, 10.5, ASHLAR, { ...stone, holes: [grow(ring, -0.7)], roof: PALE });
  S.prism(grow(ring, -4.5), 9.4, 13, 0x36404a, { pat: [GLASS, 2.4, 3.4], lit: 0.95 }), S.prism(grow(ring, -3.4), 13, 13.6, 0xe8e4d8, { roof: ROOF });
}
/** A mosque of the town: a room under a dome with a porch of three little ones; the minaret is no more. */
const mosque = ({ face, r = 5.6, h = 7.2, porch = true, wall = ASHLAR }) => (S, own) => {
  const q = rect(own[0].rings[0]), F = S.face(...face, mean(q)), D = Math.min(S.face(q[1], q[2], mean(q)).L, 40), deep = porch ? 4.6 : 0, [x, z] = F.at(F.L / 2, -(deep + (D - deep) / 2));
  F.box(0, F.L, -Math.max(D, 2 * r + deep), -deep, 0, h, wall, { pat: [ARCHED, 3.8, 3.2], from: 1, roof: TILES, flood: 0.7, lit: 0.2 }), F.box(-0.25, F.L + 0.25, -Math.max(D, 2 * r + deep) - 0.25, -deep + 0.25, h - 0.2, h + 0.25, PALE, { roof: TILES });
  dome(S, [x, z], r, h + 0.2, { drum: 1.4 });
  if (!porch) return;
  F.box(0, F.L, -deep, -0.2, 0, 4.9, wall, { pat: [ARCADE, F.L / 3, 4.8], from: 0, roof: TILES, lit: 0.5, flood: 0.7 }), F.box(-0.2, F.L + 0.2, -deep, 0.1, 4.8, 5.15, PALE, { roof: TILES });
  for (const k of [1, 3, 5]) dome(S, F.at((F.L * k) / 6, -deep / 2), 1.8, 5.1, { drum: 0.35, windows: false });
};

// ---------------------------------------------------------------- churches
/** The churches of Epirus after 1830 are long halls of grey stone under one low roof, with a gallery of arches along the side and a bell tower that stands by itself. */
const basilica = ({ q, h = 8.4, wall = ASHLAR, tower, tall = 17, side = 0, rise = 3.4 }) => (S, own) => {
  const ring = own[0].rings[0], Q = q || rect(ring);
  S.prism(ring, 0, h, wall, { pat: [ARCHED, 3.8, 4.4], from: 2, roof: TILES, flood: 0.6, lit: 0.3 }), S.prism(grow(ring, 0.15), 0, 0.9, RUBBLE, stone), S.prism(grow(ring, 0.25), h - 0.35, h, PALE, { roof: TILES });
  S.prism(grow(Q, 0.7), h, h + rise, WOOD, { shape: 2, rh: rise - 0.15, roof: TILES });
  const F = S.faces(Q)[side];
  F.box(1, F.L - 1, 0, 3.2, 0, 4.4, wall, { pat: [ARCADE, 3.4, 4.2], from: 0.1, shape: 3, rh: 0.9, dir: (F.along() + 90) % 360, roof: TILES, lit: 0.5 });
  if (!tower) return;
  const [x, z] = tower, sq = (r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
  S.prism(sq(2.3), 0, tall * 0.55, wall, { ...stone, flood: 0.8 });
  for (let k = 0; k < 2; k++) { const y = tall * (0.55 + 0.22 * k); S.prism(sq(2.1 - k * 0.15), y, y + tall * 0.22, wall, { pat: [ARCHED, 1.9, tall * 0.2], from: y + 0.2, flood: 0.9, lit: 0.1 }), S.prism(sq(2.5 - k * 0.15), y - 0.15, y + 0.2, PALE); }
  S.prism(sq(2.4), tall * 0.99, tall * 0.99 + 0.3, PALE), S.prism(sq(2.3), tall, tall + 2.6, TILES, { shape: 6, rh: 2.5, roof: TILES }), S.prism(circle(x, z, 0.08, 6), tall + 2.5, tall + 4, GOLD);
  S.block(sq(2.4));
};

// ---------------------------------------------------------------- houses and hotels
/** A mansion of a merchant: stone below with small barred windows, plaster and wood above, rooms that hang over the street. */
const mansion = ({ wall = 0xe9e1cf, h = 8.6, bays = [0.12, 0.38, 0.62, 0.88], face }) => (S, own) => {
  const ring = own[0].rings[0], F = face ? S.face(...face, mean(ring)) : biggest(S, ring);
  hall(S, ring, h, { wall, pat: [SHUTTERS, 2.1, 3.4], from: 4.4, rise: 2.8, eave: 1.1, corner: 0 });
  S.prism(grow(ring, 0.05), 0, 4.2, ASHLAR, { pat: [PUNCHED, 3.2, 3.6], from: 0.7, lit: 0.2, flood: 0.5 }), S.prism(grow(ring, 0.15), 4.1, 4.35, WOOD);
  for (let k = 0; k < bays.length; k += 2) F.box(F.L * bays[k], F.L * bays[k + 1], 0, 1.1, 4.2, h, wall, { pat: [SHUTTERS, 1.8, 3.6], from: 4.4 }), F.box(F.L * bays[k] - 0.1, F.L * bays[k + 1] + 0.1, 0, 1.2, 4, 4.25, WOOD), F.box(F.L * bays[k] - 0.4, F.L * bays[k + 1] + 0.4, 0, 1.9, h, h + 0.2, WOOD);
  F.box(F.L / 2 - 1.3, F.L / 2 + 1.3, 0, 0.15, 0, 3.4, WOOD), archway(F, F.L / 2, 1.4, 0, 0.3, 2.2, 4, PALE, { n: 8, ring: 0.35 });
};
/** Hotels in the dress of the old mansions. */
const resort = ({ wall, floors, name, stoneFloor = true, face, at }) => (S, own) => {
  const ring = own[0].rings[0], H = 3.5, h = 0.6 + floors * H, F = face ? S.face(...face, mean(ring)) : biggest(S, ring);
  S.prism(ring, 0, h, wall, { pat: [SHUTTERS, 2.6, H], from: 0.6, roof: TILES, flood: 0.5, lit: 0.5 });
  if (stoneFloor) S.prism(grow(ring, 0.12), 0, 0.6 + H, ASHLAR, { pat: [ARCADE, 4, H], from: 0.5, lit: 0.8 }), S.prism(grow(ring, 0.25), 0.6 + H, 0.9 + H, PALE);
  S.prism(grow(ring, 1), h - 0.1, h + 0.25, WOOD, { roof: TILES }), S.prism(grow(ring, -2.5), h + 0.2, h + 3, WOOD, { roof: TILES, shape: ring.length < 6 ? 2 : 0, rh: 2.6 });
  for (const E of S.around(ring)) if (E.L > 13) for (let k = 0, n = Math.round(E.L / 9); k < n; k++) { const u = (E.L * (k + 0.5)) / n; E.box(u - 2, u + 2, 0, 1.1, 0.9 + H, h - 0.1, wall, { pat: [SHUTTERS, 2, H], from: 0.6 + H }), E.box(u - 2.1, u + 2.1, 0, 1.2, 0.7 + H, 0.95 + H, WOOD); }
  F.sign(name, at ?? F.L / 2, 1.3, h - 0.9, 1.1, 0x4a3420, { glow: 1, serif: 1 });
};
/** Plain modern houses on the square that everybody knows. */
const modern = ({ h, wall = 0xe6e0d2, name, bay = 3.2, face, glow = 1, ground = 4.4 }) => (S, own) => {
  const ring = own[0].rings[0], F = face ? S.face(...face, mean(ring)) : biggest(S, ring);
  S.prism(grow(ring, -0.8), 0, ground, 0x2b343a, { pat: [GLASS, 2.4, ground], lit: 0.9 }), S.prism(ring, ground, h, wall, { pat: [PUNCHED, bay, 3.3], from: ground, roof: ROOF, flood: 0.4 }), S.prism(grow(ring, 0.4), h - 0.3, h + 0.6, WHITE, { roof: ROOF });
  for (const E of S.around(ring)) if (E.L > 7) for (let y = ground + 3.3; y < h - 1; y += 3.3) E.box(0.6, E.L - 0.6, 0, 1.1, y - 0.1, y + 0.08, 0xd6d0c2), E.box(0.6, E.L - 0.6, 1.02, 1.1, y + 0.08, y + 1, 0x7d8488);
  F.sign(name, F.L / 2, 0.45, h - 0.6, 1.1, 0x3a4650, { glow });
};
/** The little open theatre at the lake: rows of stone in a half circle. */
function skala(S) {
  const [x, z] = [582, -399.4];
  for (let k = 0; k < 7; k++) {
    const r = 7.5 + k * 1.5, arc = (q) => Array.from({ length: 15 }, (_, i) => { const a = Math.PI + (Math.PI * i) / 14; return [x + Math.cos(a) * q, z + Math.sin(a) * q]; });
    S.prism([...arc(r + 1.5), ...arc(r).reverse()], 0, 0.45 * (k + 1), k % 2 ? PALE : ASHLAR);
  }
}

export const IOANNINA = [
  ['Τζαμί Ασλάν Πασά', ['w250046071'], aslan],
  ['Τάφος Ασλάν Πασά', ['w502857703'], turbe],
  ['Μεντρεσές', ['w319723210'], medrese],
  ['Βιβλιοθήκη', ['w1353154343'], library],
  ['Σουφαρί Σεράι', ['w319713922'], soufari],
  ['Οθωμανικά Λουτρά', ['w319713924'], baths],
  ['Φετιχιέ Τζαμί', ['w248903492'], fethiye],
  ['Τάφος Αλή Πασά', ['w250047225'], tomb],
  ['Βυζαντινό Μουσείο', ['w250047226'], serai],
  ['Πύργος του Βοημούνδου', ['w319699454'], bohemond],
  ['Θησαυροφυλάκιο', ['w319713915'], treasury],
  ['Μαγειρεία', ['w319713917'], kitchens],
  ['Μουσείο Αργυροτεχνίας', ['w613586031'], silver],
  ['Άγιοι Ανάργυροι', ['w319713919'], basilica({ h: 5.4, rise: 2.4 })],
  ['Πύλη Κάστρου', ['w319713909'], gate],
  ['Ρολόι Ιωαννίνων', [], rologi, [[116.6, -82.4], [123.4, -82.4], [123.4, -75.6], [116.6, -75.6]]],
  ['Δημαρχείο', ['w249840156'], townhall],
  ['Ζωσιμαία Βιβλιοθήκη', ['w334492070'], classic({ wall: 0xe8d5ac, face: [[43.2, -162.8], [51.7, -148.1]], porch: 3, name: 'ΖΩΣΙΜΑΙΑ ΒΙΒΛΙΟΘΗΚΗ' })],
  ['Ζωσιμαία Σχολή', ['w601829020'], classic({ wall: 0xd9c9a6, floors: 2, H: 5.4, base: 1.8, gabled: true, name: 'ΖΩΣΙΜΑΙΑ ΣΧΟΛΗ' })],
  ['Ζωσιμαία Ακαδημία', ['w249941975'], classic({ wall: ASHLAR, trim: PALE, pat: ARCHED, floors: 3, H: 4.4, porch: 4, name: 'ΖΩΣΙΜΑΙΑ ΠΑΙΔΑΓΩΓΙΚΗ ΑΚΑΔΗΜΙΑ', peak: 0.4 })],
  ['Καπλάνειος Σχολή', ['w463566887'], classic({ wall: ASHLAR, trim: PALE, H: 4.8, name: 'ΚΑΠΛΑΝΕΙΟΣ ΣΧΟΛΗ' })],
  ['Παπαζόγλειος Σχολή', ['w463566917'], classic({ wall: 0xe6c98f, H: 4.7, porch: 3, gabled: true, name: 'ΠΑΠΑΖΟΓΛΕΙΟΣ' })],
  ['Οικία Πυρσινέλλα', ['w613586011'], classic({ wall: 0xe3b98d, H: 4.3, porch: 2.4 })],
  ['Λαογραφικό Μουσείο', ['w613758441'], mansion({})],
  ['Περιφέρεια Ηπείρου', ['r3359318'], region],
  ['Δικαστικό Μέγαρο', ['r3359317'], courts],
  ['Λέσχη Αξιωματικών', ['w784449601'], classic({ wall: 0xe5cfa0, floors: 3, H: 4.2, face: [[-8.4, 13.5], [-26.5, 32.9]], name: 'ΛΕΣΧΗ ΑΞΙΩΜΑΤΙΚΩΝ' })],
  ['Τράπεζα της Ελλάδος', ['w609922696'], classic({ wall: 0xd8cdb4, trim: MARBLE, floors: 3, H: 4.4, face: [[168.9, -144.2], [142.3, -157.8]], porch: 0, name: 'ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ' })],
  ['Όαση', ['w630799899'], modern({ h: 4.9, ground: 4, name: 'ΟΑΣΗ', wall: WHITE })],
  ['Olympic', ['w372402278'], modern({ h: 21.4, name: 'OLYMPIC' })],
  ['Αρχαιολογικό Μουσείο', ['r3360117'], museum],
  ['Λιθαρίτσια', ['w614234749'], litharitsia],
  ['Πνευματικό Κέντρο', ['w614280405'], modern({ h: 11, bay: 4, wall: 0xcfc6b4, name: 'ΠΝΕΥΜΑΤΙΚΟ ΚΕΝΤΡΟ ΔΗΜΟΥ ΙΩΑΝΝΙΤΩΝ', glow: 0.6, face: [[236, 13.8], [249.3, 40.7]] })],
  ['Τζαμί Βελή Πασά', ['w614280404'], mosque({ face: [[182.6, 24.8], [191.4, 22.3]], r: 4.1, h: 6.4, porch: false })],
  ['Τζαμί Καλούτσιανης', ['w1263881592'], mosque({ face: [[134, 458.9], [123, 469.9]], r: 5 })],
  ['Μητρόπολη Ιωαννίνων', ['w658708355'], basilica({ h: 10.4, rise: 4.2, tower: [341, -271], tall: 23, side: 2, q: [[299, -268.8], [335.2, -268], [337, -243.6], [300, -242]] })],
  ['Άγιος Νικόλαος Αγοράς', ['w463566957'], basilica({ h: 8.2, tower: [120, -608], tall: 16 })],
  ['Αρχιμανδρειό', ['w601829021'], basilica({ h: 9, tower: [-680, -612], tall: 19 })],
  ['Αγία Αικατερίνη', ['w601829019'], basilica({ h: 7.6, tower: [-576, -591], tall: 14 })],
  ['Αγία Μαρίνα', ['w614280403'], basilica({ h: 8.4, tower: [242, 214], tall: 17 })],
  ['Grand Serai', ['w601354508'], resort({ wall: 0xe8cf9f, floors: 4, name: 'GRAND SERAI', face: [[-78.6, 544.3], [-22, 547.5]] })],
  ['Du Lac', ['w614220567'], resort({ wall: 0xeadfc6, floors: 4, name: 'DU LAC', face: [[698.2, 623.2], [713.4, 659]] })],
  ['Θεατράκι Σκάλας', ['w890496016'], skala],
];
