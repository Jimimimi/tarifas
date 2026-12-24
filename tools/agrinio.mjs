// The buildings one knows Agrinio by: the tobacco warehouses, the town hall, the market, the station and the churches. Same table and same words as in
// famous.mjs, which adds these for that city. Outlines are from the map; heights and the parts of a facade follow what has been written about them.
import * as G from './geo.mjs';
import { balcony, flag, pane } from './centre.mjs';
import { ARCHED, CONCRETE, GLASS, MARBLE, NEO, OFFICE, ROUGH, SHUTTERS, SLABS, TILES, WHITE, circle, doorway, every, grow, palace, range, rect } from './site.mjs';

const SAND = 0xb9b7a0, HEWN = 0xaaa79a, OCHRE = 0xe2bd7c, CREAM = 0xf0e2c2, ROOF = 0xb4aca0, WOOD = 0x5a3b28, GREEN = 0x2f4a3c;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
/** The wall of a ring that looks most the way (x, z) points. */
const facing = (S, ring, x, z) => S.around(ring).filter((F) => F.L > 6).reduce((a, f) => (f.n[0] * x + f.n[1] * z > a.n[0] * x + a.n[1] * z ? f : a));

// ---------------------------------------------------------------- tobacco
/** Rows of windows, small below, where the leaves were stored in the dark, and large under the roof, where they were sorted by daylight. */
function stores(S, ring, { base = 1.2, floors, wall, trim, bay = 3.6, frame = trim, lit = 0.25, light = 0x9fb0b4 }) {
  for (const F of S.around(ring)) {
    if (F.L < 5) continue;
    const n = Math.max(1, Math.round(F.L / bay)), w = F.L / n;
    let y = base;
    for (const [H, high, wide] of floors) {
      for (let k = 0; k < n; k++) {
        const u = w * (k + 0.5), y0 = y + (H - high) * 0.55;
        F.box(u - wide / 2 - 0.2, u + wide / 2 + 0.2, 0, 0.1, y0 - 0.2, y0 + high + 0.25, frame);
        F.box(u - wide / 2, u + wide / 2, 0, 0.13, y0, y0 + high, light, { pat: [GLASS, wide / 2, high / 3], from: y0, lit });
      }
      y += H;
    }
  }
}

