// The buildings one knows Komotini by. Same table and same words as in famous.mjs, which adds these for that city.
import { archway, balcony, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, GLASS, NEO, OFFICE, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, TILES, WHITE, circle, grow, portico, range, rect } from './site.mjs';

const STONE = 0xcdbd9c, BRICK = 0xa9684c, LEAD = 0x8d9190, ROOF = 0xb4aca0, GOLD = 0xc9a640;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const square = (x, z, half, d = [1, 0]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (d[0] * a - d[1] * b) * half, z + (d[1] * a + d[0] * b) * half]);
/** The wall of a ring that looks most towards a point: the street, the square. */
const towards = (S, ring, [x, z]) => S.around(ring).filter((F) => F.L > 5).reduce((best, F) => { const m = F.at(F.L / 2, 0), l = Math.hypot(x - m[0], z - m[1]) || 1, k = (F.n[0] * (x - m[0]) + F.n[1] * (z - m[1])) / l + F.L / 60; return !best || k > best.k ? { F, k } : best; }, null).F;

/** A slender minaret with a pointed cap. balconies: how high each of them is. */
function minaret(S, x, z, { h, r = 1.25, balconies, col = 0xe3d8c0, base = 7 }) {
  const o = { pat: [ROUGH, 0.8, 0.4], flood: 0.8, lit: 0 };
  S.prism(circle(x, z, r * 1.75, 8), 0, base, STONE, o), S.prism(circle(x, z, r * 1.6, 12), base, base + 1.6, col, { shape: 6, rh: 1.5 });
  S.prism(circle(x, z, r, 16), base, h, col, o);
  for (const y of balconies) {
    for (const [k, a, b] of [[1.18, -1, -0.65], [1.4, -0.65, -0.3], [1.62, -0.3, 0.05]]) S.prism(circle(x, z, r * k, 16), y + a, y + b, col, { flood: 0.9 });
    S.prism(circle(x, z, r * 1.66, 16), y + 0.05, y + 1.1, col, { pat: [SLOTS, 0.35, 1], from: y + 0.05, lit: 0, flood: 0.9, holes: [circle(x, z, r * 1.5, 16)] });
  }
  S.prism(circle(x, z, r * 1.12, 16), h, h + 0.3, col), S.prism(circle(x, z, r * 1.18, 16), h + 0.3, h + 5, LEAD, { shape: 6, rh: 4.6, roof: LEAD });
  S.prism(circle(x, z, 0.07, 6), h + 4.7, h + 6, GOLD), S.prism(circle(x, z, 0.22, 8), h + 5.2, h + 5.6, GOLD);
}
/** A lead dome on an eight-sided drum with small windows. */
function dome(S, x, z, r, y, { drum = 2, wall = STONE, rise = r * 0.8, tip = true } = {}) {
  S.prism(circle(x, z, r + 0.5, 8), y, y + drum, wall, { pat: [ARCHED, 3, drum], from: y, flood: 0.7, lit: 0.3 }), S.prism(circle(x, z, r + 0.75, 8), y + drum - 0.25, y + drum + 0.1, WHITE, { roof: LEAD });
  S.prism(circle(x, z, r, 28), y + drum, y + drum + rise, LEAD, { shape: 5, rh: rise - 0.05, roof: LEAD });
  if (tip) S.prism(circle(x, z, 0.08, 6), y + drum + rise - 0.2, y + drum + rise + 1.7, GOLD), S.prism(circle(x, z, 0.24, 8), y + drum + rise + 0.5, y + drum + rise + 0.9, GOLD);
}

