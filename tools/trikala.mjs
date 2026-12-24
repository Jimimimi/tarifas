// The buildings one knows Trikala by. Same table and same words as in famous.mjs, which adds these for that city.
import { flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, NEO, OFFICE, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, TILES, WHITE, circle, doorway, grow, palace, rect } from './site.mjs';

const LEAD = 0x858b8c, BRICK = 0xa8624a, FIELD = 0xc6b697, HEWN = 0xd8cba9, ROOF = 0xb4aca0;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const cross = (S, x, z, y, h = 1.6, col = 0x8f8a78) => {
  S.prism(circle(x, z, 0.09, 6), y, y + h, col);
  S.prism([[x - 0.5, z - 0.06], [x + 0.5, z - 0.06], [x + 0.5, z + 0.06], [x - 0.5, z + 0.06]], y + h * 0.58, y + h * 0.58 + 0.13, col);
};

// ---------------------------------------------------------------- the Ottoman town
/** The mosque of Osman Shah, "Kursum", the one of lead: Mimar Sinan, about 1567, his only one in Greece. A cube of stone and brick in bands under one dome
    18 m across, a porch of five bays towards the north-west, and a minaret that has lost its cap. */
function kursum(S) {
  const F = S.face([267, 590.8], [281.6, 576], [286, 594]), L = F.L, m = L / 2, D = -6, E = -26, o = { pat: [ROUGH, 1, 0.42], flood: 0.75, lit: 0 };
  // the walls: three courses of stone, then two of brick
  F.box(0, L, E, D, 0, 11.4, HEWN, o);
  for (let y = 1; y < 11; y += 0.95) F.box(-0.05, L + 0.05, E - 0.05, D + 0.05, y, y + 0.2, 0xb5745a, { flood: 0.7 });
  F.box(-0.35, L + 0.35, E - 0.35, D + 0.35, 11.3, 11.8, 0xe2d6b8, { ...o, roof: LEAD });
  const hall = F.quad(0, L, E, D);
  for (const K of S.faces(hall)) {
    if (K.n[0] * F.n[0] + K.n[1] * F.n[1] > 0.9) continue; // the porch is there
    for (const u of [K.L * 0.27, K.L * 0.73]) pane(K, u, 1.7, 1.5, 4.3, PUNCHED, 0xe6dcc4, { v: 0.1, lit: 0.3 });
    for (const u of [K.L * 0.22, K.L / 2, K.L * 0.78]) pane(K, u, 1.6, 5.6, 8.4, ARCHED, HEWN, { v: 0.1, lit: 0.35 });
    pane(K, K.L / 2, 1.4, 9, 11, ARCHED, HEWN, { v: 0.1, lit: 0.35 });
  }
  // the drum with its buttresses, and the dome
  const [x, z] = F.at(m, (D + E) / 2);
  S.prism(circle(x, z, 9.75, 16), 11.4, 14.6, HEWN, { ...o, roof: LEAD }), S.prism(circle(x, z, 9.85, 16), 12.5, 12.75, 0xb5745a), S.prism(circle(x, z, 10.05, 16), 14.4, 14.85, 0xe2d6b8, { roof: LEAD });
  for (let k = 0; k < 16; k += 2) { const a = ((k + 0.5) / 16) * 6.2832, K = S.face([x + Math.cos(a - 0.08) * 9.6, z + Math.sin(a - 0.08) * 9.6], [x + Math.cos(a + 0.08) * 9.6, z + Math.sin(a + 0.08) * 9.6], [x, z]); pane(K, K.L / 2, 1.4, 12.2, 14.2, ARCHED, HEWN, { lit: 0.4 }); }
  S.prism(circle(x, z, 9.3, 36), 14.8, 22.6, LEAD, { shape: 5, rh: 7.7, roof: LEAD, flood: 0.8 });
  S.prism(circle(x, z, 0.12, 6), 22.4, 24.4, 0xc2a048), S.prism(circle(x, z, 0.32, 8), 22.6, 23.2, 0xc2a048);
  // the porch: columns and pointed arches, five small domes
  F.box(-0.2, L + 0.2, D, 0.2, 0, 0.5, 0xd4c8ae);
  F.box(0, L, -0.75, 0, 0.5, 6.6, HEWN, { pat: [ARCADE, L / 5, 6], from: 0.5, flood: 0.8, lit: 0.6 });
  for (const u of [0, L - 0.7]) F.box(u, u + 0.7, D, 0, 0.5, 6.6, HEWN, o);
  F.box(-0.3, L + 0.3, D, 0.35, 6.5, 7, 0xe2d6b8, { roof: LEAD });
  for (let k = 0; k < 5; k++) { const [a, b] = F.at((L * (k + 0.5)) / 5, D / 2); S.prism(circle(a, b, 2, 16), 7, 8.7, LEAD, { shape: 5, rh: 1.6, roof: LEAD }); }
  // the minaret at the western corner, of dressed stone
  const [a, b] = F.at(-1.6, D - 1.2);
  S.prism(circle(a, b, 2.3, 8), 0, 9.4, HEWN, o), S.prism(circle(a, b, 2.3, 8), 9.4, 11.6, HEWN, { shape: 6, rh: 2.1, roof: HEWN });
  S.prism(circle(a, b, 1.35, 14), 9.4, 24.6, 0xddd1b2, { ...o, pat: [SLABS, 1.1, 0.45] });
  for (const [r, y0, y1] of [[1.6, 23.2, 23.6], [1.9, 23.6, 24.1], [2.2, 24.1, 24.7]]) S.prism(circle(a, b, r, 14), y0, y1, 0xe4d9bd);
  S.prism(circle(a, b, 2.15, 14), 24.7, 25.7, 0xddd1b2, { pat: [SLOTS, 0.4, 1], from: 24.7, lit: 0, holes: [circle(a, b, 1.95, 14)] });
  S.prism(circle(a, b, 1.05, 14), 24.6, 29.4, 0xd2c5a4, o);
  S.block([F.at(-3.6, D + 1), F.at(-3.6, D - 3.4), F.at(0, D - 3.4), F.at(0, D + 1)]);
}
/** The tomb of its founder, eight-sided, under a dome of its own. */
function tomb(S) {
  const [x, z] = [304.1, 615.7], ring = circle(x, z, 4.9, 8);
  S.prism(ring, 0, 6, HEWN, { pat: [ROUGH, 1, 0.42], flood: 0.7, lit: 0, roof: LEAD });
  for (let y = 0.9; y < 5.6; y += 0.95) S.prism(circle(x, z, 4.95, 8), y, y + 0.2, 0xb5745a);
  for (const F of S.around(ring)) pane(F, F.L / 2, 1.5, 1.4, 4, ARCHED, 0xe6dcc4, { v: 0.08, lit: 0.2 });
  S.prism(circle(x, z, 5.2, 8), 5.8, 6.2, 0xe2d6b8, { roof: LEAD }), S.prism(circle(x, z, 4.4, 24), 6.2, 10, LEAD, { shape: 5, rh: 3.7, roof: LEAD });
  S.block(ring);
}