/** Papastratos, 1924 to 1925: three floors in three zones, austere and classical, under long tiled roofs. */
const papastratos = (roofs) => (S, own) => {
  const ring = own[0].rings[0], h = 14.4;
  S.prism(grow(ring, 0.2), 0, 1.2, 0xa9a596), S.prism(ring, 1.2, h, CREAM, { roof: 0xa5563b, flood: 0.4 });
  S.prism(grow(ring, 0.06), 1.2, 5.4, 0xdccca8, { pat: [SLABS, 1.4, 0.7], from: 1.2 });
  S.prism(grow(ring, 0.22), 5.4, 5.8, WHITE), S.prism(grow(ring, 0.6), h - 0.6, h, WHITE), S.prism(grow(ring, 0.25), h, h + 0.7, CREAM, { holes: [grow(ring, -0.4)] });
  stores(S, ring, { floors: [[4.4, 1.7, 1.2], [4.4, 2.4, 1.4], [4.2, 2.7, 1.9]], trim: WHITE });
  for (const F of S.around(ring)) if (F.L > 9) {
    const n = Math.max(1, Math.round(F.L / 3.6 / 3));
    F.fins(0.4, F.L - 0.4, n, 0.75, 0, 0.18, 1.2, h - 0.6, 0xf3ead2);
  }
  for (const q of roofs) S.prism(q, h, h + 4, 0x6b4a38, { shape: 2, rh: 3.8, roof: TILES });
  const F = facing(S, ring, -0.85, 0.5), m = F.L / 2; // towards Dagkli street
  F.box(m - 1.9, m + 1.9, 0, 0.3, 0, 4.7, WHITE), F.box(m - 1.4, m + 1.4, 0, 0.36, 0, 4, GREEN);
  F.sign('ΚΑΠΝΑΠΟΘΗΚΑΙ ΠΑΠΑΣΤΡΑΤΟΥ', m, 0.3, 5.15, 0.85, 0x4a3a2a, { serif: 1, glow: 0.4 });
};
/** Its offices at the corner of Deligiorgi and Makri: two floors, a little of every style. */
function offices(S, own) {
  const ring = own[0].rings[0], F = facing(S, ring, 0.85, -0.5), m = F.L / 2;
  palace(S, ring, { h: 10.6, floors: 2, wall: OCHRE, bay: 3.6, cornice: 0.8 });
  for (const u of range(8, F.L - 8, 3)) balcony(F, u - 1.8, u + 1.8, 5.8, { out: 1 });
  F.box(m - 4, m + 4, -0.6, 0.3, 10.7, 13, OCHRE), F.pediment(m - 4.4, m + 4.4, -0.8, 0.5, 13, 1.8, WHITE, CREAM);
  doorway(F, m, { w: 4, h: 4.6, steps: 3 });
}
/** The third one, 1967 to 1968: a frame of bare concrete with brick and small panes in its fields. */
function brutal(S, own) {
  const ring = own[0].rings[0], H = 4.1, n = 4, h = H * n + 0.6;
  S.prism(grow(ring, -0.7), 0, h, 0x9a8f80, { pat: [OFFICE, 3.2, H], from: 0.6, roof: 0x9b968a, lit: 0.2 });
  for (const F of S.around(ring)) {
    if (F.L < 8) continue;
    const k = Math.round(F.L / 5.4);
    F.fins(0.4, F.L - 0.4, k, 0.8, -0.8, 0.15, 0, h, CONCRETE);
    F.slabs(0, F.L, every(0.3, H, n + 1), 0.7, -0.8, 0, CONCRETE);
  }
  S.prism(ring, h, h + 1.1, CONCRETE, { roof: 0x9b968a, holes: [grow(ring, -0.5)] });
}
/** Papapetrou, opposite the station, 1923 to 1926: grey hewn stone round a frame of concrete, a flat roof, a hall of glass across the middle, and two doors with frames in the taste of the twenties. */
function papapetrou(S, own) {
  const ring = own[0].rings[0], q = rect(ring), h = 15.2, o = { pat: [ROUGH, 0.9, 0.42], from: 0 };
  S.prism(grow(ring, 0.2), 0, 1, 0x8f8c80, o), S.prism(ring, 1, h, HEWN, { ...o, roof: ROOF, flood: 0.35 });
  for (const y of [4.7, 8.2, 11.6]) S.prism(grow(ring, 0.1), y, y + 0.4, 0xc6c2b4);
  S.prism(grow(ring, 0.75), h - 0.5, h + 0.1, 0xd2cdbd, { roof: ROOF }), S.prism(grow(ring, 0.1), h + 0.1, h + 0.9, 0xc6c2b4, { roof: ROOF, holes: [grow(ring, -0.4)] });
  stores(S, ring, { base: 1, floors: [[3.7, 1.3, 1.1], [3.5, 1.6, 1.2], [3.4, 1.8, 1.4], [3.4, 2.3, 2.2]], trim: 0xd2cdbd, bay: 3.7 });
  const faces = S.faces(q).filter((F) => F.L > 40);
  for (const F of faces) {
    const m = F.L / 2;
    F.fins(0.5, F.L - 0.5, 6, 0.9, 0, 0.22, 1, h - 0.5, 0xb7b3a5);
    // steps in the stone round the door, narrower towards the top
    for (const [w, y, v] of [[3.4, 6.2, 0.4], [2.8, 6.9, 0.55], [2.1, 7.5, 0.7]]) F.box(m - w, m + w, 0, v, 0, y, 0xdad4c3, { flood: 0.6 });
    F.box(m - 1.5, m + 1.5, 0, 0.78, 0, 4.6, 0x3b2c22), F.box(m - 1.5, m + 1.5, 0, 0.8, 4.7, 5.9, 0x9fb0b4, { pat: [GLASS, 0.5, 1.2], lit: 0.5 });
    F.sign('ΠΑΠΑΠΕΤΡΟΥ', m, 0.24, 8.4, 0.8, 0x3a362e, { serif: 1, glow: 0.4 });
  }
  const F = faces[0], W = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), m = F.L / 2;
  F.box(m - 3.5, m + 3.5, -W + 1, -1, h, h + 3, 0x8fa3a8, { pat: [GLASS, 1.2, 1.5], from: h, shape: 1, rh: 1.6, dir: F.along() % 360, roof: 0x93a8ad, lit: 0.6 });
}
/** Kamposiora, 1923 to 1924, restored for the engineers: one big house in three zones, with a gable over the middle. */
function kamposiora(S, own) {
  const ring = own[0].rings[0], h = 13.6, F = facing(S, ring, -1, 0), m = F.L / 2;
  S.prism(grow(ring, 0.2), 0, 1.1, 0xa9a596), S.prism(ring, 1.1, h, 0xe9cf9c, { roof: ROOF, flood: 0.5 }), S.prism(grow(ring, 0.08), 1.1, 5, SAND, { pat: [SLABS, 1.2, 0.6], from: 1.1 });
  S.prism(grow(ring, 0.25), 5, 5.4, WHITE), S.prism(grow(ring, 0.6), h - 0.5, h, WHITE), S.prism(grow(ring, -0.4), h, h + 3.2, 0x6b4a38, { shape: 2, rh: 3, roof: TILES });
  stores(S, ring, { base: 1.1, floors: [[4.1, 2.1, 1.3], [4.1, 2.4, 1.3], [3.8, 2.4, 1.6]], trim: WHITE, bay: 3.3, lit: 0.45 });
  for (const G2 of S.around(ring)) for (const u of [0.35, G2.L - 0.35]) G2.box(u - 0.4, u + 0.4, 0, 0.2, 5.4, h - 0.5, WHITE);
  F.fins(m - 4.8, m + 4.8, 1, 0.7, 0, 0.22, 5.4, h - 0.5, WHITE), F.pediment(m - 5.4, m + 5.4, -1, 0.6, h, 2.4, WHITE, 0xe9cf9c);
  doorway(F, m, { w: 4.2, h: 4.8, steps: 3 });
}
/** Iliou, the end of the thirties: stone, three floors and a mezzanine, everything alike on both sides of the middle. */
function iliou(S, own) {
  const ring = own[0].rings[0], h = 16, o = { pat: [ROUGH, 0.8, 0.4], from: 0 }, F = facing(S, ring, -1, 0.2), m = F.L / 2;
  S.prism(ring, 0, h, 0xb8ae98, { ...o, roof: ROOF, flood: 0.3 }), S.prism(grow(ring, 0.4), h - 0.4, h + 0.3, 0xcac3b2, { roof: ROOF });
  for (const y of [4.6, 7.2, 11.5]) S.prism(grow(ring, 0.08), y, y + 0.3, 0xcac3b2);
  stores(S, ring, { base: 0.8, floors: [[3.8, 1.8, 1.3], [2.6, 0.9, 1.3], [4.3, 2.2, 1.5], [4.2, 2.5, 1.9]], trim: 0xcac3b2, bay: 3.5 });
  F.box(m - 1.9, m + 1.9, 0, 0.3, 0, 4.6, 0xcac3b2), F.box(m - 1.4, m + 1.4, 0, 0.36, 0, 3.9, WOOD);
}