// ---------------------------------------------------------------- the old market
const CLOCK = [90, -96.4], TURN = [0.728, -0.685];
/** The clock tower, 1884, a gift of Abdul Hamid II: 25 m of plaster, one storey narrower than the one below. */
function clock(S) {
  const [x, z] = CLOCK, wall = 0xf0e4c6, o = { flood: 0.95, lit: 0 }, q = (h) => square(x, z, h, TURN);
  S.prism(q(2.55), 0, 1.1, 0xc8bfae, o);
  let y = 1.1;
  for (const [half, h] of [[2.3, 5.6], [2.05, 5], [1.85, 4.6]]) {
    const ring = q(half);
    S.prism(ring, y, y + h, wall, o);
    for (const F of S.faces(ring)) {
      for (const [a, b] of [[-0.08, 0.5], [F.L - 0.5, F.L + 0.08]]) F.box(a, b, -0.4, 0.12, y, y + h - 0.35, WHITE, o);
      if (h < 5.6) pane(F, F.L / 2, 1.5, y + 0.9, y + h - 0.9, ARCHED, wall, { v: 0.03, flood: 0.95, lit: 0.5 });
      else F.box(F.L / 2 - 0.7, F.L / 2 + 0.7, 0, 0.08, 0, 2.9, 0x4d3a28), archway(F, F.L / 2, 0.7, 0, 0.16, 2.9, 4, WHITE, { n: 8, ring: 0.2 });
    }
    y += h;
    S.prism(grow(ring, 0.45), y - 0.35, y + 0.05, WHITE, o), S.prism(grow(ring, 0.2), y - 0.6, y - 0.35, WHITE, o);
  }
  // the clock itself looks four ways
  const box = q(1.7);
  S.prism(box, y, y + 3, wall, o);
  for (const F of S.faces(box)) {
    // discs are upright: made of level slices
    for (const [r, v, c, glow] of [[1.15, 0.1, 0x3a332a, 0.4], [1, 0.15, 0xfbf6e8, 1]]) for (let k = 0; k < 10; k++) { const a = -r + (k * 2 * r) / 10, b = a + r / 5, w = Math.sqrt(Math.max(0.01, r * r - ((a + b) / 2) ** 2)); F.box(F.L / 2 - w, F.L / 2 + w, 0, v, y + 1.45 + a, y + 1.45 + b, c, { flood: glow }); }
    F.beam(F.L / 2, y + 1.42, F.L / 2 + 0.5, y + 1.75, 0.12, 0.15, 0.19, 0x1d1a16), F.box(F.L / 2 - 0.05, F.L / 2 + 0.05, 0.15, 0.19, y + 1.45, y + 2.3, 0x1d1a16);
  }
  y += 3;
  S.prism(grow(box, 0.5), y - 0.3, y + 0.1, WHITE, o);
  // an open lantern with the bell, under a small cap
  const top = q(1.35);
  for (const p of top) S.prism(circle(p[0] * 0.86 + x * 0.14, p[1] * 0.86 + z * 0.14, 0.24, 8), y, y + 2, WHITE, o);
  S.prism(circle(x, z, 0.45, 12), y + 0.8, y + 1.6, 0x6b5b3a, { shape: 5, rh: 0.6 });
  S.prism(grow(top, 0.3), y + 2, y + 2.35, WHITE, o), S.prism(circle(x, z, 1.5, 16), y + 2.35, y + 4, LEAD, { shape: 5, rh: 1.5, roof: LEAD }), S.prism(circle(x, z, 0.06, 6), y + 3.9, y + 5, GOLD);
}
/** The Yeni Mosque: cut stone, one dome, a thin minaret, and before it the two floors with tall windows that were added in 1902. */
function yeni(S, own) {
  const ring = own[0].rings[0], c = mean(ring), F = S.face([61.8, -102.5], [78.6, -118.3], c), L = F.L, wall = 0xe9dcc0, o = { pat: [SLABS, 1.1, 0.5], flood: 0.8, lit: 0 };
  // the hall with its dome
  F.box(L - 14.4, L - 1.6, -19.2, -7.6, 0, 10.6, STONE, { ...o, roof: LEAD }), F.box(L - 14.7, L - 1.3, -19.5, -7.4, 10.4, 10.9, WHITE, { roof: LEAD });
  for (const q of [S.face(F.at(L - 14.4, -19.2), F.at(L - 1.6, -19.2), c), S.face(F.at(L - 1.6, -19.2), F.at(L - 1.6, -7.6), c)]) for (const u of [0.28, 0.72]) pane(q, q.L * u, 1.9, 1.6, 4.6, PUNCHED, STONE, { v: 0.04, flood: 0.8, lit: 0.6 }), pane(q, q.L * u, 1.6, 6, 8.6, ARCHED, STONE, { v: 0.04, flood: 0.8, lit: 0.6 });
  dome(S, ...F.at(L - 8, -13.4), 5.9, 10.9);
  // the front: two floors, flat roof, pilasters
  F.box(0, L, -8, 0, 0, 0.9, 0xb8b1a2), F.box(0, L, -8, 0, 0.9, 8.8, wall, { pat: [NEO, 2.9, 3.9], from: 0.9, roof: ROOF, flood: 0.75, lit: 0.6 });
  F.box(-0.4, L + 0.4, -8.4, 0.4, 8.5, 9, WHITE, { roof: ROOF, flood: 0.8 }), F.box(-0.1, L + 0.1, -8.1, 0.12, 4.7, 5, WHITE);
  for (const u of range(0.3, L - 0.3, 9)) F.box(u - 0.25, u + 0.25, 0, 0.16, 0.9, 8.5, WHITE, { flood: 0.8 });
  F.box(2, 8.6, -18, -8, 0, 5.2, wall, { pat: [ARCHED, 2.4, 4], from: 0.6, roof: TILES, shape: 3, rh: 0.9, flood: 0.6 });
  F.box(L / 2 - 1.5, L / 2 + 1.5, 0, 0.5, 0, 4.5, WHITE, { flood: 0.8 }), F.box(L / 2 - 0.9, L / 2 + 0.9, 0.4, 0.55, 0, 3.4, 0x3c5a45);
  minaret(S, ...F.at(L - 15.8, -9.6), { h: 27, balconies: [20.5], base: 9 });
}
/** The Eski Mosque: courses of brick and stone, pointed windows, and two balconies on the minaret since 1919. */
function eski(S, own) {
  const ring = own[0].rings[0], c = mean(ring), x0 = -157.3, x1 = -138.2, wall = 0xd2b691, o = { pat: [ROUGH, 0.9, 0.45], flood: 0.75, lit: 0 };
  const hall = [[x0 + 1.5, -210.6], [x1, -210.6], [x1, -193.4], [x0 + 1.5, -193.4]], front = [[x0, -225.8], [x1, -225.8], [x1, -210.6], [x0, -210.6]];
  S.prism(hall, 0, 9.4, wall, { ...o, roof: LEAD }), S.prism(grow(hall, 0.3), 9.2, 9.7, 0xe0d0b0, { roof: LEAD });
  for (const F of S.faces(hall)) {
    for (let y = 1; y < 9; y += 1.15) F.box(0, F.L, -0.1, 0.05, y, y + 0.24, BRICK, { flood: 0.7 });
    for (const u of [0.2, 0.5, 0.8]) pane(F, F.L * u, 1.9, 1.5, 4.4, PUNCHED, wall, { v: 0.08, flood: 0.8, lit: 0.6 }), pane(F, F.L * u, 1.6, 5.8, 8.2, ARCHED, wall, { v: 0.08, flood: 0.8, lit: 0.6 });
  }
  dome(S, ...mean(hall), 7, 9.7, { wall, drum: 2.2 });
  S.prism(front, 0, 8, 0xeee3cc, { pat: [ARCHED, 2.6, 3.8], from: 0.5, flood: 0.6, lit: 0.6, roof: ROOF }), S.prism(grow(front, 0.6), 7.9, 8.2, 0x6d4f38), S.prism(grow(front, 0.6), 8.2, 11, TILES, { shape: 2, rh: 2.6, roof: TILES });
  const E = S.face(front[1], front[2], c);
  E.box(E.L / 2 - 2.6, E.L / 2 + 2.6, 0, 2.2, 3.9, 4.2, WHITE), E.columns([E.L / 2 - 2.2, E.L / 2 + 2.2], 1.8, 0.2, 0, 3.9, WHITE, 10), E.box(E.L / 2 - 1, E.L / 2 + 1, 0, 0.1, 0.2, 3.2, 0x4a3324);
  minaret(S, x0 + 1.7, -194, { h: 28, r: 1.3, balconies: [16.5, 22.5], base: 9.5 });
}
/** The Kayali Mosque with its school, 1730: low walls round a yard, a tiled roof. */
function kayali(S, own) {
  const ring = own[0].rings[0], q = [[-197, -366], [-182, -357], [-190, -343], [-205, -352]];
  S.prism(ring, 0, 2.3, 0xe6dac2, { roof: 0x9c9482, holes: [grow(ring, -0.4)] }), S.prism(q, 0, 7, 0xeee4cd, { pat: [ARCHED, 2.8, 5], from: 0.8, flood: 0.6, lit: 0.5 }), S.prism(grow(q, 0.8), 7, 10, TILES, { shape: 2, rh: 2.9, roof: TILES });
  minaret(S, -188.5, -339.5, { h: 20, r: 1, balconies: [15.5], base: 6 });
}
/** The Imaret, about 1370, where the poor were fed; now the museum of the church. Low, of brick and stone, with a dome over the middle. */
function imaret(S, own) {
  const ring = own[0].rings[0], wall = 0xc79a78, o = { pat: [ROUGH, 0.8, 0.36], flood: 0.7, lit: 0 }, c = mean(ring);
  S.prism(ring, 0, 6, wall, { ...o, roof: TILES }), S.prism(grow(ring, 0.12), 0, 0.9, STONE, o), S.prism(grow(ring, 0.28), 5.8, 6.2, 0xb9795a, { roof: TILES });
  for (const F of S.around(ring)) {
    for (let y = 1.4; y < 5.7; y += 0.95) F.box(0, F.L, -0.1, 0.05, y, y + 0.2, 0xe0ceb0, { flood: 0.7 });
    if (F.L > 5.5) for (let k = 0, n = Math.round(F.L / 5); k < n; k++) pane(F, (F.L * (k + 0.5)) / n, 1.7, 1.6, 4.4, ARCHED, wall, { v: 0.08, flood: 0.8, lit: 0.6 });
  }
  const [w, m, e] = [[-166, -127.6], [-160, -125.6], [-153.6, -122.9]];
  dome(S, ...m, 3.7, 6.2, { wall, drum: 1.6, rise: 2.7, tip: false });
  for (const [x, z] of [w, e]) { const r = square(x + (x < -160 ? -1.6 : 1.4), z, 3.4, [0.93, 0.37]); S.prism(r, 6, 8.2, TILES, { shape: 6, rh: 2.1, roof: TILES }); }
  const F = S.face([-150.5, -118.7], [-147.2, -126.9], c);
  archway(F, F.L / 2, 1.3, 0, 0.2, 2.2, 4.4, 0xe0ceb0, { n: 8, ring: 0.3 });
}