// ---------------------------------------------------------------- the fortress
/** The clock on the second terrace: 33 m of dressed stone, 1936, in the place of the Ottoman one. All the town sets its watch by it. */
function clock(S) {
  const [x, z] = [-409.1, -293], F = S.face([x - 3, z + 3], [x + 3, z + 3], [x, z]), T = 0xdccdab, P = 0xece2c8, o = { pat: [SLABS, 1.2, 0.55], flood: 1, lit: 0 };
  const stage = (r, y0, y1, col = T, more) => F.box(3 - r, 3 + r, -3 - r, -3 + r, y0, y1, col, { ...o, ...more });
  stage(3.7, 0, 1.2, FIELD), stage(3.3, 1.2, 7, T, { pat: [ROUGH, 1.1, 0.5] }), stage(3.55, 7, 7.5, P);
  stage(2.75, 7.5, 21.6), stage(3, 13.8, 14.2, P), stage(3.05, 21.4, 22, P);
  stage(2.85, 22, 26.2), stage(3.35, 26.2, 26.9, P, { pat: [SLABS, 40, 9] });
  // the belfry, open on all sides, and its little roof
  stage(1.6, 26.9, 30.2, 0x3a352e, { pat: [SLABS, 40, 9], flood: 0.4 });
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) F.box(3 + a * 1.9 - 0.6, 3 + a * 1.9 + 0.6, -3 + b * 1.9 - 0.6, -3 + b * 1.9 + 0.6, 26.9, 30.2, T, o);
  stage(2.8, 30.2, 30.8, P), stage(2.6, 30.8, 33, 0x9d5a42, { pat: undefined, shape: 6, rh: 2.1, roof: 0x9d5a42 });
  S.prism(circle(x, z, 0.08, 6), 32.8, 34.6, 0x6b6a5f);
  const q = F.quad(3 - 2.85, 3 + 2.85, -3 - 2.85, -3 + 2.85);
  for (const K of S.faces(q)) {
    const c = K.L / 2, ring = (r, v0, v1, col, more) => { // a dial, as upright strips of a disc
      for (let k = -5; k <= 5; k++) { const u = (k / 5.5) * r, h = Math.sqrt(Math.max(0, r * r - u * u)); K.box(c + u - r / 11, c + u + r / 11, v0, v1, 24.1 - h, 24.1 + h, col, more); }
    };
    ring(1.75, 0, 0.1, 0x3a352e), ring(1.55, 0.05, 0.16, 0xf8f4e4, { flood: 3, lit: 1 });
    for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832, u = c + Math.sin(a) * 1.3, y = 24.1 + Math.cos(a) * 1.3; K.box(u - 0.06, u + 0.06, 0.12, 0.2, y - 0.13, y + 0.13, 0x25211c); }
    K.beam(c - 0.03, 24.05, c + 0.55, 24.75, 0.13, 0.17, 0.22, 0x1c1916), K.box(c - 0.05, c + 0.05, 0.17, 0.22, 24, 25.25, 0x1c1916);
    for (const y of [9.5, 16]) pane(K, c, 1.1, y, y + 2.4, ARCHED, T, { v: -0.1, lit: 0.2 });
  }
  pane(F, 3, 1.8, 0.2, 3.4, ARCHED, 0x5a4636, { v: 0.72 });
  S.block(F.quad(-0.7, 6.7, -6.7, 0.7));
}