// ---------------------------------------------------------------- the town
/** The town hall, 1967 to 1971: a box of offices on piers, marble and concrete, and on its face Heracles, who fights the river Achelous. */
function townHall(S, own) {
  const ring = own[0].rings[0], H = 3.5, low = 4.8, n = 4, h = low + H * n, F = facing(S, ring, -1, 0), L = F.L; // towards Trikoupi street
  S.prism(grow(ring, -2.6), 0, low, 0x2c363d, { pat: [GLASS, 2, 4], lit: 0.7 });
  S.prism(grow(ring, 0.3), low - 0.7, low, CONCRETE), S.prism(grow(ring, -0.35), low, h, 0xd9d5ca, { pat: [OFFICE, 2.9, H], from: low, roof: ROOF, lit: 0.35 });
  S.prism(grow(ring, 0.35), h - 0.3, h + 1, MARBLE, { roof: ROOF, flood: 0.5 });
  for (const E of S.around(ring)) {
    const k = Math.round(E.L / 2.9);
    E.fins(0.3, E.L - 0.3, k, 0.35, -0.4, 0.3, low, h, WHITE, { flood: 0.4 }), E.slabs(0, E.L, every(low + H, H, n - 1), 0.45, -0.4, 0.1, CONCRETE);
    E.fins(0.6, E.L - 0.6, Math.round(E.L / 5.8), 0.7, -0.9, 0, 0, low, CONCRETE);
  }
  // the wall with the relief: two bodies locked together, one of them ending in a fish tail
  const u = L - 10.5, y = low + 1, B = 0x5d5140, v = 0.62, c = u + 4.6;
  F.box(u, u + 9.4, -0.3, 0.6, low, h, MARBLE, { pat: [SLABS, 1.5, 1], from: low, flood: 0.6 });
  /** A limb from (a, b) to (d, e), t thick, out of short pieces. */
  const limb = (a, b, d, e, t, t1 = t) => { const n = Math.ceil(Math.hypot(d - a, e - b) / 0.22); for (let k = 0; k <= n; k++) { const q = k / n, r = (t + (t1 - t) * q) / 2, x = c + a + (d - a) * q, z = y + b + (e - b) * q; F.box(x - r, x + r, -0.1, v + 0.2, z - r * 0.8, z + r * 0.8, B, { flood: 0.6 }); } };
  limb(-3.1, 0.6, -2, 3.2, 0.7, 1), limb(-1.3, 0.6, -1.1, 3.2, 0.7, 1), limb(-1.6, 3.4, -0.7, 6, 1.4, 1.9), limb(-0.6, 6.4, 1.6, 6, 0.7, 0.5), limb(-0.4, 5.4, 2.4, 4.6, 0.7, 0.5), limb(-0.4, 7.6, -0.2, 8, 1); // Heracles
  limb(1.8, 6.2, 1.5, 3.6, 1.8, 1.3), limb(1.5, 3.4, 3.2, 1.9, 1.2, 1), limb(3.2, 1.9, 2.4, 0.6, 1, 0.8), limb(2.4, 0.6, 0.4, 1.2, 0.7, 0.4), limb(2.4, 6.3, 3.4, 5, 0.6, 0.4), limb(1.9, 7.7, 2.1, 8, 0.9), limb(2.3, 8.6, 2.9, 9.4, 0.3, 0.2), limb(1.6, 8.6, 1.2, 9.4, 0.3, 0.2); // Achelous, with his horns, who ends in a fish tail
  F.sign('ΔΗΜΑΡΧΕΙΟΝ ΑΓΡΙΝΙΟΥ', L / 2 - 5, 0.32, low - 0.35, 0.62, 0x3a3630, { glow: 0.6 });
  F.steps(6, L - 12, 0, 3, 0xddd7ca);
  for (const [k, land] of [[3.4, 'gr'], [5.6, 'eu']]) flag(F, k, 0.6, h + 1, land);
}
/** The municipal market, 1933: grey-green sandstone and bare concrete, an entrance under a gable. */
function market(S, own) {
  const ring = own[0].rings[0], h = 6.8, F = S.face([123.8, -180], [147.5, -196.8], mean(ring)), m = F.L / 2, o = { pat: [ROUGH, 0.9, 0.45], from: 0 };
  S.prism(ring, 0, h, SAND, { ...o, roof: ROOF, flood: 0.45 }), S.prism(grow(ring, 0.5), h - 0.5, h, CONCRETE, { roof: ROOF }), S.prism(grow(ring, 0.05), h, h + 0.7, CONCRETE, { roof: ROOF, holes: [grow(ring, -0.35)] });
  for (const E of S.around(ring)) {
    if (E.L < 7) continue;
    const n = Math.round(E.L / 4.3), w = E.L / n;
    for (let k = 0; k < n; k++) {
      if (E.L > 28 && E.L < 30 && Math.abs(w * (k + 0.5) - E.L / 2) < 4) continue;
      E.box(w * (k + 0.5) - 1.6, w * (k + 0.5) + 1.6, 0, 0.12, 0, 3.6, CONCRETE), E.box(w * (k + 0.5) - 1.3, w * (k + 0.5) + 1.3, 0, 0.16, 0, 3.3, 0x3c5a4c, { pat: [SHUTTERS, 1.3, 3.3], from: 0, lit: 0.2 });
      E.box(w * (k + 0.5) - 1.3, w * (k + 0.5) + 1.3, 0, 0.14, 4.2, 5.4, 0x8fa3a8, { pat: [GLASS, 0.65, 1.2], from: 4.2, lit: 0.4 });
    }
  }
  F.box(m - 5, m + 5, -3, 0.8, 0, h + 1, SAND, { ...o, roof: ROOF, flood: 0.6 }), F.pediment(m - 5.6, m + 5.6, -3, 1.2, h + 1, 2.6, CONCRETE, SAND);
  F.fins(m - 4.4, m + 4.4, 3, 0.8, 0.8, 1.1, 0, h + 0.4, CONCRETE), F.box(m - 1.6, m + 1.6, 0.8, 0.9, 0, 5, 0x24282a, { pat: [GLASS, 1.6, 2.5], lit: 0.8 });
  F.sign('ΔΗΜΟΤΙΚΗ ΑΓΟΡΑ', m, 0.85, h + 0.35, 0.75, 0x3a362e, { serif: 1, glow: 0.5 });
  // a raised roof lets light and air into the hall
  S.prism(grow(rect(ring), -9), h, h + 2.6, CONCRETE, { pat: [GLASS, 1.4, 1.4], from: h + 0.8, shape: 2, rh: 1, roof: TILES });
}
/** The end of the line from Kryoneri, 1890: a long low house with two floors in the middle; the trains stopped in 1970. */
function station(S, own) {
  const ring = own[0].rings[0], q = rect(ring), F = S.faces(q).filter((f) => f.L > 20).reduce((a, f) => (f.n[1] < a.n[1] ? f : a)), L = F.L, W = 8, wall = 0xe6c98f, m = L / 2;
  F.box(0, L, -W, 0, 0, 0.8, 0xa9a596), F.box(0, L, -W, 0, 0.8, 5, wall, { pat: [NEO, 3.2, 4.2], from: 0.8, flood: 0.5 });
  for (const [a, b] of [[0, m - 5], [m + 5, L]]) F.box(a - 0.5, b + 0.5, -W - 0.5, 0.5, 5, 6.9, WOOD, { shape: 1, rh: 1.7, dir: (F.along() + 90) % 360, roof: TILES });
  F.box(m - 5, m + 5, -W - 0.15, 0.15, 0.8, 9, wall, { pat: [NEO, 3.3, 4.1], from: 0.8, flood: 0.5 }), F.box(m - 5.15, m + 5.15, -W - 0.3, 0.3, 4.85, 5.15, WHITE);
  F.box(m - 5.6, m + 5.6, -W - 0.7, 0.7, 9, 11.4, WOOD, { shape: 2, rh: 2.2, roof: TILES });
  for (const u of [m - 5, m + 4.5]) F.box(u, u + 0.5, -0.2, 0.25, 0.8, 9, WHITE);
  F.sign('ΑΓΡΙΝΙΟΝ', m, 0.32, 5.65, 0.7, 0x2b3f66, { serif: 1, glow: 0.5 });
  // the roof over the platform, on the other side
  const B = S.faces(q).filter((f) => f.L > 20).reduce((a, f) => (f.n[1] > a.n[1] ? f : a));
  B.box(1, L - 1, 0, 3.4, 3.7, 3.95, WOOD, { roof: TILES });
  for (const u of every(1.4, (L - 2.8) / 6, 7)) B.box(u - 0.09, u + 0.09, 3.1, 3.28, 0, 3.7, GREEN);
}
/** The Bank of Greece, 1938. */
function bank(S, own) {
  const ring = own[0].rings[0], F = facing(S, ring, -0.8, -0.6), m = F.L / 2;
  palace(S, ring, { h: 13.4, floors: 3, wall: 0xd9ceb4, trim: MARBLE, bay: 3.6, cornice: 0.7, base: 1.4 });
  F.fins(m - 5.6, m + 5.6, 3, 0.7, 0, 0.4, 1.4, 12.6, MARBLE), F.box(m - 1.3, m + 1.3, 0, 0.45, 0, 4.4, 0x4a3324), F.steps(m - 2.4, m + 2.4, 0, 4, 0xddd7ca);
  F.sign('ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', m, 0.45, 12.95, 0.62, 0x3a3630, { serif: 1, glow: 0.5 }), flag(F, m, 0.3, 13.6);
}
/** The mansion of Sochoritis, about 1870: stone on three sides, wood over the door, a tiled roof with wide eaves. */
function mansion(S, own) {
  const ring = own[0].rings[0], F = facing(S, ring, 0.3, 1), m = F.L / 2, o = { pat: [ROUGH, 0.7, 0.35], from: 0 };
  S.prism(ring, 0, 4, 0xb3a68c, o), S.prism(ring, 4, 8, 0xd8c69e, { pat: [SHUTTERS, 2.4, 3.8], from: 4 }), S.prism(grow(ring, 0.08), 3.9, 4.15, WOOD);
  for (const E of S.around(ring)) for (const u of [3.2, E.L - 3.2]) E.box(u - 0.5, u + 0.5, 0, 0.1, 1.2, 2.7, 0x2c2621), E.box(u - 0.7, u + 0.7, 0, 0.08, 1, 2.95, 0xd5cab2);
  S.prism(grow(ring, 0.9), 8, 8.2, WOOD), S.prism(grow(rect(ring), 0.9), 8.2, 10.8, WOOD, { shape: 2, rh: 2.5, roof: TILES });
  F.box(m - 2.6, m + 2.6, 0, 1.6, 3.9, 8, 0xd8c69e, { pat: [SHUTTERS, 1.7, 3.8], from: 4 }), F.box(m - 0.9, m + 0.9, 0, 0.12, 0, 2.8, WOOD);
}
/** The Papastratos schools at the park, 1932, by the modern movement: long bands of glass, white walls, a flat roof. */
function school(S, own) {
  const ring = own[0].rings[0], h = 9.4, F = facing(S, ring, 0, 1), m = F.L / 2, wall = 0xf1ead8;
  S.prism(grow(ring, 0.12), 0, 0.9, 0xa9a596), S.prism(ring, 0.9, h, wall, { roof: ROOF, flood: 0.4 }), S.prism(grow(ring, 0.45), h - 0.1, h + 0.25, WHITE, { roof: ROOF });
  for (const E of S.around(ring)) {
    if (E.L < 9) continue;
    const n = Math.round(E.L / 8.5), w = E.L / n;
    for (let k = 0; k < n; k++) for (const y of [1.9, 6]) if (E !== F || Math.abs(w * (k + 0.5) - m) > 5) E.box(w * k + 0.7, w * (k + 1) - 0.7, 0, 0.1, y, y + 2.2, 0x7f969c, { pat: [GLASS, 1.1, 1.1], from: y, lit: 0.15 });
  }
  F.box(m - 5, m + 5, -1, 1.2, 0, h + 1.2, 0xd98f5c, { roof: ROOF, flood: 0.5 }), F.fins(m - 3, m + 3, 3, 0.5, 1.2, 1.6, 0, h - 1, WHITE), F.box(m - 2.7, m + 2.7, 1.2, 1.3, 0.8, h - 1.4, 0x33414a, { pat: [GLASS, 1.8, 2.4], lit: 0.4 });
  F.sign('ΠΑΠΑΣΤΡΑΤΕΙΑ ΕΚΠΑΙΔΕΥΤΗΡΙΑ', m, 1.25, h + 0.35, 0.62, 0x3a3630, { glow: 0.4 }), F.steps(m - 4, m + 4, 1.2, 4, 0xddd7ca);
}
/** The archaeological museum, a gift of the brothers too: low white halls round a curved porch. */
function museum(S, own) {
  const ring = own[0].rings[0], c = mean(ring);
  S.prism(ring, 0, 6, 0xeee7d8, { pat: [SLABS, 2.4, 1.5], roof: ROOF, flood: 0.5 }), S.prism(grow(ring, 0.5), 5.8, 6.4, CONCRETE, { roof: ROOF });
  for (const F of S.around(ring)) if (F.L > 10) F.box(1.2, F.L - 1.2, 0, 0.1, 4, 5.2, 0x7f969c, { pat: [GLASS, 1.6, 1.2], from: 4, lit: 0.3 });
  const F = S.face([-10.4, -632.2], [3.2, -634.7], c);
  F.box(3, F.L - 3, -3, 0.4, 0, 4, 0x33414a, { pat: [GLASS, 1.6, 4], lit: 0.7 }), F.columns(range(1.5, F.L - 1.5, 5), 1.6, 0.25, 0, 5.8, WHITE), F.box(0, F.L, -1, 2.2, 5.8, 6.4, CONCRETE);
  F.sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ', F.L / 2, 2.25, 6.1, 0.5, 0x3a3630, { glow: 0.5 });
}
/** The old hospital and other public houses of two or three floors under tiles. */
const public1 = ({ wall, h, floors, name, way: [x, z] }) => (S, own) => {
  const ring = own[0].rings[0], F = facing(S, ring, x, z), m = F.L / 2;
  palace(S, ring, { h, floors, wall, bay: 3.4, cornice: 0.7, roof: 0xa5563b });
  doorway(F, m, { h: 5 }), F.sign(name, m, 0.25, h - 1.2, 0.7, 0x3a3630, { serif: 1, glow: 0.4 });
};
function courts(S, own) {
  const ring = own[0].rings[0], h = 11.6, F = S.face([-618.2, 224.2], [-596.4, 238.2], mean(ring)), m = F.L / 2;
  S.prism(grow(ring, -0.6), 0, h, 0x4f5c62, { pat: [GLASS, 1.8, 3.6], from: 0.8, roof: ROOF, lit: 0.25 }), S.prism(ring, h - 0.9, h + 0.6, 0xe4ded0, { roof: ROOF });
  for (const E of S.around(ring)) if (E.L > 4) E.fins(0.4, E.L - 0.4, Math.max(1, Math.round(E.L / 3.4)), 0.6, -0.7, 0, 0, h - 0.9, 0xe4ded0), E.slabs(0, E.L, [0, 3.7, 7.3], 0.8, -0.7, -0.05, CONCRETE);
  F.box(m - 6, m + 6, 0, 3, 4, 4.8, 0xe4ded0), F.fins(m - 5.4, m + 5.4, 3, 0.5, 2.3, 2.8, 0, 4, 0xe4ded0), F.sign('ΔΙΚΑΣΤΗΡΙΑ', m, 3.05, 4.4, 0.6, 0x3a3630, { glow: 0.5 });
}

