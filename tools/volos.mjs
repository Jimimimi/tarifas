// The buildings one knows Volos by. Same table and same words as in famous.mjs, which adds these for that city.
// Outlines are the map's. Storeys, domes, materials and most colours are from what is written about each; what nobody wrote down is a guess.
import { flag } from './centre.mjs';
import { ARCHED, ARCHES, CONCRETE, GLASS, LOUVRE, MARBLE, NEO, PUNCHED, ROUGH, SHUTTERS, SLABS, TILES, WHITE, circle, doorway, grow, palace, portico, range, rect } from './site.mjs';

const RUBBLE = 0xcdbd9f, ASHLAR = 0xe2d5b8, BRICK = 0xb5714f, CREAM = 0xefe3c6, SLATE = 0x8b8f8c, CROSS = 0x6b6a5f, WOOD = 0x6d4a32;
const SEA = [-0.51, 0.86], HARBOUR = [-0.86, -0.51]; // out over the water, and along it to the harbour
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
/** The wall that looks most in this direction. */
const looking = (faces, [x, z]) => faces.slice().sort((a, b) => b.n[0] * x + b.n[1] * z - a.n[0] * x - a.n[1] * z)[0];
const between = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** A part of a quad: u along its first side, v along its second, both from 0 to 1. */
const part = (q, u0, u1, v0, v1) => { const at = (u, v) => between(between(q[0], q[1], u), between(q[3], q[2], u), v); return [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; };

function dome(S, x, z, r, y, { drum = 2.4, rise = r * 0.85, wall = ASHLAR, col = TILES, n = 24, cross = 1.8, pat = [ARCHED, 1.5, 2.6] } = {}) {
  if (drum) S.prism(circle(x, z, r, n), y, y + drum, wall, { pat, from: y, flood: 0.6 }), S.prism(circle(x, z, r + 0.3, n), y + drum - 0.2, y + drum + 0.15, wall, { flood: 0.6 });
  S.prism(circle(x, z, r + 0.05, n), y + drum + 0.1, y + drum + 0.1 + rise, col, { shape: 5, rh: rise - 0.05, roof: col });
  if (!cross) return;
  const top = y + drum + rise;
  S.prism(circle(x, z, 0.09, 6), top - 0.1, top + cross, CROSS), S.prism([[x - 0.45, z - 0.08], [x + 0.45, z - 0.08], [x + 0.45, z + 0.08], [x - 0.45, z + 0.08]], top + cross * 0.6, top + cross * 0.6 + 0.16, CROSS);
}
/** A square bell tower, storeys of arches one on the other. */
function belfry(S, x, z, w, h, { wall = ASHLAR, trim = WHITE, floors = 4, turn = 0, cap = TILES, round = false } = {}) {
  const q = Array.from({ length: 4 }, (_, k) => [x + Math.cos(turn + (k + 0.5) * 1.5708) * w * 0.7071, z + Math.sin(turn + (k + 0.5) * 1.5708) * w * 0.7071]), H = h / floors;
  S.prism(grow(q, 0.25), 0, 1, trim), S.prism(q, 1, h, wall, { pat: [ROUGH, 0.8, 0.4], flood: 0.7 });
  for (let f = 1; f <= floors; f++) S.prism(grow(q, 0.28), H * f - 0.25, H * f + 0.1, trim, { flood: 0.7 });
  for (const F of S.faces(q)) for (let f = 1; f < floors; f++) {
    const a = w * (f === floors - 1 ? 0.3 : 0.16), m = F.L / 2;
    F.box(m - a - 0.2, m + a + 0.2, -0.1, 0.08, H * f + 0.5, H * (f + 1) - 0.7, trim, { flood: 0.7 }), F.box(m - a, m + a, -0.1, 0.11, H * f + 0.7, H * (f + 1) - 0.95, 0x25221f, { flood: 0.1 });
  }
  if (round) dome(S, x, z, w * 0.4, h, { wall, col: cap, drum: 1.6, n: 12, cross: 1.4, pat: [ARCHED, 1.1, 1.8] });
  else S.prism(grow(q, 0.4), h + 0.1, h + 0.1 + w * 0.55, cap, { shape: 2, rh: w * 0.55 - 0.05, roof: cap }), S.prism(circle(x, z, 0.08, 6), h + w * 0.5, h + w * 0.55 + 1.8, CROSS);
  return q;
}

/** A church with three aisles under tiles, or one with a dome over its cross; the apse looks east. */
const church = ({ wall = ASHLAR, h = 9, nave = 4, domed = 0, towers = 0, tall = 20, tiles = TILES, trim = WHITE, pat = [ARCHED, 3.2, 5.4], stone = false } = {}) => (S, own) => {
  const q = rect(own[0].rings[0]), F = S.faces(q), east = looking([F[1], F[3]], [1, 0]), west = east === F[1] ? F[3] : F[1], [cx, cz] = mean(q), W = F[1].L, L = F[0].L;
  S.prism(grow(q, 0.2), 0, 0.9, 0xb8b1a2), S.prism(q, 0.9, h, wall, { pat, from: 1.6, flood: 0.6 }), S.prism(grow(q, 0.35), h - 0.35, h + 0.1, trim);
  if (stone) for (let y = 2.2; y < h - 1; y += 1.5) S.prism(grow(q, 0.03), y, y + 0.22, BRICK, { flood: 0.5 });
  S.prism(grow(q, 0.5), h + 0.1, h + 2.4, 0x5d4a3c, { shape: 2, rh: 2.2, roof: tiles });
  // the nave stands above the aisles, with a row of windows of its own
  const n = part(q, 0.02, 0.98, 0.29, 0.71), t = part(q, 0.4, 0.64, 0, 1), y = h + nave;
  S.prism(n, h, y, wall, { pat: [ARCHED, 2.2, 3], from: h + 0.6, flood: 0.6 }), S.prism(grow(n, 0.4), y, y + W * 0.13, wall, { shape: 1, rh: W * 0.13 - 0.05, dir: F[1].along(), roof: tiles });
  if (domed) {
    S.prism(t, h, y, wall, { pat: [ARCHED, 2.2, 3], from: h + 0.6, flood: 0.6 }), S.prism(grow(t, 0.4), y, y + W * 0.13, wall, { shape: 1, rh: W * 0.13 - 0.05, dir: F[0].along(), roof: tiles });
    dome(S, ...mean(t), domed, y + 0.8, { drum: 3.4, wall, col: tiles, cross: 2.2 });
  }
  const r = Math.min(3.6, W * 0.2), [ax, az] = east.at(W / 2, 0);
  S.prism(circle(ax, az, r, 20), 0, h - 0.6, wall, { pat: [ARCHED, 2, 5.4], from: 1.6, flood: 0.6 }), S.prism(circle(ax, az, r + 0.3, 20), h - 0.6, h + 1.3, tiles, { shape: 6, rh: 1.85, roof: tiles });
  for (const u of [W * 0.2, W * 0.8]) west.box(u - 0.8, u + 0.8, -0.2, 0.08, 0.9, 3.6, WOOD);
  doorway(west, W / 2, { w: 4.4, h: 5.6, door: 0x4b3425, steps: 4 });
  const turn = Math.atan2(F[0].d[1], F[0].d[0]);
  for (let k = 0; k < towers; k++) { const [x, z] = west.at(k ? W - 2.4 : 2.4, -2.3); belfry(S, x, z, 4.3, tall, { wall, turn, cap: tiles, round: domed > 0 }); }
  return { q, west, east, L, W, cx, cz };
};

/** Agios Konstantinos on the quay, by Aristotelis Zachos, 1936: a basilica of pale stone with bands of brick, its tower at the corner. */
const konstantinos = (S, own) => {
  church({ stone: true, h: 8.6, nave: 4.6 })(S, own);
  belfry(S, 783.8, 561.2, 5.2, 25, { floors: 5, turn: 0.567 });
};
/** The cathedral, by Zachos too, 1928-34, with the marble bell tower that Evaristo de Chirico drew for the church before it. */
const nikolaos = (S, [b, tower]) => {
  church({ stone: true, h: 10.6, nave: 4.4, domed: 5.2 })(S, [b]);
  if (tower) belfry(S, ...mean(tower.rings[0]), 5.6, 24, { wall: 0xe9e5da, trim: MARBLE, floors: 4, turn: 0.38, cap: 0x9aa39c, round: true });
};

/** Papastratos, 1935: a tobacco warehouse of five floors on the sea front, two domes on its corners; the university since. */
const papastratos = (S, own) => {
  const [front, delmouzou, third, hall] = own.map((b) => b.rings[0]), wall = 0xf0e4c8, h = 20.5;
  palace(S, front, { h, floors: 5, wall, bay: 3.3, cornice: 0.9, base: 1.3, flood: 0.8 });
  const F = looking(S.faces(rect(front)), SEA);
  for (const u of [3.1, F.L - 3.1]) {
    const [x, z] = F.at(u, -3.1);
    S.prism(F.quad(u - 3, u + 3, -6.1, 0.35), 1.2, h + 1.6, wall, { pat: [NEO, 2, 3.84], from: 1.3, flood: 0.8 }), S.prism(F.quad(u - 3.4, u + 3.4, -6.5, 0.75), h + 1.4, h + 1.9, WHITE, { flood: 0.8 });
    dome(S, x, z, 2.9, h + 1.9, { drum: 2.6, rise: 2.9, wall, col: 0x8f6a55, cross: 0, n: 20 }), S.prism(circle(x, z, 0.1, 6), h + 7, h + 9.4, CROSS);
  }
  F.box(6.6, F.L - 6.6, 0, 0.5, h - 3.2, h - 0.8, WHITE, { flood: 0.9 }), F.sign('ΠΑΝΕΠΙΣΤΗΜΙΟ ΘΕΣΣΑΛΙΑΣ', F.L / 2, 0.52, h - 2, 0.95, 0x4a3a30, { serif: true, glow: 0.4 });
  doorway(F, F.L / 2, { w: 5.4, h: 6.4, door: 0x3a2c24, steps: 4 });
  if (delmouzou) palace(S, delmouzou, { h: 17.2, floors: 4, wall, bay: 3.4, cornice: 0.6 });
  if (third) palace(S, third, { h: 17.2, floors: 4, wall: 0xece0c8, bay: 3.4, cornice: 0.6 });
  if (hall) { // the yard between them has a roof of glass
    const [x, z] = mean(hall);
    S.prism(circle(x, z, 8.8, 28), 0, 11, 0xb9cbd0, { pat: [GLASS, 2, 3.6], lit: 0.7 }), S.prism(circle(x, z, 9, 28), 11, 14.4, 0x9fb7c0, { shape: 5, rh: 3.3, roof: 0x9fb7c0 });
  }
};

/** The Town Hall by Pikionis: a big house of Pelion, whitewash over stone and a floor of wood leaning out under wide eaves. */
const townHall = (S, own) => {
  const ring = own[0].rings[0], q = rect(ring);
  S.prism(grow(ring, 0.1), 0, 5, RUBBLE, { pat: [ROUGH, 0.9, 0.4], flood: 0.5 }), S.prism(ring, 5, 10.6, 0xf3efe4, { pat: [SHUTTERS, 2.6, 5.4], from: 5.2, flood: 0.6 });
  S.prism(grow(q, 1.7), 10.4, 10.7, WOOD), S.prism(grow(q, 1.7), 10.7, 14.4, WOOD, { shape: 2, rh: 3.6, roof: 0x9d5a41 });
  for (const F of S.faces(q)) {
    const n = Math.max(1, Math.round(F.L / 14));
    for (let k = 0; k < n; k++) {
      const m = (F.L * (k + 0.5)) / n;
      F.box(m - 3.4, m + 3.4, -0.2, 1.2, 5.2, 10.4, 0xf6f2e8, { pat: [SHUTTERS, 1.5, 5], from: 5.3, flood: 0.6 }), F.box(m - 3.5, m + 3.5, -0.2, 1.3, 5, 5.3, WOOD);
      for (const u of [-2.6, 0, 2.6]) F.box(m + u - 0.12, m + u + 0.12, 0, 0.9, 4.3, 5, WOOD);
    }
    F.fins(1.6, F.L - 1.6, Math.round(F.L / 4), 1.7, -0.1, 0.09, 1, 3.5, 0x2c2a27, { pat: [GLASS, 0.9, 1.2], lit: 0.6 });
  }
  const F = looking(S.faces(q), [-0.86, -0.51]);
  doorway(F, F.L / 2, { w: 4, h: 4.6, door: WOOD, trim: 0xd9ccb2, steps: 3 }), F.sign('ΔΗΜΑΡΧΕΙΟ ΒΟΛΟΥ', F.L / 2, 1.35, 5.7, 0.5, 0x4a3426, { serif: true });
  flag(F, F.L / 2 + 5, 1.4, 9, 'gr', 5);
};

/** The railway station, 1884, by Evaristo de Chirico: two floors in the middle, a wing on one side, tiles on carved wood. */
const station = (S, own) => {
  const wall = 0xecd39a, body = (q, h, floors) => {
    S.prism(grow(q, 0.15), 0, 1, 0xb8b1a2), S.prism(q, 1, h, wall, { pat: [NEO, 3.1, (h - 1) / floors], from: 1, flood: 0.7 });
    for (let f = 1; f < floors; f++) S.prism(grow(q, 0.16), 1 + ((h - 1) / floors) * f - 0.2, 1 + ((h - 1) / floors) * f + 0.14, WHITE);
    S.prism(grow(q, 1), h - 0.3, h + 0.05, WOOD), S.prism(grow(q, 1.1), h + 0.05, h + 2.7, WOOD, { shape: 2, rh: 2.6, roof: TILES });
    for (const F of S.faces(q)) F.box(-0.12, 0.8, -0.5, 0.14, 1, h - 0.3, WHITE), F.box(F.L - 0.8, F.L + 0.12, -0.5, 0.14, 1, h - 0.3, WHITE), F.fins(0.8, F.L - 0.8, Math.round(F.L / 1.6), 0.14, 0.05, 0.9, h - 0.9, h - 0.3, 0x8a5a3c);
  };
  const q = rect(own[0].rings[0]);
  body(part(q, 0, 0.62, 0, 1), 10.4, 2), body(part(q, 0.62, 1, 0.08, 0.92), 6, 1);
  if (own[1]) body(rect(own[1].rings[0]), 6, 1);
  const F = looking(S.faces(part(q, 0, 0.62, 0, 1)), [0.95, -0.3]);
  F.sign('ΒΟΛΟΣ', F.L / 2, 0.2, 6.1, 0.9, 0x5a3426, { serif: true }), F.box(F.L / 2 - 4.5, F.L / 2 + 4.5, 0, 2.4, 4.5, 4.75, WOOD), F.columns(range(F.L / 2 - 4.2, F.L / 2 + 4.2, 4), 2.2, 0.1, 0, 4.6, 0x4a5a4c, 8);
};

const bank = (S, own) => { // the Bank of Greece, 1935, six Ionic columns through two floors
  const ring = own[0].rings[0], F = looking(S.faces(rect(ring)), SEA);
  palace(S, ring, { h: 13.6, floors: 3, wall: ASHLAR, trim: MARBLE, bay: 3.4, cornice: 0.9, flood: 0.8 });
  portico(F, 2.4, F.L - 2.4, 6, { v: 1.5, r: 0.48, y0: 1.2, y1: 10.4, gable: 0, steps: 5 }), F.sign('ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', F.L / 2, 2.12, 11.05, 0.7, 0x4a4438, { serif: true });
};
const achilleion = (S, own) => { // 1925: a wine red front in steps, the hall plain behind it
  const ring = own[0].rings[0], F = looking(S.faces(rect(ring)), SEA), RED = 0x7d2430, m = F.L / 2;
  S.prism(ring, 0, 11, 0xe9dfca, { pat: [PUNCHED, 5, 5], lit: 0.1 }), F.box(-0.1, F.L + 0.1, -4, 0.3, 0, 12.4, RED, { pat: [NEO, 3.2, 4.2], from: 4, flood: 0.9 });
  F.box(m - 5, m + 5, -4, 0.55, 12, 14, RED, { flood: 0.9 }), F.box(m - 2.8, m + 2.8, -4, 0.7, 13.8, 15.4, RED, { flood: 0.9 }), F.fins(1, F.L - 1, 4, 0.7, 0, 0.6, 4, 12, 0xe8d3b0, { flood: 0.9 });
  F.slabs(-0.2, F.L + 0.2, [11.9], 0.3, 0, 0.75, 0xe8d3b0), F.box(0.4, F.L - 0.4, 0, 2.2, 3.6, 4, 0xe8d3b0), F.fins(2, F.L - 2, 4, 2.4, 0, 0.35, 0.3, 3.3, 0x20252a, { pat: [GLASS, 1.2, 3], lit: 0.9 });
  F.sign('ΑΧΙΛΛΕΙΟΝ', m, 0.72, 12.9, 1.1, 0xf4dca8, { glow: 1 });
};
const club = (S, own) => { // the Exoraistiki, 1890: beige and deep red, garlands, and the third floor gone since 1955
  const ring = own[0].rings[0], RED = 0x9c3a30, F = looking(S.faces(rect(ring)), SEA);
  palace(S, ring, { h: 11, floors: 2, wall: 0xe9d6b0, trim: RED, bay: 3.2, cornice: 0.9, balconies: [1], flood: 0.8, roof: TILES });
  F.pediment(F.L / 2 - 4, F.L / 2 + 4, -1, 0.5, 12, 2.6, RED, 0xe9d6b0), doorway(F, F.L / 2, { w: 4, h: 5, door: 0x4a2a22, trim: 0xf3ead6, steps: 4 });
  F.sign('ΕΞΩΡΑΪΣΤΙΚΗ', F.L / 2, 0.55, 12.7, 0.6, 0x7d2a22, { serif: true });
};
const courts = (S, own) => { // two floors of stone round a block of its own
  const ring = own[0].rings[0];
  palace(S, ring, { h: 13, floors: 2, wall: 0xdccdae, trim: MARBLE, bay: 3.8, base: 1.6, cornice: 0.8 });
  const F = S.around(ring).sort((a, b) => b.L - a.L)[0];
  portico(F, F.L / 2 - 6, F.L / 2 + 6, 4, { v: 2.4, r: 0.5, y0: 1.6, y1: 10.6, gable: 2.2, steps: 8 }), F.sign('ΔΙΚΑΣΤΙΚΟΝ ΜΕΓΑΡΟΝ', F.L / 2, 3.1, 11.2, 0.6, 0x4a4438, { serif: true });
};
const museum = (S, own) => { // the Athanasakeio, 1909: one tall floor, a temple front in the middle, tiles
  const ring = own[0].rings[0], q = rect(ring), all = S.faces(q), F = looking(all, [-0.51, 0.86]), wall = 0xe6c684;
  S.prism(grow(ring, 0.2), 0, 1.4, 0xc9bfa9), S.prism(ring, 1.4, 8, wall, { pat: [NEO, 4, 6.4], from: 1.4, flood: 0.8 }), S.prism(grow(ring, 0.5), 7.5, 8.1, WHITE, { roof: 0xa8674c });
  S.prism(grow(ring, -1.2), 8, 9.4, wall, { roof: TILES });
  portico(F, F.L / 2 - 5.5, F.L / 2 + 5.5, 4, { v: 2.6, r: 0.42, y0: 1.4, y1: 7.4, gable: 2.2, steps: 7 }), F.sign('ΑΘΑΝΑΣΑΚΕΙΟΝ', F.L / 2, 3.35, 8.05, 0.5, 0x5a4a34, { serif: true });
};

/** Tobacco warehouses and mills: thick walls, small windows in even rows, tiles. */
const mill = ({ h, floors, wall, trim = ASHLAR, bay = 3.4, tiled = true, arched = false, name, rough = false, dir = SEA }) => (S, own) => {
  for (const b of own) {
    const ring = b.rings[0], H = (h - 0.8) / floors, q = rect(ring), full = tiled && ring.length <= 6;
    S.prism(grow(ring, 0.15), 0, 0.8, 0xaaa294), S.prism(ring, 0.8, h, wall, { pat: [arched ? ARCHES : NEO, bay, H], from: 0.8, flood: 0.5, roof: tiled ? 0xa8674c : 0xb4aca0 });
    for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.1), 0.8 + H * f - 0.12, 0.8 + H * f + 0.12, trim);
    S.prism(grow(ring, 0.45), h - 0.4, h + 0.1, trim, { roof: tiled ? 0xa8674c : 0xb4aca0 });
    if (full) S.prism(grow(q, 0.5), h + 0.1, h + 3.2, trim, { shape: 2, rh: 3.05, roof: TILES });
    if (rough) for (const F of S.around(ring)) if (F.L > 5) F.box(-0.1, 0.8, -0.4, 0.12, 0.8, h - 0.4, trim), F.box(F.L - 0.8, F.L + 0.1, -0.4, 0.12, 0.8, h - 0.4, trim);
    if (name && b === own[0]) { const F = looking(S.around(ring).filter((f) => f.L > 12), dir); F.sign(name, F.L / 2, 0.15, h - 1.5, 0.75, 0x4a3426, { serif: true }); }
  }
};
/** The brickworks of the Tsalapatas brothers, 1925: long sheds of brick and the chimney of the kiln. */
const brickworks = (S, own) => {
  const q = rect(own[0].rings[0]), n = 3, ends = S.faces(q)[1].along();
  for (let k = 0; k < n; k++) {
    const p = part(q, 0, 1, k / n + 0.004, (k + 1) / n - 0.004), h = k === 1 ? 9.4 : 7;
    S.prism(p, 0, h, BRICK, { pat: [ARCHES, 4, h - 0.6], from: 0.3, flood: 0.5 }), S.prism(grow(p, 0.3), h, h + 2.8, BRICK, { shape: 1, rh: 2.7, dir: ends, roof: TILES });
  }
  const [x, z] = mean(part(q, 0.68, 0.78, 0.4, 0.6));
  for (let k = 0; k < 7; k++) S.prism(circle(x, z, 1.9 - k * 0.14, 16), k ? 4 + k * 3.4 : 0, 4 + (k + 1) * 3.4, k % 2 ? 0xa9664a : BRICK, { flood: 0.5 });
  S.prism(circle(x, z, 1.25, 16), 27.4, 28.3, 0x9a5b42), looking(S.faces(q), [0.4, 0.9]).sign('ΠΛΙΝΘΟΚΕΡΑΜΟΠΟΙΕΙΟ ΤΣΑΛΑΠΑΤΑ', 12, 0.1, 5.4, 0.7, 0xf0e2c8, { serif: true });
};
const xenia = (S, own) => { // Konstantinidis, 1961: a frame of bare concrete, deep balconies to the sea
  const ring = own[0].rings[0];
  S.prism(ring, 0, 3.6, 0x4a4d4c, { pat: [GLASS, 3, 3.4], lit: 0.8 }), S.prism(ring, 3.6, 13.2, 0xeae6da, { pat: [LOUVRE, 3.8, 3.2], from: 3.6 });
  for (const y of [3.4, 6.6, 9.8, 13]) S.prism(grow(ring, 0.5), y, y + 0.34, CONCRETE);
  for (const F of S.around(ring)) if (F.L > 18) F.fins(0.2, F.L - 0.2, Math.round(F.L / 3.8), 0.26, 0, 1.5, 0, 13.2, CONCRETE), F.slabs(0, F.L, [3.4, 6.6, 9.8, 13], 0.3, 0, 1.6, CONCRETE), F.slabs(0.2, F.L - 0.2, [4.5, 7.7, 10.9], 0.1, 1.42, 1.5, 0x8a4a34);
  const F = looking(S.around(ring).filter((f) => f.L > 10), [0.5, -0.86]);
  F.sign('XENIA', F.L / 2, 1.8, 13.8, 1.1, 0x8a3a2c, { glow: 0.8 });
};
const hotel = (wall, name) => (S, own) => {
  const ring = own[0].rings[0], F = looking(S.around(ring).filter((f) => f.L > 12), SEA);
  palace(S, ring, { h: 18.4, floors: 5, wall, bay: 3.3, cornice: 1, ground: 1, balconies: [1, 2, 3], flood: 0.8 }), F.sign(name, F.L / 2, 0.6, 19.2, 1, 0x5a3a28, { glow: 0.9, serif: true });
};
const oval = (a, b, n = 44) => Array.from({ length: n }, (_, i) => { const q = (i / n) * 6.2832, c = Math.cos(q), s = Math.sin(q); return [-1352.5 + Math.sign(c) * Math.abs(c) ** 0.8 * a, -3041 + Math.sign(s) * Math.abs(s) ** 0.8 * b]; });
/** The Panthessaliko, 2004: one ring of seats round the track, and a white roof over the western side. */
const stadium = (S) => {
  const n = 8;
  for (let k = 0; k < n; k++) {
    const row = k % 2 ? 0x3f6fa8 : 0xd3d8da, d = (34 * k) / n, e = (34 * (k + 1)) / n;
    S.prism(oval(84 - d, 128 - d), 0, 13.5 - k * 1.55, k ? row : 0xd6d3ca, { pat: k ? undefined : [SLABS, 5, 3], roof: row, holes: [oval(84 - e, 128 - e)] });
  }
  S.block(oval(84, 128));
  const F = S.face([-1439, -3110], [-1439, -2972], [-1352, -3041]), m = 12, w = F.L / m;
  for (let k = 0; k < m; k++) F.box(w * (k + 0.5) - 0.5, w * (k + 0.5) + 0.5, -0.6, 0.6, 0, 24, 0xe8e8e4), F.slope(w * k, w * (k + 1), -36, 3, 21.4, 23.6, 24.8, 0xf4f4f0, { roof: 0xf8f8f4, flood: 0.7 });
  for (const [x, z] of [[-1430, -3150], [-1275, -3150], [-1430, -2932], [-1275, -2932]]) S.prism(circle(x, z, 0.6, 8), 0, 34, 0xb9bdbd), S.prism([[x - 3, z - 0.4], [x + 3, z - 0.4], [x + 3, z + 0.4], [x - 3, z + 0.4]], 33, 37, 0xe9ecec, { flood: 1 });
};