// ---------------------------------------------------------------- inside the fortress
/** The Dormition, 1800: a long low basilica of rubble under one wide tiled roof. */
function cathedral(S, own) {
  const ring = own[0].rings[0], wall = 0xd9c8a6, o = { pat: [ROUGH, 1, 0.45], flood: 0.6, lit: 0 };
  S.prism(ring, 0, 6.6, wall, { ...o, roof: TILES }), S.prism(grow(ring, 0.5), 6.4, 6.9, WHITE, { roof: TILES });
  for (const F of S.around(ring)) if (F.L > 5) for (let k = 0, n = Math.round(F.L / 3.6); k < n; k++) pane(F, (F.L * (k + 0.5)) / n, 1.7, 2.2, 5, ARCHED, wall, { v: 0.05, flood: 0.7, lit: 0.6 });
  S.prism([[-306.6, -226], [-278.9, -213.6], [-285.8, -200.4], [-314, -212.6]], 6.8, 10.6, TILES, { shape: 1, rh: 3.6, roof: TILES });
}
/** The belfry before it, by a Russian architect: white, three floors and a dome. */
function belfry(S) {
  const [x, z] = [-335, -167.5], o = { flood: 0.85, lit: 0 }, d = [0.86, 0.5];
  let y = 0;
  for (const [half, h] of [[2.6, 6.6], [2.3, 5.6], [2, 5]]) {
    const q = square(x, z, half, d);
    S.prism(q, y, y + h, 0xf1e8d2, o);
    for (const F of S.faces(q)) pane(F, F.L / 2, 1.9, y + 1.5, y + h - 0.9, ARCHED, 0xf1e8d2, { v: 0.04, ...o }), F.box(-0.08, 0.5, -0.3, 0.12, y, y + h, WHITE, o), F.box(F.L - 0.5, F.L + 0.08, -0.3, 0.12, y, y + h, WHITE, o);
    y += h;
    S.prism(grow(q, 0.4), y - 0.4, y + 0.05, WHITE, o);
  }
  S.prism(circle(x, z, 1.9, 12), y, y + 1.2, 0xf1e8d2, o), S.prism(circle(x, z, 2, 20), y + 1.2, y + 3.4, LEAD, { shape: 5, rh: 2.1, roof: LEAD }), S.prism(circle(x, z, 0.09, 6), y + 3.3, y + 5, GOLD), S.prism(square(x, z, 0.38, d), y + 4.3, y + 4.45, GOLD);
}