// ---------------------------------------------------------------- churches
/** A cross under a dome, as nearly all of them are: aisles over the whole outline, the arms of the cross above, a drum with windows, and a tower at each corner of the front.
    The front looks west; the apse is in the outline already. at: how far back the dome stands, as a share of the length. */
const byzantine = ({ wall, trim = WHITE, stripe, low = 7.5, high = 12, r = 4.4, drum = 3.4, rise = 3, at = 0.55, towers = 0, roof = TILES, half = false, arm = 1.15 }) => (S, own) => {
  const ring = own[0].rings[0], q = rect(ring), F = S.faces(q).filter((f) => f.L < 40).reduce((a, f) => (f.n[0] < a.n[0] ? f : a)), W = F.L, D = Math.abs(G.ringArea(q)) / W, m = W / 2, v = -D * at, a = r * arm, o = { flood: 0.65, lit: 0.3 };
  S.prism(grow(ring, 0.15), 0, 0.9, 0xbdb6a6), S.prism(ring, 0.9, low, wall, { pat: [ARCHED, 3, low - 2], from: 1.6, roof, ...o }), S.prism(grow(ring, 0.35), low - 0.3, low + 0.15, trim, { roof });
  F.box(m - a, m + a, v - D * 0.32, -0.4, low - 1, high, wall, { pat: [ARCHED, 2.6, high - low], from: low + 0.2, shape: 1, rh: a * 0.45, dir: F.along() % 360, roof, ...o });
  F.box(W * 0.04, W * 0.96, v - a, v + a, low - 1, high, wall, { pat: [ARCHED, 2.6, high - low], from: low + 0.2, shape: 1, rh: a * 0.45, dir: (F.along() + 90) % 360, roof, ...o });
  if (stripe) for (let y = 1.6; y < low - 0.6; y += 1.15) S.prism(grow(ring, 0.05), y, y + 0.3, stripe);
  const [x, z] = F.at(m, v), top = high + drum;
  if (half) for (const s of [-1, 1]) { const [hx, hz] = F.at(m, v + s * r * 0.95); S.prism(circle(hx, hz, r * 0.82, 24), low, high - 0.6, wall, o), S.prism(circle(hx, hz, r * 0.88, 24), high - 0.6, high + r * 0.45, roof, { shape: 5, rh: r * 0.5, roof }); }
  S.prism(circle(x, z, r, 24), high - a * 0.45, top, wall, { pat: [ARCHED, (6.2832 * r) / 12, drum - 0.4], from: high + 0.1, ...o }), S.prism(circle(x, z, r + 0.35, 24), top - 0.2, top + 0.2, trim);
  S.prism(circle(x, z, r + 0.25, 24), top + 0.2, top + 0.2 + rise, roof, { shape: 5, rh: rise - 0.05, roof, flood: 0.6 });
  const cross = (cx, cz, y) => { const E = S.face([cx - 0.5, cz], [cx + 0.5, cz], [cx, cz + 1]); E.box(0.44, 0.56, -0.06, 0.06, y - 0.2, y + 1.6, 0xc9a640), E.box(0.1, 0.9, -0.06, 0.06, y + 0.95, y + 1.08, 0xc9a640); };
  cross(x, z, top + rise);
  if (towers) for (const u of towers.one ? [towers.one < 0 ? 2.1 : W - 2.1] : [2.1, W - 2.1]) {
    const t = F.quad(u - 2.1, u + 2.1, -4, 0.3), h = towers.h;
    S.prism(t, 0, h, wall, { pat: [ARCHED, 4.2, 4.4], from: h - 4.6, ...o });
    for (const y of [low, h - 5, h - 0.3]) S.prism(grow(t, 0.25), y, y + 0.4, trim);
    const [tx, tz] = F.at(u, -1.85);
    S.prism(grow(t, 0.15), h + 0.1, h + 2.3, roof, { shape: 6, rh: 2.1, roof }), cross(tx, tz, h + 2.2);
  }
  // the west door under three arches
  F.box(m - 3.9, m + 3.9, 0, 1.9, 4.6, 5.3, trim, { roof }), F.columns([m - 3.4, m - 1.2, m + 1.2, m + 3.4], 1.5, 0.22, 0, 4.7, MARBLE, 10), pane(F, m, 2, 0.3, 4, ARCHED, WOOD, { v: 0.12 });
};
/** The Saviour's, in the park, 1929: small, white, with the gable and the pilasters of a school of the last century. */
function saviour(S, own) {
  const ring = own[0].rings[0], h = 6.4, q = rect(ring), F = S.faces(q).filter((f) => f.L < 13).reduce((a, f) => (f.n[0] < a.n[0] ? f : a), S.faces(q)[1]), m = F.L / 2, D = Math.abs(G.ringArea(q)) / F.L, o = { flood: 0.6, lit: 0.3 };
  S.prism(grow(ring, 0.1), 0, 0.7, 0xbdb6a6), S.prism(ring, 0.7, h, 0xf3eee0, { pat: [ARCHED, 2.6, 4.4], from: 1, roof: TILES, ...o }), S.prism(grow(ring, 0.35), h - 0.4, h, WHITE, { roof: TILES });
  F.box(0.6, F.L - 0.6, -D + 1.6, 0, h, h + 2.4, 0xf3eee0, { shape: 1, rh: 2.2, dir: F.along() % 360, roof: TILES });
  F.pediment(0, F.L, -0.6, 0.35, h, 2.6, WHITE, 0xe8d7ac);
  for (const u of [0.4, m - 1.9, m + 1.9, F.L - 0.4]) F.box(u - 0.35, u + 0.35, 0, 0.25, 0.7, h - 0.4, WHITE);
  F.box(m - 1.1, m + 1.1, -0.5, 0.1, h + 2.2, h + 5, WHITE, { pat: [ARCHED, 2.2, 2.6], from: h + 2.4, shape: 1, rh: 0.7, dir: F.along() % 360, roof: TILES }), pane(F, m, 1.7, 0.4, 3.6, ARCHED, WOOD, { v: 0.1 });
}
/** Saint Christopher's on its hill, the old one: rough stone, one tiled roof, a wall with two bells. */
function oldChristopher(S, own) {
  const ring = own[0].rings[0], h = 5, q = rect(ring), F = S.faces(q).filter((f) => f.L < 14).reduce((a, f) => (f.n[0] < a.n[0] ? f : a)), m = F.L / 2, D = Math.abs(G.ringArea(q)) / F.L, wall = 0xb9ab90, o = { pat: [ROUGH, 0.6, 0.3], from: 0, flood: 0.5 };
  S.prism(ring, 0, h, wall, { ...o, roof: TILES }), F.box(-0.4, F.L + 0.4, -D + 1.2, 0.3, h, h + 2.5, wall, { shape: 1, rh: 2.4, dir: F.along() % 360, roof: TILES });
  for (const E of S.around(ring)) if (E.L > 15) for (const u of range(3, E.L - 3, 4)) pane(E, u, 0.8, 2.2, 3.9, ARCHED, 0xd9cfba, { v: 0.05, lit: 0.2 });
  pane(F, m, 1.5, 0, 2.9, ARCHED, WOOD, { v: 0.08 }), F.box(m - 1.8, m + 1.8, -0.3, 0.35, h + 1.8, h + 4.8, wall, { pat: [ARCHED, 1.8, 2.2], from: h + 2.3, shape: 1, rh: 0.8, dir: F.along() % 360, roof: TILES });
}