/** Name, footprints it replaces, recipe. */
export const VOLOS = [
  ['Κτήριο Παπαστράτου', ['w372445426', 'w372445425', 'w372445424', 'w413450382'], papastratos],
  ['Αγίων Κων/νου & Ελένης', ['w36945851'], konstantinos],
  ['Άγιος Νικόλαος', ['w43337568', 'w344003842'], nikolaos],
  ['Δημαρχείο Βόλου', ['w43346056'], townHall],
  ['Σιδηροδρομικός Σταθμός Βόλου', ['w386642456', 'w582396563'], station],
  ['Τράπεζα της Ελλάδος', ['w36863724'], bank],
  ['Ciné Αχίλλειον', ['w43343840'], achilleion],
  ['Εξωραϊστική Λέσχη', ['w43342275'], club],
  ['Δικαστικό Μέγαρο', ['w36836243'], courts],
  ['Αρχαιολογικό Μουσείο Βόλου', ['w265388411'], museum],
  ['Παλλάς', ['w413448040'], hotel(0xf0e0c0, 'AEGLI PALLAS')],
  ['Ματσάγγος', ['w1070496892'], mill({ h: 14.6, floors: 3, wall: 0xe3c9a0, trim: 0xf0e8d8, tiled: false, name: 'ΜΑΤΣΑΓΓΟΣ', rough: true })],
  ['Τμήμα Οικονομικών Πανεπιστημίου Θεσσαλίας', ['w43545469'], mill({ h: 14.6, floors: 3, wall: 0xe3c9a0, trim: 0xf0e8d8, tiled: false, rough: true })],
  ['Κίτρινη Αποθήκη', ['w44174498'], mill({ h: 12.6, floors: 3, wall: 0xe8bb4a, trim: 0xf4ead0, rough: true })],
  ['Κτήριο Σπίρερ', ['w48091553'], mill({ h: 13.4, floors: 3, wall: 0xd2bf9b, trim: 0xb98a66, arched: true, rough: true, tiled: false })],
  ['Μουσείο Πόλης Βόλου', ['w553461977'], mill({ h: 10.4, floors: 2, wall: 0xd9b98e, trim: 0xefe6d2, rough: true })],
  ['Βιβλιοθήκη Πανεπιστημίου Θεσσαλίας', ['w36835359'], mill({ h: 14.2, floors: 3, wall: 0xe9dcc0, trim: WHITE, tiled: false })],
  ['Συγκρότημα Τσαλαπάτα', ['w210357306'], brickworks],
  ['Domotel Xenia', ['w313321628'], xenia],
  ['Ανάληψη', ['w43337499'], church({ stone: true, h: 10, domed: 5, towers: 2, tall: 21 })],
  ['Μεταμόρφωση του Σωτήρος', ['w580641451'], church({ h: 9.4, domed: 4.4, towers: 2, tall: 19, wall: 0xecdfc2 })],
  ['Ι.Ν. Αγίων Θεοδώρων', ['w217801972'], church({ stone: true, h: 7.6, nave: 3.2, towers: 1, tall: 16 })],
  ['Ευαγγελίστρια', ['w43710720'], church({ h: 9.6, domed: 4.6, towers: 2, tall: 20, wall: 0xeee6d6 })],
  ['Αγία Τριάδα', ['w265388423'], church({ h: 6, nave: 2.4, towers: 1, tall: 13, wall: 0xf1ecdf })],
  ['Πανθεσσαλικό Στάδιο', ['r2821121'], stadium],
];