// ---------------------------------------------------------------- churches
/** One of the old parish churches of Varousi: a long low basilica of field stone under tiles, with a bell tower beside its western door. */
const basilica = ({ wall = FIELD, h = 5.6, tower = 11.5, side = 1, band = BRICK } = {}) => (S, own) => {
  const ring = own[0].rings[0], c = mean(ring), q = rect(ring), o = { pat: [ROUGH, 0.8, 0.36], flood: 0.6, lit: 0 };
  // F runs along the north or the south wall, west to east
  let F = S.face(q[0], q[1], c);
  if (F.d[0] < 0) F = S.face(q[1], q[0], c);
  const W = S.face(q[1], q[2], c).L, L = F.L;
  F.box(0, L, -W, 0, 0, h, wall, { ...o, roof: TILES });
  for (const y of [1.8, 3.6]) F.box(-0.04, L + 0.04, -W - 0.04, 0.04, y, y + 0.16, band);
  for (const K of S.faces(F.quad(0, L, -W, 0))) { const n = Math.max(2, Math.round(K.L / 3.6)); for (let k = 0; k < n; k++) pane(K, (K.L * (k + 0.5)) / n, 1.1, 2.3, 4.4, ARCHED, 0xe9dfc8, { v: 0.07, lit: 0.45 }); }
  F.box(-0.5, L + 0.5, -W - 0.5, 0.5, h, h + 0.25, 0x6a4a36, { roof: TILES }), F.box(-0.5, L + 0.5, -W - 0.5, 0.5, h + 0.25, h + 3, 0x6a4a36, { shape: 2, rh: 2.7, roof: TILES });
  const [ax, az] = F.at(L, -W / 2);
  S.prism(circle(ax, az, W * 0.2, 12), 0, h - 1, wall, o), S.prism(circle(ax, az, W * 0.2 + 0.3, 12), h - 1, h + 0.3, TILES, { shape: 6, rh: 1.2, roof: TILES });
  // the porch along the western end
  F.box(-3, 0, -W, 0, 3.3, 4.3, 0x6a4a36, { shape: 3, rh: 0.9, dir: F.along(), roof: TILES });
  for (let k = 0; k < 5; k++) F.box(-2.9, -2.6, -W * (0.03 + 0.235 * k) - 0.15, -W * (0.03 + 0.235 * k) + 0.15, 0, 3.3, 0x7a5a42);
  if (!tower) return cross(S, ...F.at(0, -W / 2), h + 2.6);
  const v = side > 0 ? 1.7 : -W - 1.7, t = F.quad(0.2, 3.4, v - 1.6, v + 1.6), [x, z] = F.at(1.8, v);
  S.prism(t, 0, tower - 3.4, wall, o);
  for (const y of [tower - 7, tower - 3.5, tower - 0.2]) S.prism(grow(t, 0.18), y, y + 0.3, 0xe0d4b6);
  S.prism(grow(t, -0.05), tower - 3.4, tower, 0xe0d4b6, { pat: [ARCHED, 1.6, 3.2], from: tower - 3.3, lit: 0, flood: 0.8 });
  S.prism(grow(t, 0.3), tower, tower + 1.9, TILES, { shape: 6, rh: 1.8, roof: TILES }), cross(S, x, z, tower + 1.8);
  S.block(t);
};
/** The larger ones of the last hundred years: a cross with a dome on it, and two towers at the front. */
const domed = ({ wall = 0xeadcba, trim = 0xf8f1e0, h = 9, r = 4.6, roof = TILES, towers = 17, bands } = {}) => (S, own) => {
  const ring = own[0].rings[0], c = mean(ring), q = rect(ring), o = { flood: 0.6, lit: 0.35 };
  let F = S.face(q[0], q[1], c);
  if (F.d[0] < 0) F = S.face(q[1], q[0], c);
  const W = S.face(q[1], q[2], c).L, L = F.L, m = L * 0.55, v = -W / 2, [x, z] = F.at(m, v);
  F.box(0, L, -W, 0, 0, h - 2, wall, { pat: [ARCHED, 3, h - 3.6], from: 1.4, roof, ...o }), F.box(-0.15, L + 0.15, -W - 0.15, 0.15, 0, 1, 0xb8b1a2), F.box(-0.3, L + 0.3, -W - 0.3, 0.3, h - 2.2, h - 1.8, trim, { roof });
  if (bands) for (let y = 1.6; y < h - 2.4; y += 0.9) F.box(-0.05, L + 0.05, -W - 0.05, 0.05, y, y + 0.17, bands);
  for (const [u0, u1, v0, v1, turn] of [[-0.2, L - 1, v - r - 0.6, v + r + 0.6, 90], [m - r - 0.6, m + r + 0.6, -W - 0.4, 0.4, 0]]) F.box(u0, u1, v0, v1, 0, h + 4, wall, { pat: [ARCHED, 2.6, h - 2], from: h - 6, shape: 1, rh: 2.4, dir: (F.along() + turn) % 360, roof, ...o });
  S.prism(circle(x, z, r, 20), h, h + 6.2, wall, { pat: [ARCHED, 2 * r * 0.314, 4], from: h + 2, ...o }), S.prism(circle(x, z, r + 0.35, 20), h + 6, h + 6.5, trim);
  S.prism(circle(x, z, r + 0.2, 24), h + 6.5, h + 6.5 + r * 0.85, roof, { shape: 5, rh: r * 0.85 - 0.05, roof }), cross(S, x, z, h + 6.4 + r * 0.85, 2);
  const [ax, az] = F.at(L, v);
  S.prism(circle(ax, az, r * 0.8, 14), 0, h - 0.6, wall, { pat: [ARCHED, 2.2, h - 4], from: 2, ...o }), S.prism(circle(ax, az, r * 0.8 + 0.35, 14), h - 0.6, h + 1.6, roof, { shape: 5, rh: 2.1, roof });
  for (const w of [-2.1, -W + 2.1]) {
    const t = F.quad(-0.4, 3.8, w - 2.1, w + 2.1), [a, b] = F.at(1.7, w);
    S.prism(t, 0, towers, wall, { pat: [ARCHED, 2.1, 4.4], from: towers - 4.8, ...o });
    for (const y of [h - 1, towers - 5, towers - 0.3]) S.prism(grow(t, 0.25), y, y + 0.4, trim);
    S.prism(circle(a, b, 2, 12), towers, towers + 2.7, roof, { shape: 5, rh: 2.6, roof }), cross(S, a, b, towers + 2.6);
  }
};