// ---------------------------------------------------------------- mansions and public buildings
/** A house of a rich merchant: plinth, plaster, white trimmings, tiled roof, a balcony or a porch towards the street at `to`. */
const mansion = ({ wall, trim = WHITE, floors = 2, h = 1.2 + floors * 4.1, pat = NEO, to, porch, gable, tiles = TILES, wood, sign, base = 1.2, turret }) => (S, own) => {
  const ring = own[0].rings[0], H = (h - base) / floors, F = to ? towards(S, ring, to) : S.around(ring).reduce((a, f) => (f.L > a.L ? f : a)), m = F.L / 2, edge = wood ? 0x6d4f38 : trim;
  S.prism(grow(ring, 0.14), 0, base, 0xb8b1a2), S.prism(ring, base, h, wall, { pat: [pat, 2.7, H], from: base, flood: 0.55, lit: 0.45, roof: ROOF });
  for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.13), base + f * H - 0.16, base + f * H + 0.12, edge);
  S.prism(grow(ring, 0.65), h - 0.35, h + 0.1, edge, { roof: ROOF }), S.prism(grow(ring.length > 5 ? rect(ring) : ring, 0.5), h + 0.1, h + 3, 0x5d4a3c, { shape: 2, rh: 2.7, roof: tiles });
  for (const E of S.around(ring)) if (E.L > 4 && !wood) for (const [a, b] of [[-0.1, 0.5], [E.L - 0.5, E.L + 0.1]]) E.box(a, b, -0.4, 0.14, base, h - 0.35, trim);
  if (wood) F.box(m - F.L * 0.28, m + F.L * 0.28, 0, 1.1, base + H - 0.2, h - 0.2, wall, { pat: [SHUTTERS, 1.9, H], from: base + H, flood: 0.5 }), F.box(m - F.L * 0.28 - 0.1, m + F.L * 0.28 + 0.1, 0, 1.2, base + H - 0.35, base + H - 0.15, edge);
  else if (porch) {
    const w = Math.min(3.4, F.L * 0.24);
    F.box(m - w, m + w, 0, 2.2, 0, base, 0xd9d2c2), F.steps(m - w, m + w, 2.2, 6, 0xd9d2c2, base / 6), F.columns(range(m - w + 0.4, m + w - 0.4, porch), 1.8, 0.27, base, base + H - 0.2, trim, 12), balcony(F, m - w - 0.1, m + w + 0.1, base + H - 0.05, { stone: true, out: 2.3, col: trim });
  } else F.box(m - 1.1, m + 1.1, 0, 0.35, 0, base + 3.1, trim), balcony(F, m - 1.9, m + 1.9, base + H, { out: 1, col: trim });
  F.box(m - 0.8, m + 0.8, 0, 0.42, base * 0.8, base + 2.7, 0x4a3324);
  if (gable) F.box(m - gable, m + gable, -3, 0.12, h, h + 1, wall), F.pediment(m - gable - 0.3, m + gable + 0.3, -3.2, 0.5, h + 1, 1.8, trim, wall);
  if (sign) F.sign(sign, m, 0.15, base + H - 0.9, 0.6, 0x4a3a26, { glow: 0.6, serif: 1 });
  if (turret) flag(F, m, -0.4, h + (gable ? 2.6 : 2.8), 'gr', 3.6);
};
/** The mansion of the Tsanaklis family, 1907: peach walls, green sashes, columns on two floors under a gable. */
function tsanakleio(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xf0b48c, green = 0x2f6a4c, h = 13.6, b = 1.5, H = (h - b) / 3, F = S.face([-465.7, -163.9], [-482.5, -145.8], c), m = F.L / 2; // the front looks at Dimokritou
  S.prism(grow(ring, 0.16), 0, b, 0xcfc6b4), S.prism(ring, b, h, wall, { pat: [SHUTTERS, 2.75, H], from: b, flood: 0.7, lit: 0.5, roof: ROOF });
  for (const f of [1, 2]) S.prism(grow(ring, 0.16), b + f * H - 0.18, b + f * H + 0.14, WHITE);
  S.prism(grow(ring, 0.75), h - 0.45, h + 0.15, WHITE, { roof: ROOF }), S.prism(grow(ring, 0.4), h + 0.15, h + 3.2, 0x5d4a3c, { shape: 2, rh: 3, roof: TILES });
  for (const E of S.faces(ring)) {
    for (const [p, q] of [[-0.12, 0.6], [E.L - 0.6, E.L + 0.12]]) E.box(p, q, -0.4, 0.18, b, h - 0.45, WHITE);
    for (let f = 0; f < 3; f++) for (let k = 0, n = Math.round(E.L / 2.75); k < n; k++) { const u = (E.L * (k + 0.5)) / n, y = b + f * H; E.box(u - 0.62, u + 0.62, 0, 0.05, y + 1, y + 3.1, WHITE), E.box(u - 0.5, u + 0.5, 0.04, 0.08, y + 1.1, y + 3, green), pane(E, u, 0.8, y + 1.2, y + 2.9, GLASS, 0x26343f, { v: 0.09, lit: 0.6 }), E.box(u - 0.5, u + 0.5, 0.1, 0.14, y + 2, y + 2.08, green); }
  }
  for (const f of [0, 1]) F.box(m - 3.4, m + 3.4, 0, 2.6, f ? b + H - 0.1 : 0, f ? b + H + 0.15 : b, 0xe9e2d2), F.columns(range(m - 3, m + 3, 4), 2.2, 0.26, f ? b + H + 0.15 : b, b + (f + 1) * H - 0.1, WHITE, 14);
  F.steps(m - 3, m + 3, 2.6, 8, 0xe9e2d2, b / 8), balcony(F, m - 3.4, m + 3.4, b + 2 * H, { stone: true, out: 2.6, col: WHITE }), F.box(m - 3.4, m + 3.4, 2.4, 2.55, b + H + 0.2, b + H + 1.1, WHITE, { pat: [SLOTS, 0.4, 0.9], from: b + H + 0.2, lit: 0 });
  F.box(m - 3.2, m + 3.2, -3, 0.15, h, h + 1.2, wall, { flood: 0.7 }), F.pediment(m - 3.6, m + 3.6, -3.4, 0.6, h + 1.2, 2, WHITE, wall);
  F.box(m - 0.9, m + 0.9, 0, 0.2, b, b + 3.1, green);
}
/** The Government House that Sultan Abdulaziz had built. Two floors with a middle part that stands out on both sides. */
function government(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xead9ae, h = 11.6, b = 1.3, H = (h - b) / 2, F = S.face([184.6, -263.2], [182.5, -255.8], c);
  S.prism(grow(ring, 0.15), 0, b, 0xb8b1a2), S.prism(ring, b, h, wall, { pat: [NEO, 3.1, H], from: b, flood: 0.65, lit: 0.4, roof: TILES }), S.prism(grow(ring, 0.15), b + H - 0.2, b + H + 0.15, WHITE), S.prism(grow(ring, 0.7), h - 0.5, h + 0.15, WHITE, { roof: ROOF });
  for (const E of S.around(ring)) for (const [p, q] of [[-0.12, 0.6], [E.L - 0.6, E.L + 0.12]]) E.box(p, q, -0.3, 0.16, b, h - 0.5, WHITE);
  S.prism(grow([[193.1, -278.7], [209.2, -274.1], [197.7, -234], [181.6, -238.7]], 0.4), h + 0.1, h + 3.6, 0x5d4a3c, { shape: 2, rh: 3.3, roof: TILES });
  for (const K of [F, S.face([208.4, -256.7], [206.2, -249.2], c)]) portico(K, 0.3, K.L - 0.3, 4, { v: 2.6, r: 0.34, y0: b, y1: b + H - 0.6, gable: 0, steps: 7, col: WHITE }), K.box(-0.2, K.L + 0.2, -4, 0.2, h, h + 0.9, wall), K.pediment(-0.5, K.L + 0.5, -4.4, 0.7, h + 0.9, 2.1, WHITE, wall);
  flag(F, F.L / 2, -0.6, h + 2.8, 'gr', 4.4);
}
/** The Astoria, on the square: yellow, three floors, arched doors behind its balconies. */
function astoria(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xf1c95f, h = 12.6, g = 4.4, H = (h - g) / 2;
  S.prism(ring, 0, g, 0xefe3c4, { pat: [ARCADE, 3, g], from: 0, lit: 0.9 }), S.prism(ring, g, h, wall, { pat: [ARCHED, 2.6, H], from: g, flood: 0.7, lit: 0.6, roof: ROOF });
  S.prism(grow(ring, 0.18), g - 0.2, g + 0.15, WHITE), S.prism(grow(ring, 0.14), g + H - 0.12, g + H + 0.12, WHITE), S.prism(grow(ring, 0.6), h - 0.5, h + 0.1, WHITE, { roof: ROOF }), S.prism(grow(ring, 0.1), h + 0.1, h + 0.9, WHITE, { pat: [SLOTS, 0.4, 0.8], from: h + 0.1, lit: 0, roof: ROOF, holes: [grow(ring, -0.3)] });
  for (const F of [S.face([-43.2, 14.6], [-39.3, 25.3], c), S.face([-43.2, 14.6], [-57.6, 19.8], c), S.face([-39.3, 25.3], [-53.7, 30.5], c)]) {
    for (const y of [g + 0.1, g + H + 0.1]) { const n = Math.round(F.L / 3.4); for (let k = 0; k < n; k++) balcony(F, (F.L * (k + 0.14)) / n, (F.L * (k + 0.86)) / n, y, { out: 0.95, col: WHITE }); }
    for (const [p, q] of [[-0.1, 0.5], [F.L - 0.5, F.L + 0.1]]) F.box(p, q, -0.3, 0.15, g, h - 0.5, WHITE);
  }
  S.face([-43.2, 14.6], [-39.3, 25.3], c).sign('ΑΣΤΟΡΙΑ', 5.7, 0.62, h - 0.2, 0.5, 0x5a3b1c, { glow: 0.9, serif: 1 });
}
/** The Archaeological Museum by Aris Konstantinidis, 1976: a frame of bare concrete, white walls in it, hardly higher than the trees. */
function museum(S, own) {
  const ring = own[0].rings[0], C = 0xb9b2a4, W = 0xf1ece0, h = 5.2;
  S.prism(grow(ring, -0.35), 0, h, W, { roof: 0xc6c0b2, flood: 0.5 }), S.prism(grow(ring, 0.7), h, h + 0.85, C, { roof: 0xc6c0b2, flood: 0.4 });
  for (const F of S.around(ring)) {
    const n = Math.max(1, Math.round(F.L / 5));
    F.fins(0, F.L, n, 0.45, -0.35, 0.12, 0, h, C);
    for (let k = 0; k < n; k++) if ((k * 7 + n) % 3) F.box((F.L * k) / n + 0.3, (F.L * (k + 1)) / n - 0.3, -0.4, -0.25, h - 1.5, h - 0.1, 0x26343f, { pat: [GLASS, 1.2, 1.4], lit: 0.6 }); else F.box((F.L * k) / n + 0.3, (F.L * (k + 1)) / n - 0.3, -0.4, -0.25, 0.3, h - 0.1, 0x26343f, { pat: [GLASS, 1.5, 2.4], lit: 0.7 });
  }
  const q = [[-390, 192], [-360, 197], [-363, 212], [-393, 207]];
  S.prism(q, h + 0.8, h + 3, W, { pat: [SLABS, 5, 2.2], flood: 0.4 }), S.prism(grow(q, 0.5), h + 3, h + 3.6, C, { roof: 0xc6c0b2 });
  S.face([-402.2, 226.2], [-383.9, 229.6], mean(ring)).sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ', 9, 0.8, h + 0.42, 0.5, 0x3a3630, { glow: 0.5 });
}
/** Offices of the state from the last decades: bands of windows between bands of plaster. */
const offices = ({ floors, wall, band = 0xe9e4d8, sign, to, glass = 0x2e3a42 }) => (S, own) => {
  const ring = own[0].rings[0], H = 3.6, h = floors * H + 0.6, F = towards(S, ring, to), m = F.L / 2;
  S.prism(grow(ring, -0.5), 0, h, glass, { pat: [OFFICE, 2.3, H], from: 0.4, lit: 0.4, roof: ROOF });
  for (let f = 0; f <= floors; f++) S.prism(ring, Math.max(0, f * H - 0.55), f * H + 0.85, f % 2 ? wall : band, { roof: ROOF, flood: 0.4 });
  for (const E of S.around(ring)) if (E.L > 8) E.fins(0.3, E.L - 0.3, Math.round(E.L / 5.4), 0.6, -0.5, 0.12, 0, h, wall);
  F.box(m - 5, m + 5, -0.4, 4, 4.1, 4.7, band), F.columns([m - 4.4, m + 4.4], 3.4, 0.3, 0, 4.1, band), F.box(m - 3, m + 3, -0.3, 0.2, 0.1, 3.9, 0x20282e, { pat: [GLASS, 1.5, 3.6], lit: 0.9 });
  F.sign(sign, m, 0.2, h - 1, 0.95, 0x3b3a36, { glow: 0.8 }), flag(F, m - 7, 1.4, 0, 'gr', 7.5), flag(F, m + 6, 1.4, 0, 'eu', 7.5);
};
/** The Concert Hall: large plain volumes, the highest over the stage, and a glass front. */
function concert(S, own) {
  const ring = own[0].rings[0], c = mean(ring), W = 0xe8dfca, dark = 0xa8674c, q = rect(ring);
  S.prism(ring, 0, 9.4, W, { pat: [SLABS, 2.4, 1.2], roof: ROOF, flood: 0.5 }), S.prism(grow(ring, 0.25), 9.2, 10, dark, { roof: ROOF });
  const F = S.face(q[0], q[1], c), D = S.face(q[1], q[2], c).L;
  F.box(F.L * 0.3, F.L * 0.72, -D * 0.78, -D * 0.2, 9.4, 14, W, { pat: [SLABS, 2.4, 1.2], roof: ROOF, flood: 0.4 }), F.box(F.L * 0.72, F.L * 0.92, -D * 0.74, -D * 0.26, 9.4, 18.4, dark, { pat: [SLABS, 2.4, 1.2], roof: ROOF, flood: 0.4 });
  const G = S.face([565.5, -1203.7], [589.4, -1182.6], c);
  G.box(1.5, G.L - 1.5, -0.3, 0.12, 0.3, 8, 0x2b3a42, { pat: [GLASS, 2, 3.8], lit: 0.95 }), G.fins(1.5, G.L - 1.5, 7, 0.45, 0, 1.1, 0, 9, W), G.sign('ΜΕΓΑΡΟ ΜΟΥΣΙΚΗΣ ΚΟΜΟΤΗΝΗΣ', G.L / 2, 0.3, 8.6, 0.85, 0x4a3a2a, { glow: 0.9 });
}
/** The railway station: two floors of ochre with stone corners, on the line of 1896 to Constantinople. */
function station(S, own) {
  mansion({ wall: 0xe8bd6c, h: 9.4, to: [-840, 880], pat: ARCHED, base: 0.6, sign: 'ΚΟΜΟΤΗΝΗ' })(S, own);
  const ring = own[0].rings[0], c = mean(ring);
  for (const F of [S.face([-823.1, 881.9], [-830.7, 865.5], c), S.face([-813.3, 877.4], [-820.9, 861], c)]) F.box(-1.5, F.L + 1.5, 0, 3, 3.9, 4.15, 0x7a5a42), F.columns(range(0, F.L, 5), 2.7, 0.1, 0, 3.9, 0x4c6152, 8);
}
/** The bigger churches of the new town: concrete, a cross with a dome and a belfry on each side of the front. */
const church = ({ wall, front, dome: r = 4.6, high = 9 }) => (S, own) => {
  const q = rect(own[0].rings[0]), F = towards(S, q, front), D = (Math.abs(F.L - Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])) < 0.5 ? Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) : Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])), m = F.L / 2, o = { pat: [ARCHED, 3, high - 3], from: 1.6, flood: 0.6, lit: 0.4 };
  S.prism(q, 0, high - 2, wall, { ...o, roof: TILES }), S.prism(grow(q, 0.35), high - 2.2, high - 1.8, WHITE, { roof: TILES });
  F.box(m - 3.6, m + 3.6, -D, 0, high - 2, high + 1.4, wall, { shape: 1, rh: 2.2, roof: TILES, flood: 0.6 }), F.box(0, F.L, -D * 0.62, -D * 0.38, high - 2, high + 1.4, wall, { shape: 1, rh: 2.2, roof: TILES, flood: 0.6 });
  const [x, z] = F.at(m, -D / 2);
  S.prism(circle(x, z, r, 16), high - 1, high + 4.6, wall, { pat: [ARCHED, 1.8, 3], from: high + 1.2, flood: 0.7, lit: 0.5 }), S.prism(circle(x, z, r + 0.3, 16), high + 4.5, high + 4.9, WHITE), S.prism(circle(x, z, r + 0.1, 24), high + 4.9, high + 8.6, TILES, { shape: 5, rh: 3.6, roof: TILES }), S.prism(circle(x, z, 0.08, 6), high + 8.5, high + 10, GOLD);
  for (const u of [1.7, F.L - 1.7]) { const t = F.quad(u - 1.6, u + 1.6, -3.2, 0.2), [a, b] = F.at(u, -1.5); S.prism(t, 0, high + 4, wall, { pat: [ARCHED, 1.6, 3], from: high + 0.6, flood: 0.6, lit: 0.1 }), S.prism(grow(t, 0.3), high + 3.8, high + 4.2, WHITE), S.prism(circle(a, b, 1.5, 12), high + 4.2, high + 6.4, TILES, { shape: 5, rh: 2, roof: TILES }); }
  F.box(m - 1.2, m + 1.2, 0, 0.15, 0, 3.4, 0x4a3324), S.block(q);
};