// ---------------------------------------------------------------- football and athletics
/** The stand of the municipal stadium, bent round the pitch from the north to the south: rows of seats for the runners' track of the town. */
const BACK = [[-1612.9, -103.6], [-1640.9, -108.9], [-1658.4, -121.7], [-1667.9, -140], [-1685.8, -232.7], [-1684.3, -251.3], [-1674.8, -268.3], [-1659.4, -282.8], [-1649.5, -288.1]];
const FRONT = [[-1613.9, -110.5], [-1637.7, -118.9], [-1656, -132.3], [-1660.5, -144.7], [-1678.3, -238.3], [-1677.3, -249.8], [-1669, -263.5], [-1655.9, -274.8], [-1647.1, -282.7]];
function municipal(S) {
  const rows = 9, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let k = 1; k < BACK.length; k++) {
    for (let r = 0; r < rows; r++) S.prism([mix(FRONT[k - 1], BACK[k - 1], r / rows), mix(FRONT[k], BACK[k], r / rows), mix(FRONT[k], BACK[k], (r + 1) / rows), mix(FRONT[k - 1], BACK[k - 1], (r + 1) / rows)], 0, 1.3 + r * 0.5, CONCRETE, { roof: r % 4 === 1 ? 0x9fb0b8 : 0xd9d5ca });
    const F = S.face(BACK[k - 1], BACK[k], FRONT[k]);
    F.box(0, F.L, -0.3, 0, 0, 6.9, 0xe4ded0), F.fins(0.3, F.L - 0.3, Math.max(1, Math.round(F.L / 5)), 0.5, 0, 0.35, 0, 6.6, CONCRETE);
    if (F.L > 60) F.sign('ΔΗΜΟΤΙΚΟ ΣΤΑΔΙΟ ΑΓΡΙΝΙΟΥ', F.L / 2, 0.36, 5.4, 1.4, 0x274f9c, { glow: 0.5 });
  }
}
/** A stand at the ground of Panetolikos, seats in the yellow and the blue of the club: the west and the east one have a roof, the curve on Prousiotissis street has not. */
const stand = ({ cover = 0, name } = {}) => (S, own) => {
  const [a, b, c] = front(own[0].rings[0]), F = S.face(a, b, c), L = F.L, deep = Math.hypot(c[0] - b[0], c[1] - b[1]) - 0.4, rows = Math.round(deep / 0.9), run = deep / rows, top = 1.3 + (rows - 1) * 0.5;
  for (let k = 0; k < rows; k++) F.box(0, L, -(k + 1) * run, -k * run, 0, 1.3 + k * 0.5, CONCRETE, { roof: k % 4 === 2 ? 0xe9c31c : 0x274f9c });
  F.box(0, L, -deep - 0.4, -deep, 0, top + 1.4, 0xe4ded0);
  const B = S.face(F.at(0, -deep - 0.4), F.at(L, -deep - 0.4), a);
  B.fins(0.4, L - 0.4, Math.round(L / 6), 0.5, 0, 0.35, 0, top + (cover ? cover : 1.2), CONCRETE);
  if (cover) F.box(0, L, -deep - 0.8, -1.5, top + cover, top + cover + 0.35, 0xdfe3e4);
  if (name) B.sign(name, L / 2, 0.36, top + 0.1, 1.5, 0x274f9c, { glow: 0.6 });
};
/** The four corners again with the front of the stand first: the side nearest to the middle of the pitch. */
function front(ring) {
  const far = ring.map((p, i) => { const q = ring[(i + 1) % 4]; return Math.hypot((p[0] + q[0]) / 2 - 219.5, (p[1] + q[1]) / 2 + 576.5); }), k = far.indexOf(Math.min(...far));
  return [0, 1, 2, 3].map((i) => ring[(k + i) % 4]);
}