// ---------------------------------------------------------------- the town of 1880 to 1940
/** The law courts, about 1870: a barracks of the Ottoman army, long, plain and the same on both sides of its door. */
function courts(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xe7bf7c, h = 10.4, F = S.face([350.8, -63.2], [394.9, -52], c), B = S.face([356.2, -83.6], [400.2, -71.8], c);
  S.prism(grow(ring, 0.15), 0, 1, 0xb8b1a2), S.prism(ring, 1, h, wall, { pat: [NEO, 3, 4.7], from: 1, flood: 0.55, roof: ROOF });
  S.prism(grow(ring, 0.15), 5.5, 5.85, WHITE), S.prism(grow(ring, 0.65), h - 0.45, h + 0.1, WHITE, { roof: ROOF });
  S.prism(grow(rect(ring), 0.2), h + 0.1, h + 3.8, 0x6a4a36, { shape: 2, rh: 3.6, roof: TILES });
  for (const K of S.around(ring)) if (K.L > 6) for (const [a, b] of [[-0.1, 0.75], [K.L - 0.75, K.L + 0.1]]) K.box(a, b, -0.4, 0.15, 1, h - 0.4, WHITE);
  for (const K of [F, B]) { const m = K.L / 2; K.box(m - 4, m + 4, -1.2, 0.5, 0, h + 0.4, wall, { pat: [NEO, 2.6, 4.7], from: 1, flood: 0.55 }), K.pediment(m - 4.5, m + 4.5, -2, 0.9, h + 0.4, 2.4, WHITE, wall); }
  doorway(S.face(F.at(0, 0.5), F.at(F.L, 0.5), c), F.L / 2, { w: 4.2, h: 5, steps: 4 });
  F.sign('ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ', F.L / 2, 0.6, 9.3, 0.62, 0x5a4326, { glow: 0.6, serif: 1 }), flag(F, F.L / 2, 0.7, h + 2.6);
}
const house = (what) => (S, own) => {
  const ring = own[0].rings[0], K = S.around(ring);
  palace(S, ring, what);
  if (!what.sign) return;
  const F = what.at ? K.reduce((a, f) => { const d = (g) => { const [x, z] = g.at(g.L / 2, 0); return Math.hypot(x - what.at[0], z - what.at[1]); }; return d(f) < d(a) ? f : a; }) : K.reduce((a, f) => (f.L > a.L ? f : a));
  F.sign(what.sign, F.L / 2, 0.25, what.y ?? what.h - 1.6, what.size ?? 0.8, 0x4a3a26, { glow: 0.8, serif: 1 });
  if (what.flag) flag(F, F.L / 2, 0.3, what.h + 0.3);
};
/** The offices of the region: four floors of concrete round a yard. */
function region(S, own) {
  const [ring, ...holes] = own[0].rings, W = 0xe4dcc8, h = 14.6;
  S.prism(grow(ring, -0.7), 0, h, 0x3b444a, { pat: [OFFICE, 2.6, 3.5], from: 0.4, roof: ROOF, holes, lit: 0.4 });
  for (let f = 0; f <= 4; f++) S.prism(ring, f ? f * 3.55 - 0.3 : 0, f * 3.55 + (f ? 0.8 : 0.6), W, { roof: ROOF, holes, flood: 0.4 });
  for (const F of S.around(ring)) if (F.L > 12) F.fins(0.4, F.L - 0.4, Math.round(F.L / 5.2), 0.6, -0.7, 0.2, 0, h, W);
  const F = S.face([166.8, 9.2], [207.9, 20.5], mean(ring));
  F.box(F.L / 2 - 6, F.L / 2 + 6, 0, 3.4, 3.7, 4.4, W), F.columns([F.L / 2 - 5.4, F.L / 2 + 5.4], 2.9, 0.3, 0, 3.7, W, 10);
  F.sign('ΠΕΡΙΦΕΡΕΙΑΚΗ ΕΝΟΤΗΤΑ ΤΡΙΚΑΛΩΝ', F.L / 2, 0.3, 13.7, 0.85, 0x3a3a38, { glow: 0.7 }), flag(F, F.L / 2, 0.4, h + 0.9);
}
/** The old prison, now the museum of Vassilis Tsitsanis; the bath of Osman Shah came to light under its floor. */
function prison(S, own) {
  const ring = own[0].rings[0], c = mean(ring), q = rect(ring), F = S.face([185.1, 519.4], [216.7, 511.4], c), h = 8.6;
  S.prism(ring, 0, h, FIELD, { pat: [ROUGH, 0.9, 0.42], flood: 0.6, lit: 0, roof: TILES });
  for (const K of S.around(ring)) if (K.L > 9) {
    const n = Math.round(K.L / 3.8);
    for (let k = 0; k < n; k++) for (const y of [1.2, 5]) pane(K, (K.L * (k + 0.5)) / n, 1.5, y, y + 2.3, PUNCHED, 0xe6dac0, { v: 0.08, lit: 0.45 });
    K.box(0, K.L, -0.1, 0.12, 4.1, 4.4, 0xe0d4b6);
  }
  S.prism(grow(ring, 0.5), h - 0.3, h + 0.15, 0x6a4a36, { roof: TILES }), S.prism(grow(q, 0.1), h + 0.15, h + 3.6, 0x6a4a36, { shape: 2, rh: 3.4, roof: TILES });
  pane(F, F.L / 2, 2.6, 0.2, 3.7, ARCHED, 0x5a4030, { v: 0.12, lit: 0.8 });
  F.sign('ΜΟΥΣΕΙΟ ΤΣΙΤΣΑΝΗ', F.L / 2, 0.15, 7.7, 0.72, 0x3f2f22, { glow: 0.9, serif: 1 });
}