/** The memorial at the park, 1970, "the Sword": a slab of white marble as high as a house, and on it a sword of metal, its point down. */
const SWORD = [187, 87];
function sword(S) {
  // it looks at the square, to the north-west
  const [x, z] = SWORD, d = [0.66, -0.75], o = { flood: 1, lit: 0 }, F = S.face([x - d[0] * 2.3, z - d[1] * 2.3], [x + d[0] * 2.3, z + d[1] * 2.3], [x + 1.5, z + 1.3]), m = 2.3, steel = 0x8f979c, bronze = 0x6d5a3a;
  for (let k = 0; k < 4; k++) F.box(-4.4 + k * 0.6, 9 - k * 0.6, -4.6 + k * 0.5, 4.6 - k * 0.6, 0, 0.18 * (k + 1), 0xe5dfd2, o);
  for (const [a, b, h, v] of [[0, 1.45, 14.2, 0], [1.5, 3.1, 14.9, -0.12], [3.15, 4.6, 14.2, 0]]) F.box(a, b, -1.7, v, 0.7, h, 0xf5f2ea, { pat: [SLABS, 1.6, 2.4], from: 0.7, ...o });
  F.box(m - 0.36, m + 0.36, 0.1, 0.34, 4.2, 11, steel, o), F.box(m - 0.07, m + 0.07, 0.3, 0.42, 4.2, 11, 0xb9c0c4, o);
  for (let k = 0; k < 5; k++) F.box(m - 0.36 + k * 0.07, m + 0.36 - k * 0.07, 0.1, 0.34, 4.2 - (k + 1) * 0.3, 4.2 - k * 0.3, steel, o);
  F.box(m - 1.5, m + 1.5, 0.06, 0.5, 11, 11.45, bronze, o), F.box(m - 0.17, m + 0.17, 0.1, 0.44, 11.45, 13.2, bronze, o);
  for (let k = 0; k < 4; k++) { const w = [0.26, 0.4, 0.4, 0.26][k]; F.box(m - w, m + w, 0.02, 0.52, 13.2 + k * 0.18, 13.38 + k * 0.18, bronze, o); }
  F.box(-3.4, -0.9, 1.4, 1.9, 0.7, 1.9, 0xf0ebdf, o), F.box(5.5, 8, 1.4, 1.9, 0.7, 1.9, 0xf0ebdf, o);
  F.box(m - 1.1, m + 1.1, 1.5, 2.3, 0.7, 1.15, 0xddd6c6, o);
  flag(F, -2.6, -1, 0.7, 'gr', 8.5), flag(F, 7.2, -1, 0.7, 'gr', 8.5), S.block(F.quad(-1, 5.6, -2.2, 1));
}