/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const AGRINIO = [
  ['Δημαρχείο Αγρινίου', ['w9000000000000'], townHall],
  ['Καπναποθήκες Παπαστράτου', ['w727298870'], papastratos([[[-118, 170.5], [-101, 175.5], [-107.5, 228], [-125.5, 197]], [[-99, 176], [-80, 182.5], [-93.5, 229.5], [-105.5, 228]]])],
  ['Καπναποθήκες Παπαστράτου, Μακρή', ['w1423488192'], papastratos([[[-158, 202], [-142.5, 197], [-128, 222.5], [-138, 238.5]]])],
  ['Γραφεία Παπαστράτου', ['w1423488188'], offices],
  ['Νέες αποθήκες Παπαστράτου', ['w91283732'], brutal],
  ['Καπναποθήκες Παπαπέτρου', ['w90406984'], papapetrou],
  ['Καπναποθήκη Καμποσιώρα', ['w9000000000001'], kamposiora],
  ['Καπναποθήκες Ηλιού', ['w984149451'], iliou],
  ['Παλιά Λαχαναγορά', ['w386982234'], market],
  ['Σιδηροδρομικός Σταθμός', ['w295204926'], station],
  ['Τράπεζα της Ελλάδος', ['w659697728'], bank],
  ['Αρχοντικό Σωχωρίτη', ['w1210733823'], mansion],
  ['Παπαστράτεια Εκπαιδευτήρια', ['w814616041'], school],
  ['Αρχαιολογικό Μουσείο', ['w91283726'], museum],
  ['Παλαιό Νοσοκομείο', ['w243525554'], public1({ wall: 0xe8d6b0, h: 10.4, floors: 2, name: 'ΝΟΣΟΚΟΜΕΙΟΝ ΑΓΡΙΝΙΟΥ', way: [-0.4, 0.9] })],
  ['Δικαστήρια', ['w91283663'], courts],
  ['Ζωοδόχος Πηγή', ['w104555178'], byzantine({ wall: 0xeeeade, high: 12.5, r: 4.6, towers: { h: 19 }, at: 0.56 })],
  ['Άγιος Χριστόφορος', ['w265244606'], byzantine({ wall: 0xd9c7a2, stripe: 0xb0704e, low: 8.4, high: 13.4, r: 5, drum: 4, rise: 3.6, towers: { h: 20.5 }, at: 0.58 })],
  ['Αγία Τριάδα', ['w265241505'], byzantine({ wall: 0xe9d3a0, low: 7.2, high: 11, r: 3.7, towers: { h: 16.5 }, at: 0.6 })],
  ['Άγιος Γεώργιος', ['w265240089'], byzantine({ wall: 0xc9c3ac, stripe: 0xe2dcc8, low: 7, high: 10.8, r: 3.6, towers: { h: 15.5 }, at: 0.55 })],
  ['Άγιος Δημήτριος', ['w266125789'], byzantine({ wall: 0xe6d2b4, stripe: 0xbb7f5c, low: 8.6, high: 14, r: 7, drum: 3, rise: 4.2, at: 0.56, half: true, arm: 1.05, towers: { h: 22 } })],
  ['Άγιος Κωνσταντίνος', ['w265245513'], byzantine({ wall: 0xf0e6d0, low: 8, high: 12.6, r: 4.8, drum: 3.6, at: 0.62, towers: { h: 20 } })],
  ['Μεταμόρφωση Σωτήρος', ['w265241696'], saviour],
  ['Παλαιός Άγιος Χριστόφορος', ['w640366166'], oldChristopher],
  ['Δυτική κερκίδα Παναιτωλικού', ['w9000000000002'], stand({ cover: 4.6, name: 'ΠΑΝΑΙΤΩΛΙΚΟΣ Γ.Φ.Σ. 1926' })],
  ['Ανατολική κερκίδα Παναιτωλικού', ['w9000000000003'], stand({ cover: 4 })],
  ['Κούρβα Παναιτωλικού', ['w9000000000004'], stand({ name: 'ΠΑΝΑΙΤΩΛΙΚΟΣ' })],
  ['Δημοτικό Στάδιο', ['w1254070338'], municipal],
];