// ---------------------------------------------------------------- the mill, 1884
const mill = ({ h, floors, wall = FIELD, sign, long }) => (S, own) => {
  const ring = own[0].rings[0], q = long || rect(ring), H = (h - 0.6) / floors;
  S.prism(ring, 0, h, wall, { pat: [ROUGH, 0.9, 0.42], flood: 0.7, lit: 0, roof: TILES });
  for (const F of S.around(ring)) {
    const n = Math.floor(F.L / 3);
    if (F.L > 3.4) for (let k = 0; k < Math.max(1, n); k++) for (let f = 0; f < floors; f++) { const u = (F.L * (k + 0.5)) / Math.max(1, n), y = 0.9 + f * H; F.box(u - 0.95, u + 0.95, -0.1, 0.05, y - 0.15, y + 2.25, BRICK), pane(F, u, 1.5, y, y + 2, PUNCHED, 0xd9ccb0, { v: 0.09, lit: 0.6 }); }
    for (let f = 1; f < floors; f++) F.box(0, F.L, -0.1, 0.07, f * H + 0.35, f * H + 0.58, BRICK);
  }
  S.prism(grow(ring, 0.35), h - 0.35, h + 0.1, BRICK, { roof: TILES }), S.prism(grow(q, 0.3), h + 0.1, h + 3.3, 0x6a4a36, { shape: 2, rh: 3.1, roof: TILES });
  if (sign) { const F = S.face([-817.3, 1031.2], [-785.3, 1020.7], mean(ring)); F.sign(sign, F.L / 2, 0.15, h - 1.1, 0.95, 0x4a2f22, { glow: 0.9, serif: 1 }); }
};
function chimney(S, own) {
  const ring = own[0].rings[0], [x, z] = mean(ring);
  S.prism(ring, 0, 4.6, FIELD, { pat: [ROUGH, 0.9, 0.42], lit: 0, roof: TILES }), S.prism(grow(ring, 0.3), 4.4, 6, 0x6a4a36, { shape: 2, rh: 1.5, roof: TILES });
  for (let k = 0; k < 8; k++) S.prism(circle(x, z, 1.75 - k * 0.1, 14), 4 + k * 2.4, 6.4 + k * 2.4, BRICK, { pat: [SLABS, 0.5, 0.22], flood: 0.8, lit: 0 });
  S.prism(circle(x, z, 1.3, 14), 22.6, 23.2, 0xc07a5e), S.prism(circle(x, z, 1.15, 14), 23.2, 24, BRICK);
}
/** The railway station of the Thessaly line, from the days of the narrow gauge. */
function station(S) {
  const q = [[-393, 1034.7], [-383.3, 1028.7], [-365.4, 1056], [-375.3, 1062.2]], c = mean(q), h = 8.4, wall = 0xe9cf9a;
  S.prism(grow(q, 0.12), 0, 0.9, 0xb8b1a2), S.prism(q, 0.9, h, wall, { pat: [SHUTTERS, 3, 3.7], from: 0.9, flood: 0.5 });
  S.prism(grow(q, 0.12), 4.5, 4.8, WHITE), S.prism(grow(q, 0.7), h, h + 0.3, 0x6a4a36, { roof: TILES }), S.prism(grow(q, 0.6), h + 0.3, h + 3, 0x6a4a36, { shape: 2, rh: 2.6, roof: TILES });
  for (const F of S.faces(q)) {
    for (const [a, b] of [[-0.1, 0.6], [F.L - 0.6, F.L + 0.1]]) F.box(a, b, -0.4, 0.14, 0.9, h, 0xd8c8a4);
    if (F.L > 20) F.box(4, F.L - 4, 0, 3.2, 3.9, 4.1, 0x7d3a30), F.columns([5, F.L * 0.35, F.L * 0.65, F.L - 5], 2.9, 0.12, 0, 3.9, 0x4a5a4e, 8), F.sign('ΤΡΙΚΑΛΑ', F.L / 2, 0.15, 7.2, 0.8, 0x2f4a7a, { glow: 0.8 });
  }
  S.block(q);
}