const TSANAKLI = [-452, -108], GEORGE = [70, 262];
/** Name, footprints it replaces, recipe, and its outline if the map has it but not as a building. */
export const KOMOTINI = [
  ['Ρολόι', [], clock, square(...CLOCK, 2.6, TURN)],
  ['Γενί Τζαμί', ['w1078013492'], yeni],
  ['Βιβλιοθήκη του Γενί Τζαμί', ['w1078524058'], mansion({ wall: 0xe6d8bb, floors: 1, h: 5.4, base: 0.6, to: [48, -100], pat: ARCHED })],
  ['Εσκί Τζαμί', ['w1078176903'], eski],
  ['Καγιαλί Τζαμί', ['w1586303874'], kayali],
  ['Ιμαρέτ', ['w1078049829'], imaret],
  ['Μητρόπολη', ['w1076877674'], cathedral],
  ['Καμπαναριό', [], belfry, square(-335, -167.5, 2.6, [0.86, 0.5])],
  ['Μητροπολιτικό Μέγαρο', ['w1076877676'], mansion({ wall: 0xf0dfb4, to: [-310, -300], porch: 4, gable: 2.6 })],
  ['Το Σπαθί', [], sword, square(...SWORD, 3.4, [0.66, -0.75])],
  ['Τσανάκλειο', ['w1078021311'], tsanakleio],
  ['Λέσχη Κομοτηναίων', ['w1078071071'], mansion({ wall: 0xf3e3bd, h: 11, to: [-362, -170], porch: 4, gable: 3 })],
  ['Αστόρια', ['w1099665822'], astoria],
  ['Παλαιό Διοικητήριο', ['w1078208289'], government],
  ['Παλαιά Μεραρχία', ['w1080335032'], mansion({ wall: 0xe9cc8a, h: 10.6, to: [277, -235], porch: 4, gable: 3, turret: true })],
  ['Στρατιωτικό Μουσείο', ['w1095379246'], mansion({ wall: 0xe9cc8a, floors: 1, h: 6.2, to: [285, -280] })],
  ['Δικαστικό Μέγαρο', ['w1078199958'], offices({ floors: 4, wall: 0xd8cbb2, sign: 'ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ', to: [190, -315] })],
  ['Δημαρχείο', ['w1079451445'], offices({ floors: 4, wall: 0xe5cfa6, sign: 'ΔΗΜΑΡΧΕΙΟ ΚΟΜΟΤΗΝΗΣ', to: [195, 225] })],
  ['Μειονοτικό Σχολείο', ['w1078223120'], mansion({ wall: 0xecd6a0, h: 11.4, to: [130, -470], porch: 4, gable: 4 })],
  ['1ο Δημοτικό Σχολείο', ['w1206342387'], mansion({ wall: 0xd9c9a4, h: 10.4, to: [-249, -260], base: 1.4 })],
  ['Παλαιό Γυμνάσιο', ['w1087920795'], mansion({ wall: 0xe9c98c, h: 11, to: [385, -212], porch: 4, gable: 3.4, turret: true })],
  ['Αρχαιολογικό Μουσείο', ['w1080791561'], museum],
  ['Βυζαντινό Μουσείο', ['w1080337515'], mansion({ wall: 0xe8d2a8, h: 9.6, to: [270, -75], pat: ARCHED, porch: 4 })],
  ['Μέγαρο Μουσικής', ['w1080330853'], concert],
  ['Δημοτικό Θέατρο', ['w1102625026'], mansion({ wall: 0xefe0bc, h: 9.4, to: [-668, -140], porch: 4, gable: 4 })],
  ['Σιδηροδρομικός Σταθμός', ['w1099651172'], station],
  ['Αγία Σοφία', ['w163089084'], church({ wall: 0xf0dfba, front: [-600, 360] })],
  ['Άγιος Στυλιανός', ['w550150147'], church({ wall: 0xf3e9d2, front: [990, 830] })],
  ['Μέγαρο Στάλιου', ['w1106632537'], mansion({ wall: 0xf2e6cc, h: 10.4, to: [-838, -70], porch: 4, gable: 2.6 })],
  // the merchants of tobacco lived along Tsanakli street, and round Saint George
  ['Αρχοντικό Μαλλιόπουλου', ['w1080341455'], mansion({ wall: 0xe7c58d, to: TSANAKLI })],
  ['Αρχοντικό Ζωίδη', ['w1078535223'], mansion({ wall: 0xf4ead4, to: [-436, -105], gable: 2 })],
  ['Αρχοντικό Ηλιάδη', ['w1078535224'], mansion({ wall: 0xd9a98a, to: [-448, -140] })],
  ['Αρχοντικό Δεμερτζόγλου', ['w1080341456'], mansion({ wall: 0xe9d6a8, to: [-450, -66], porch: 2 })],
  ['Αρχοντικό Πεΐδη', ['w1106528863'], mansion({ wall: 0xeee2ca, wood: true, to: [68, 228], h: 8.4, base: 0.8 })],
  ['Αρχοντικό Ψαρά', ['w1106530160'], mansion({ wall: 0xd8a27c, wood: true, to: [72, 232], h: 8.2, base: 0.8 })],
  ['Αρχοντικό Ζαχαριάδη', ['w1106533805'], mansion({ wall: 0xecd19a, to: GEORGE })],
  ['Αρχοντικό Πιεράκη', ['w1106534248'], mansion({ wall: 0xb9cbd0, to: GEORGE })],
  ['Αρχοντικό Μουζιοπούλου', ['w1106783566'], mansion({ wall: 0xeed9ac, to: [-226, -100] })],
  ['Αρχοντικό Δίντσογλου', ['w1106788962'], mansion({ wall: 0xe0b48e, to: [-245, -108] })],
  ['Αρχοντικό Τελωνίδη', ['w1106788963'], mansion({ wall: 0xf1e8d3, to: [-250, -110] })],
];