const MAIN = [[-817.3, 1031.2], [-785.3, 1020.7], [-779.4, 1037.2], [-810.9, 1048.8]];
/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const TRIKALA = [
  ['Κουρσούμ Τζαμί', ['w1451634200', 'w1451634199', 'w1451634190'], kursum],
  ['Μαυσωλείο Οσμάν Σαχ', [], tomb, circle(304.1, 615.7, 4.9, 8)],
  ['Ρολόι', [], clock, [[-412.8, -296.7], [-405.4, -296.7], [-405.4, -289.3], [-412.8, -289.3]]],
  ['Άγιος Νικόλαος', ['w447013816'], domed({ wall: 0xe9d9b4, r: 4.4, h: 9.4, towers: 18 })],
  ['Άγιος Κωνσταντίνος', ['w1451634192'], domed({ wall: 0xd9c7a2, r: 4.8, h: 9, towers: 16, bands: 0xb5745a })],
  ['Άγιος Στέφανος', ['w447013780'], basilica({ wall: 0xe8d9b6, h: 7, tower: 15 })],
  ['Άγιοι Ανάργυροι', ['w447013812'], basilica({ h: 5.4 })],
  ['Φανερωμένη', ['w447013784'], basilica({ h: 6.2, tower: 13, side: -1 })],
  ['Αγία Επίσκεψη', ['w447013783'], basilica({ h: 5.4, tower: 12 })],
  ['Αγία Παρασκευή', ['w447013782'], basilica({ h: 5.2, side: -1 })],
  ['Αγία Μαρίνα', ['w1085606978'], basilica({ h: 4.8, tower: 0 })],
  ['Δικαστικό Μέγαρο', ['w1321786795'], courts],
  ['Δημαρχείο', ['w273310989'], house({ h: 9.8, floors: 2, wall: 0xf0dcae, bay: 3.1, base: 1.2, cornice: 0.7, balconies: [1], sign: 'ΔΗΜΑΡΧΕΙΟ', at: [-129, 240], flag: true })],
  ['Πανελλήνιον', ['w519172767'], house({ h: 13.2, floors: 3, wall: 0xf1dfb8, bay: 2.9, base: 0.8, cornice: 0.8, ground: 1, balconies: [1, 2], sign: 'ΠΑΝΕΛΛΗΝΙΟΝ', at: [15, 82], y: 11.9 })],
  ['Περιφερειακή Ενότητα', ['r6640297'], region],
  ['Μουσείο Τσιτσάνη', ['w481539329'], prison],
  ['Μύλος Ματσόπουλου', ['w1489753773'], mill({ h: 14.6, floors: 4, sign: 'ΜΥΛΟΣ ΜΑΤΣΟΠΟΥΛΟΥ', long: MAIN })],
  ['Μύλος, παλιά αποθήκη', ['w1489754313'], mill({ h: 7.6, floors: 2 })],
  ['Μύλος, σιλό', ['w1489754657'], mill({ h: 8.2, floors: 2, wall: 0xcdb48c })],
  ['Μύλος, καμινάδα', ['w1489754034'], chimney],
  ['Σταθμός Τρικάλων', ['w110214667', 'w1074979755'], station],
];
