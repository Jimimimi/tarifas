// The buildings one knows Heraklion by. Same table and same words as in famous.mjs, which adds these for that city.
// Candia is its Venetian name, and much of this is what the Venetians left: the fortress, the shipyards, the loggia, the churches, the gates.
import * as G from './geo.mjs';
import { archway, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, ARCHES, GLASS, LOUVRE, NEO, PUNCHED, ROUGH, SLABS, SLOTS, TILES, WHITE, circle, doorway, grow, palace, range, rect } from './site.mjs';

const LIME = 0xd2bb92, PALE = 0xe3d3b2, SAND = 0xc9ae82, SHADE = 0x2b2620, LEAD = 0x9aa09c, FLAT = 0xb9ab92, PLASTER = 0xf0dfb9;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const cut = { pat: [SLABS, 0.95, 0.48], flood: 0.8, lit: 0 }; // squared blocks
const across = (F) => (F.along() + 90) % 360; // for a ridge along the wall

/** An opening with a round head in a thick wall: a dark hole in a frame that stands out a little. */
function hole(F, u, w, y0, y1, { col = PALE, frame = 0.35, out = 0.16, dark = SHADE, v = 0 } = {}) {
  F.box(u - w / 2 - frame, u + w / 2 + frame, v - 0.3, v + out, y0, y1 - w / 2, col, { flood: 0.8 });
  archway(F, u, w / 2, v - 0.3, v + out, y1 - w / 2, y1 + frame, col, { n: 10, ring: frame, o: { flood: 0.8 } });
  F.box(u - w / 2, u + w / 2, v - 0.3, v + out + 0.02, y0, y1 - w / 2, dark, { flood: 0.1, lit: 0 });
  for (let k = 0; k < 6; k++) { // the head, in steps too small to see
    const a = Math.cos(((k + 0.5) / 6) * 1.5708) * (w / 2), h = (w / 2) / 6;
    const y = y1 - w / 2 + Math.sin((k / 6) * 1.5708) * (w / 2), t = y1 - w / 2 + Math.sin(((k + 1) / 6) * 1.5708) * (w / 2);
    F.box(u - a, u + a, v - 0.3, v + out - 0.04, y, Math.max(t, y + h * 0.1), dark, { flood: 0.1, lit: 0 });
  }
}
/** The winged lion of Saint Mark on a slab of marble. */
function lion(F, u, y, k = 1, v = 0) {
  const b = (a, c, d, e, out) => F.box(u + a * k, u + c * k, v, v + out, y + d * k, y + e * k, 0xd9d2c0, { flood: 1 });
  F.box(u - 2 * k, u + 2 * k, v - 0.1, v + 0.12, y - 0.3 * k, y + 2.7 * k, 0xefe8d8, { flood: 1 });
  F.box(u - 1.75 * k, u + 1.75 * k, v, v + 0.15, y, y + 2.4 * k, 0xb7aa90, { flood: 0.9 });
  b(-1.1, 0.9, 0.75, 1.35, 0.3), b(0.6, 1.35, 1.1, 1.95, 0.36), b(1.2, 1.55, 1.2, 1.5, 0.34); // body, mane, muzzle
  for (const a of [-1.05, -0.6, 0.3]) b(a, a + 0.24, 0.1, 0.8, 0.28);
  b(0.9, 1.5, 0.55, 0.95, 0.3); // the paw on the book
  for (let i = 0; i < 5; i++) b(-1.2 + i * 0.26, -0.85 + i * 0.26, 1.3, 2.25 - i * 0.12, 0.26); // the wing
  b(-1.5, -1.05, 1.1, 1.22, 0.24), b(-1.5, -1.38, 1.1, 1.9, 0.24);
}
/** Battlements along every wall of a ring, set back from its edge by nothing. */
function merlons(S, ring, y, { step = 2.7, w = 1.55, h = 1.5, t = 0.9, col = LIME } = {}) {
  for (const F of S.around(ring)) {
    const n = Math.round(F.L / step);
    for (let k = 0; k < n; k++) { const u = (F.L * (k + 0.5)) / n; F.box(u - w / 2, u + w / 2, -t, 0, y, y + h, col, { ...cut, shape: 4, rh: 0.35, dir: F.along() }); }
  }
}

// ---------------------------------------------------------------- the harbour
/** Koules, Rocca a Mare, 1523 to 1540: a high square part towards the town, a low rounded one towards the open sea. */
function koules(S, own) {
  const ring = own[0].rings[0], high = [[308, -576.5], [292.6, -610], [301.5, -615.2], [350, -638], [357, -622], [345.6, -594.1]], A = 8.6, B = 13.4;
  S.up = 0;
  for (const [k, y] of [[1.3, 1.4], [0.9, 3], [0.55, 4.6], [0.25, 6.2]]) S.prism(grow(ring, k), 0, y, SAND, { ...cut, roof: SAND });
  S.prism(ring, 0, A, LIME, { ...cut, roof: FLAT });
  S.prism(grow(ring, 0.3), A - 0.9, A - 0.5, PALE, { ...cut, roof: FLAT });
  S.prism(ring, A, A + 1.1, LIME, { ...cut, holes: [grow(ring, -1.2)] }), merlons(S, ring, A + 1.1);
  S.prism(high, A, B, LIME, { ...cut, roof: FLAT }), S.prism(grow(high, 0.3), B - 0.9, B - 0.5, PALE, { ...cut, roof: FLAT });
  S.prism(high, B, B + 1.1, LIME, { ...cut, holes: [grow(high, -1.2)] }), merlons(S, high, B + 1.1);
  // gun ports low over the water, small windows above them
  for (const F of S.around(ring)) if (F.L > 9) for (let k = 0, n = Math.max(1, Math.round(F.L / 9)); k < n; k++) { const u = (F.L * (k + 0.5)) / n; F.box(u - 0.9, u + 0.9, -0.5, 0.9, 2.7, 3.9, SHADE, { lit: 0 }), F.box(u - 0.35, u + 0.35, -0.3, 0.05, 6.1, 7.1, SHADE, { lit: 0 }); }
  // the gate, on the side of the town
  const T = S.face([308, -576.5], [292.6, -610], mean(ring));
  T.box(T.L / 2 - 3.4, T.L / 2 + 3.4, -0.5, 1.6, 0, 6.6, PALE, cut), hole(T, T.L / 2, 3, 0, 4.4, { v: 1.6, col: 0xeadcbd }), lion(T, T.L / 2, 8.3, 1.25);
  const N = S.face([301.5, -615.2], [350, -638], mean(ring)); // and the great lion over the northern entrance
  lion(N, N.L * 0.45, 8, 1.5), hole(N, N.L * 0.45, 2.4, 0.2, 5, { v: 1.2, col: 0xeadcbd });
  // the round foot of the old minaret, which carried the light; a guard house; the flag
  S.prism(circle(322, -615, 2.7, 16), B, B + 5.4, PALE, cut), S.prism(circle(322, -615, 3, 16), B + 5.2, B + 5.7, PALE, cut), S.prism(circle(322, -615, 2, 16), B + 5.7, B + 7.4, 0xb9ab92, { shape: 5, rh: 1.6, roof: 0xb9ab92 });
  T.box(15, 23, -22, -15, B, B + 3.6, PALE, { ...cut, shape: 4, rh: 1, dir: T.along() });
  flag(T, T.L / 2, -1.6, B + 1.1, 'gr', 7);
}
/** The shipyards: long vaults side by side, open to the harbour, where galleys were built and hauled up for the winter. */
function vaults(n, { deep, h = 9.6, a, b, ruin = 0 }) {
  return (S, own) => {
    const F = S.face(a, b, [(a[0] + b[0]) / 2, 0]), w = F.L / n; // the sea is in the north of them
    S.settle([a, b, F.at(F.L / 2, -deep)], 0.5);
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5), r = w / 2 - 0.85, s = h - r - 1.5;
      const back = k < n - ruin ? -deep : -deep * 0.45;
      for (const [p, q] of [[w * k, w * k + 0.85], [w * (k + 1) - 0.85, w * (k + 1)]]) F.box(p, q, back, 0, 0, h - 1.2, SAND, { ...cut, roof: FLAT });
      F.box(w * k + 0.8, w * (k + 1) - 0.8, back, back + 0.8, 0, h - 1.4, SAND, cut);
      F.box(w * k, w * (k + 1), back, -1.05, s + r * 0.72, h, SAND, { ...cut, shape: 4, rh: h - s - r * 0.72 - 0.3, dir: F.along(), roof: 0xc2aa82 });
      archway(F, u, r, -1.1, 0, s, h - 0.6, LIME, { n: 14, ring: 0.7, trim: PALE, o: cut });
      F.box(w * k, w * k + 0.86, -1.1, 0.02, 0, h - 0.6, LIME, cut), F.box(w * (k + 1) - 0.86, w * (k + 1), -1.1, 0.02, 0, h - 0.6, LIME, cut);
      F.box(w * k + 0.85, w * (k + 1) - 0.85, back + 0.8, back + 0.9, 0, s + r * 0.6, 0x3c342a, { lit: 0 });
      S.block(F.quad(w * k, w * (k + 1), back, 0));
    }
  };
}

// ---------------------------------------------------------------- round the Lions
/** The Loggia of Francesco Morosini, 1628, where the nobles met: seven arches over seven, Doric below and Ionic above. The town hall is behind it. */
function loggia(S, own) {
  const ring = own[0].rings[0], F = S.face([71.4, -93.9], [62.9, -68.7], mean(ring)), D = 9.4, L = F.L, H = 5.9, top = 2 * H + 1.5, o = { pat: [SLABS, 1.1, 0.55], flood: 0.95, lit: 0 }, stone = 0xe8d9b8, frame = 0xf3e9d2;
  S.settle([F.at(0, 2), F.at(L, 2), F.at(L / 2, 2)], 0.7);
  const rear = [F.at(0, -D), F.at(L, -D), ...ring.slice(2, 7).reverse()].filter((p) => (p[0] - F.a[0]) * -F.n[0] + (p[1] - F.a[1]) * -F.n[1] >= D - 0.1), hall = rect(rear.length > 2 ? rear : ring);
  S.prism(hall, 0, 10.6, PLASTER, { pat: [NEO, 3.3, 4.9], from: 0.6, roof: FLAT, flood: 0.5 }), S.prism(grow(hall, 0.4), 10.5, 11, frame, { roof: FLAT });
  F.box(-0.3, L + 0.3, -D, 0.3, 0, 0.5, frame, { flood: 0.9 });
  F.box(0.6, L - 0.6, -D + 0.4, -D + 0.8, 0.5, top, stone, { pat: [ARCHED, L / 7, H], from: 0.5, flood: 0.7, lit: 0.6 });
  for (const y of [0.5, H + 0.75]) {
    const n = 7, w = L / n, up = y > 1, sides = [[F, n, w, L], ...[S.face(F.at(0, 0), F.at(0, -D), F.at(L / 2, -D / 2)), S.face(F.at(L, 0), F.at(L, -D), F.at(L / 2, -D / 2))].map((K) => [K, 2, K.L / 2, K.L])];
    for (const [K, m, b, len] of sides) {
      for (let k = 0; k < m; k++) {
        const u = b * (k + 0.5), r = b / 2 - 0.62;
        archway(K, u, r, -0.8, 0, y + 2.9, y + H - 1, stone, { n: 12, ring: 0.3, trim: frame, o });
        // a parapet between the pillars; below, the middle one is the way in
        if (up || K !== F || k !== 3) K.box(u - r, u + r, -0.6, -0.25, y, y + 1.05, frame, { pat: up ? [ARCHES, 0.42, 0.95] : [SLABS, 1.4, 1.1], flood: 0.8, lit: 0 });
      }
      for (let k = 0; k <= m; k++) {
        const u = b * k, e = !k || k === m;
        K.box(Math.max(0, u - 0.62), Math.min(len, u + 0.62), -0.85, 0, y, y + H - 1, stone, o);
        if (e) K.box(Math.max(-0.1, u - 0.75), Math.min(len + 0.1, u + 0.75), -0.4, 0.28, y, y + H - 1, frame, { flood: 0.9 });
        else K.columns([u], 0.18, 0.3, y, y + H - 1, frame);
      }
      // beam, frieze with its triglyphs, cornice
      K.box(-0.2, len + 0.2, -0.9, 0.42, y + H - 1, y + H - 0.72, frame, { flood: 0.9 });
      K.box(-0.12, len + 0.12, -0.9, 0.3, y + H - 0.72, y + H - 0.1, stone, { pat: [SLOTS, up ? 1.5 : 0.5, 0.6], from: y + H - 0.72, lit: 0, flood: 0.9 });
      if (!up) K.fins(0.3, len - 0.3, m * 2, 0.42, 0.28, 0.38, y + H - 0.72, y + H - 0.12, frame, { flood: 0.95 });
      K.box(-0.5, len + 0.5, -0.9, 0.8, y + H - 0.12, y + H + 0.25, frame, { flood: 0.9 });
    }
  }
  F.box(0, L, -D, 0, H + 0.4, H + 0.8, frame), F.box(0, L, -D, 0, top - 0.6, top - 0.1, FLAT);
  for (const [u0, u1, v0, v1] of [[0, L, -0.45, 0], [0, 0.45, -D, 0], [L - 0.45, L, -D, 0]]) F.box(u0, u1, v0, v1, top, top + 1.05, frame, { pat: [ARCHES, 0.42, 1], from: top, lit: 0, flood: 0.9 });
  flag(F, L / 2, -0.8, top, 'gr', 4.4);
}
/** San Marco, 1239, cathedral of the Venetian dukes and later a mosque: a high nave, low aisles, a porch of five arches on marble columns. */
function marco(S, own) {
  const F = S.face([24.7, -11.3], [32.5, -26.9], mean(own[0].rings[0])), L = F.L, D = 39.6, wall = 0xdcc9a3, o = { flood: 0.75, lit: 0.3 }, a = 4.6;
  S.settle([F.at(0, 1), F.at(L, 1)], 0.5);
  F.box(0, L, -D, -4.2, 0, 6.6, wall, { pat: [SLABS, 1, 0.5], ...o, roof: TILES });
  for (const [u0, u1, turn] of [[-0.3, a, 180], [L - a, L + 0.3, 0]]) F.box(u0, u1, -D, -4.2, 6.6, 8, wall, { shape: 3, rh: 1.3, dir: (F.along() + turn) % 360, roof: TILES });
  F.box(a, L - a, -D, -4.2, 6.6, 12.6, wall, { pat: [SLABS, 1, 0.5], ...o, shape: 1, rh: 2.4, dir: F.along(), roof: TILES });
  F.box(a - 0.4, L - a + 0.4, -D, -4, 10.1, 10.4, PALE);
  for (const K of [S.face(F.at(0, -4.2), F.at(0, -D), F.at(L / 2, -D / 2)), S.face(F.at(L, -4.2), F.at(L, -D), F.at(L / 2, -D / 2))]) for (let k = 0; k < 7; k++) hole(K, (K.L * (k + 0.5)) / 7, 1, 2.4, 4.8, { dark: 0x33302b }), pane(K, (K.L * (k + 0.5)) / 7, 1.4, 8.2, 9.9, ARCHED, wall, { v: -a, lit: 0.4 });
  pane(F, L / 2, 2.2, 9, 11.2, ARCHED, wall, { v: -4.18, lit: 0.5 });
  // the porch
  const n = 5, w = L / n;
  F.box(0, L, -4.2, 0.2, 0, 0.45, 0xe9e2d2), F.steps(0, L, 0.2, 3, 0xe9e2d2);
  for (let k = 0; k < n; k++) archway(F, w * (k + 0.5), w / 2 - 0.32, -0.7, 0, 3.7, 5.9, 0xe9dcc0, { n: 10, ring: 0.3, trim: WHITE, o: { flood: 0.9 } }), hole(F, w * (k + 0.5), k === 2 ? 1.9 : 1.1, k === 2 ? 0.45 : 1.6, 4, { v: -4.2, dark: 0x4a3526 });
  F.columns(range(0.36, L - 0.36, n + 1), -0.35, 0.27, 0.45, 3.85, 0xf1ece0);
  F.box(-0.2, L + 0.2, -4.3, 0.35, 5.9, 7.2, 0xe9dcc0, { shape: 3, rh: 0.9, dir: across(F), roof: TILES, flood: 0.8 });
}
/** Saint Titus, first bishop of Crete: a mosque of 1872 on the ruins of older churches, a church since 1925. A cube of pale stone with a dome and a crest of leaves. */
function titos(S) {
  const F = S.face([113.3, -108.6], [124.9, -128.6], [132, -111]), W = F.L, D = 31, stone = 0xe9d8b4, trim = 0xf6ecd6, o = { flood: 0.85, lit: 0.3 }, y1 = 7.4, y2 = 13.4;
  S.settle([F.at(0, 1), F.at(W, 1)], 0.6);
  const body = F.quad(0, W, -D, -6), front = F.quad(0, W, -6, 0);
  F.box(-0.2, W + 0.2, -D - 0.2, 0.2, 0, 1, 0xcfc0a0, { flood: 0.8 });
  S.prism(body, 0, y2, stone, { pat: [SLABS, 1.1, 0.55], ...o, roof: FLAT }), S.prism(front, 0, y1 + 1.6, stone, { pat: [SLABS, 1.1, 0.55], ...o, roof: FLAT });
  const Q = S.faces(F.quad(0, W, -D, -6)), all = [[F, 5, 0], ...Q.filter((K) => K.n[0] * F.n[0] + K.n[1] * F.n[1] < 0.5).map((K) => [K, K.L > 24 ? 6 : 5, 0])];
  for (const [K, n] of all) {
    const w = K.L / n;
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5), way = K === F && k === 2;
      hole(K, u, way ? 2.4 : 1.5, way ? 0.6 : 2, way ? 5.4 : 5.2, { col: trim, frame: 0.42, out: 0.2, dark: way ? 0x4b3424 : 0x2f3a40 });
      if (K !== F) hole(K, u, 1.35, 8.6, 11.6, { col: trim, frame: 0.36, out: 0.18, dark: 0x2f3a40 });
    }
    // thin pilasters between them, and the bands
    for (let k = 0; k <= n; k++) K.box(Math.max(-0.05, w * k - 0.3), Math.min(K.L + 0.05, w * k + 0.3), 0, 0.26, 1, K === F ? y1 + 1 : y2 - 0.6, trim, { flood: 0.9 });
    for (const y of K === F ? [y1 - 0.4, y1 + 1.1] : [y1 - 0.4, y2 - 0.7]) K.box(-0.25, K.L + 0.25, -0.1, 0.42, y, y + 0.42, trim, { flood: 0.9 });
  }
  // the crest: leaves of stone all the way round, taller at the corners
  const leaves = (K, y, v = 0) => { const n = Math.round(K.L / 1.05); for (let k = 0; k < n; k++) { const u = (K.L * (k + 0.5)) / n; K.box(u - 0.36, u + 0.36, v - 0.3, v, y, y + 0.75, trim, { flood: 0.95 }), K.box(u - 0.2, u + 0.2, v - 0.3, v, y + 0.75, y + 1.15, trim, { flood: 0.95 }); } };
  for (const K of Q) leaves(K, y2); leaves(F, y1 + 1.6);
  for (const K of S.faces(front)) if (K.L < 10) leaves(K, y1 + 1.6);
  for (const [u, v] of [[0.6, -6.6], [W - 0.6, -6.6], [0.6, -D + 0.6], [W - 0.6, -D + 0.6]]) S.prism(circle(...F.at(u, v), 0.75, 8), y2 - 0.4, y2 + 2.2, trim, { flood: 0.9 }), S.prism(circle(...F.at(u, v), 0.85, 8), y2 + 2.2, y2 + 3.4, LEAD, { shape: 5, rh: 1.1, roof: LEAD });
  // the dome on its drum
  const [x, z] = F.at(W / 2, -6 - (D - 6) / 2);
  S.prism(circle(x, z, 7.9, 8), y2, y2 + 1.3, stone, o), S.prism(circle(x, z, 7.2, 24), y2 + 1.3, y2 + 4.2, stone, { pat: [ARCHED, 1.88, 2.7], from: y2 + 1.4, ...o }), S.prism(circle(x, z, 7.5, 24), y2 + 4.1, y2 + 4.6, trim, { flood: 0.9 });
  S.prism(circle(x, z, 7.2, 32), y2 + 4.6, y2 + 9.6, 0xb7b9b0, { shape: 5, rh: 4.9, roof: 0xb7b9b0, flood: 0.7 }), S.prism(circle(x, z, 0.1, 6), y2 + 9.5, y2 + 11.6, 0xc9a640), F.box(W / 2 - 0.5, W / 2 + 0.5, -6 - (D - 6) / 2 - 0.05, -6 - (D - 6) / 2 + 0.05, y2 + 10.7, y2 + 10.85, 0xc9a640);
  // the little belfry that took the place of the minaret
  const t = F.quad(W - 3.4, W - 0.4, -5.4, -2.4);
  S.prism(t, y1 + 1.6, y2 + 4.6, stone, { pat: [ARCHED, 3, 4.6], from: y2, ...o }), S.prism(grow(t, 0.25), y2 + 4.6, y2 + 5, trim), S.prism(circle(...F.at(W - 1.9, -3.9), 1.6, 12), y2 + 5, y2 + 7, LEAD, { shape: 5, rh: 1.9, roof: LEAD });
}
/** The cathedral of the town's own saint, by Athanasios Mousis, 1862 to 1895: 43 by 29 m, a cross with a dome on a high drum, two towers of 33 m. */
function minas(S, own) {
  const ring = own[0].rings[0], c = mean(ring), F = S.face([-192.7, 144.8], [-182.2, 171.2], c), W = F.L, D = 38.8, wall = 0xf0dcae, trim = 0xfbf3de, dome = 0xb9735a, o = { flood: 0.75, lit: 0.4 }, y = 13.2, m = W / 2, v = -D * 0.5, [x, z] = F.at(m, v), B = S.face([-228.8, 159], [-218.3, 185.4], c);
  S.settle([F.at(0, 1), F.at(W, 1), F.at(m, -D - 1)], 0.6);
  S.prism(grow(ring, 0.3), 0, 1.3, 0xcfc3a8, { flood: 0.7 });
  F.box(0, W, -D, 0, 0, y, wall, { pat: [ARCHED, 3.55, 5.9], from: 1.4, roof: dome, ...o });
  for (const h of [7, y - 0.6]) S.prism(grow(ring, 0.35), h, h + 0.55, trim, { roof: dome, flood: 0.8 });
  // the arms of the cross under their gables, a great window of three lights in each end
  for (const [a, b, p, q, K] of [[m - 6, m + 6, -D + 0.6, -0.6, F], [0.6, W - 0.6, v - 6, v + 6, null]]) {
    F.box(a, b, p, q, y, y + 7.6, wall, { shape: 1, rh: 2.8, dir: K ? F.along() : across(F), roof: dome, ...o }), F.box(a - 0.3, b + 0.3, p - 0.3, q + 0.3, y + 4.5, y + 4.9, trim);
  }
  const sides = [[F, m], [B, B.L / 2], [S.face([-228.8, 159], [-192.7, 144.8], c), D / 2], [S.face([-218.3, 185.4], [-182.2, 171.2], c), D / 2]];
  for (const [K, u] of sides) {
    for (const [d, w, t] of [[-2.7, 1.9, 5.6], [0, 2.3, 6.6], [2.7, 1.9, 5.6]]) hole(K, u + d, w, 8, 8 + t, { col: trim, frame: 0.35, out: 0.28, dark: 0x34414a });
    for (const d of [-6.4, 6.4]) K.box(u + d - 0.55, u + d + 0.55, 0, 0.4, 1.3, y + 4.6, trim, { flood: 0.85 });
    K.box(u - 6.5, u + 6.5, -0.3, 0.32, y - 0.1, y + 0.3, trim);
  }
  // doors: three in the west, one in the middle of each long side; the apse in the east between the towers
  for (const d of [-9, 0, 9]) hole(B, B.L / 2 + d, d ? 1.9 : 2.6, 1.2, d ? 5.2 : 6.2, { col: trim, frame: 0.5, out: 0.35, dark: 0x5a3b24 });
  for (const [K, u] of sides.slice(1)) K.steps(u - 4, u + 4, 0.3, 7, 0xe0d8c6);
  for (const [K, u] of sides.slice(2)) hole(K, u, 2.4, 1.2, 5.8, { col: trim, frame: 0.5, out: 0.35, dark: 0x5a3b24 });
  S.prism(circle(...F.at(m, -0.4), 4.7, 20), 0, 7, wall, { pat: [ARCHED, 2.1, 4.6], from: 1.8, ...o }), S.prism(circle(...F.at(m, -0.4), 5, 20), 7, 9.6, dome, { shape: 5, rh: 2.4, roof: dome });
  // the drum and the dome, four small ones over the corners
  S.prism(circle(x, z, 7.1, 8), y + 3, y + 7.2, wall, o), S.prism(circle(x, z, 6.1, 24), y + 7.2, y + 13.6, wall, { pat: [ARCHED, 2.39, 5.8], from: y + 7.5, ...o });
  S.prism(circle(x, z, 6.5, 24), y + 13.4, y + 14, trim, { flood: 0.9 }), S.prism(circle(x, z, 6.2, 32), y + 14, y + 19.6, dome, { shape: 5, rh: 5.5, roof: dome, flood: 0.7 });
  S.prism(circle(x, z, 0.75, 10), y + 19.3, y + 20.8, trim), S.prism(circle(x, z, 0.1, 6), y + 20.8, y + 23.4, 0xc9a640), F.box(m - 0.6, m + 0.6, v - 0.06, v + 0.06, y + 22.3, y + 22.5, 0xc9a640);
  for (const [u, w] of [[5.4, -D + 6.4], [W - 5.4, -D + 6.4]]) S.prism(circle(...F.at(u, w), 2.7, 16), y, y + 2.6, wall, { pat: [ARCHED, 1.4, 2.4], from: y + 0.1, ...o }), S.prism(circle(...F.at(u, w), 2.95, 16), y + 2.6, y + 5.2, dome, { shape: 5, rh: 2.4, roof: dome });
  // the bell towers
  for (const u of [2.7, W - 2.7]) {
    const t = (r) => F.quad(u - r, u + r, -2.5 - r, -2.5 + r), at = F.at(u, -2.5);
    S.prism(t(3.1), 0, 15.6, wall, { pat: [ARCHED, 3.1, 6.6], from: 1.8, ...o });
    for (const [r, y0, y1] of [[2.8, 15.6, 21.6], [2.5, 21.6, 27]]) S.prism(t(r), y0, y1, wall, { pat: [ARCADE, r, y1 - y0 - 0.4], from: y0 + 0.2, ...o });
    for (const [r, h] of [[3.5, 7], [3.5, 15.2], [3.2, 21.3], [2.9, 26.7]]) S.prism(t(r), h, h + 0.55, trim, { flood: 0.9 });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) F.box(u + a * 2.75 - 0.42, u + a * 2.75 + 0.42, -2.5 + b * 2.75 - 0.42, -2.5 + b * 2.75 + 0.42, 1.3, 15.4, trim, { flood: 0.85 });
    S.prism(circle(...at, 2.1, 12), 27.2, 28.7, wall, o), S.prism(circle(...at, 2.3, 20), 28.7, 31.6, dome, { shape: 5, rh: 2.8, roof: dome, flood: 0.7 }), S.prism(circle(...at, 0.09, 6), 31.5, 33.4, 0xc9a640), F.box(u - 0.4, u + 0.4, -2.55, -2.45, 32.6, 32.75, 0xc9a640);
  }
}
/** A small church of cut stone under tiles, with a round window and a wall for its bells. o: how high, how many naves, colours. */
function chapel(front, { h = 6.4, naves = 1, wall = LIME, rise = 2.4, windows = 3 } = {}) {
  return (S, own) => {
    const q = rect(own[0].rings[0]), c = mean(q), F = S.faces(q).reduce((a, K) => (K.n[0] * front[0] + K.n[1] * front[1] > a.n[0] * front[0] + a.n[1] * front[1] ? K : a)), W = F.L, D = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) + Math.hypot(q[1][0] - q[2][0], q[1][1] - q[2][1]) - W, w = W / naves;
    S.settle([F.at(0, 1), F.at(W, 1), F.at(W / 2, -D)], 0.5);
    S.prism(q, 0, h, wall, { ...cut, roof: TILES }), S.prism(grow(q, 0.15), 0, 0.7, SAND), S.prism(grow(q, 0.2), h - 0.3, h, PALE);
    for (let k = 0; k < naves; k++) {
      F.box(w * k - 0.15, w * (k + 1) + 0.15, -D - 0.2, 0.05, h, h + rise, wall, { ...cut, shape: 1, rh: rise - 0.1, dir: F.along(), roof: TILES });
      hole(F, w * (k + 0.5), Math.min(1.7, w * 0.3), 0.2, 3.4, { dark: 0x4a3323 }), S.prism(F.quad(w * (k + 0.5) - 0.7, w * (k + 0.5) + 0.7, -0.1, 0.12), h - 1.9, h - 0.6, PALE, { pat: [ARCHES, 0.7, 1.3], lit: 0.3 });
    }
    F.box(W / 2 - 1.5, W / 2 + 1.5, -0.7, 0.05, h + rise - 0.6, h + rise + 1.7, PALE, { pat: [ARCADE, 1.5, 2], from: h + rise - 0.4, lit: 0 }), F.box(W / 2 - 1.7, W / 2 + 1.7, -0.8, 0.15, h + rise + 1.7, h + rise + 2.3, PALE, { shape: 1, rh: 0.5, dir: F.along() });
    for (const K of S.faces(q)) if (Math.abs(K.n[0] * F.n[0] + K.n[1] * F.n[1]) < 0.3) for (let k = 0; k < windows; k++) hole(K, (K.L * (k + 0.5)) / windows, 0.8, 2.2, 4.6, {});
  };
}
/** Saint Peter of the Dominicans, by the sea since the 13th century: a tall bare nave with pointed windows, a lower choir. */
function petros(S, own) {
  const c = mean(own[0].rings[0]), F = S.face([-156.7, -370.4], [-153.5, -356.6], c), W = F.L, D = 39, wall = 0xcdb78f, o = { ...cut, flood: 0.8 };
  F.box(0, W, -D, 0, 0, 13.4, wall, { ...o, shape: 1, rh: 3, dir: F.along(), roof: TILES }), F.box(-0.2, W + 0.2, -D, 0.2, 9.9, 10.3, PALE);
  F.box(2.2, W - 2.2, -D - 13, -D, 0, 10, wall, { ...o, shape: 1, rh: 2.4, dir: F.along(), roof: TILES }), F.box(-7, 0, -D - 9, -D * 0.72, 0, 6, wall, { ...o, shape: 3, rh: 1.6, dir: F.along(), roof: TILES });
  for (const [a, b] of [[F.at(0, 0), F.at(0, -D)], [F.at(W, 0), F.at(W, -D)]]) { const K = S.face(a, b, c); for (let k = 0; k < 6; k++) hole(K, (K.L * (k + 0.5)) / 6, 1.1, 4.2, 8.6, { dark: 0x2c2f30 }); for (let k = 0; k <= 6; k++) K.box(Math.max(0, (K.L * k) / 6 - 0.5), Math.min(K.L, (K.L * k) / 6 + 0.5), 0, 0.8, 0, 8.4, wall, { ...o, shape: 3, rh: 1, dir: across(K) }); }
  hole(F, W / 2, 2.4, 0.2, 5, { dark: 0x4a3323, frame: 0.6 }), S.prism(F.quad(W / 2 - 1.1, W / 2 + 1.1, -0.1, 0.12), 7.2, 9.4, PALE, { pat: [ARCHES, 0.55, 1.1], lit: 0.3 });
}

// ---------------------------------------------------------------- the gates
/** A gate in the Venetian walls: a front of dressed stone with half columns, a long dark vault behind it. a, b: along the wall. */
const gatehouse = (a, b, { small = 0, name = '' } = {}) => (S) => {
  const c = mean([a, b]), n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...n), thick = 4.6, h = 9.6;
  S.settle([a, b], 0.3);
  const quad = [[a, 1], [b, 1], [b, -1], [a, -1]].map(([p, s]) => [p[0] + (n[0] / l) * thick * s, p[1] + (n[1] / l) * thick * s]);
  S.prism(quad, 0, h, LIME, { ...cut, roof: 0x8f8a63 }), S.prism(grow(quad, 0.35), h - 1.8, h - 1.35, PALE, cut), S.prism(grow(quad, 0.12), h - 1.35, h, LIME, { ...cut, roof: 0x8f8a63 });
  for (const s of [1, -1]) {
    const F = S.face(...(s > 0 ? [quad[0], quad[1]] : [quad[2], quad[3]]), c), m = F.L / 2;
    F.box(m - 4, m + 4, 0, 0.45, 0, 7.4, PALE, { pat: [SLABS, 1.4, 0.62], flood: 0.9, lit: 0 }), hole(F, m, 3.6, 0, 5.1, { v: 0.45, frame: 0.6, col: 0xeadcbd });
    if (small && F.L > 14) for (const u of [m - 6.2, m + 6.2]) hole(F, u, 1.7, 0, 3.3, { frame: 0.4 });
    F.columns([m - 3.4, m + 3.4], 0.6, 0.36, 0, 6.3, 0xeadcbd), F.box(m - 4.2, m + 4.2, 0, 1.1, 6.3, 7, 0xeadcbd, { flood: 0.9 }), F.pediment(m - 4.2, m + 4.2, 0, 0.9, 7, 1.7, 0xeadcbd, PALE);
    if (name && s > 0) F.sign(name, m, 1.12, 6.65, 0.42, 0x5a4c36, { serif: 1 });
  }
  S.block(quad);
};
const strip = ([a, b], [c, d], t = 4.6) => { const l = Math.hypot(c - a, d - b), n = [(-(d - b) / l) * t, ((c - a) / l) * t]; return [[a + n[0], b + n[1]], [c + n[0], d + n[1]], [c - n[0], d - n[1]], [a - n[0], b - n[1]]]; };

// ---------------------------------------------------------------- museums, offices, the way out
/** The Archaeological Museum, by Patroklos Karantinos, 1937 to 1940: long plain blocks of two floors, rows of windows under flat slabs, light from above. */
function archaeological(S, own) {
  const ring = own[0].rings[0], wall = 0xe9dcc3, red = 0x9a4a35, h = 10.4;
  S.settle(ring, 0.6);
  S.prism(grow(ring, 0.1), 0, 1.2, 0x9d9284), S.prism(ring, 1.2, h, wall, { pat: [PUNCHED, 3.8, 4.6], from: 1.2, roof: FLAT, lit: 0.3, flood: 0.5 });
  S.prism(grow(ring, 0.12), 5.4, 6.1, 0xf7f1e3), S.prism(grow(ring, 0.75), h, h + 0.45, 0xf7f1e3, { roof: FLAT });
  for (const F of S.around(ring)) if (F.L > 11) F.fins(1.2, F.L - 1.2, Math.round(F.L / 3.8), 0.42, 0, 0.3, 1.2, h, red);
  // lanterns over the halls, and the entrance by the garden
  const M = S.face([355.4, -38.5], [348.8, 7.8], mean(ring));
  for (const u of range(6, M.L - 6, 5)) M.box(u - 2.6, u + 2.6, -26, -5, h + 0.4, h + 2.4, 0xdfe6e8, { pat: [LOUVRE, 2.4, 0.5], roof: 0xcfd8da, lit: 0.4 });
  M.box(M.L * 0.62, M.L * 0.92, 0, 4.6, 4.3, 4.9, 0xf7f1e3), M.columns(range(M.L * 0.64, M.L * 0.9, 5), 4, 0.3, 0, 4.3, red), M.box(M.L * 0.66, M.L * 0.88, -0.2, 0.2, 0.2, 4.2, 0x2a3236, { pat: [GLASS, 2, 4], lit: 0.9 });
  M.sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ ΗΡΑΚΛΕΙΟΥ', M.L * 0.77, 4.62, 4.6, 0.42, 0x3a2f28);
}
/** The Natural History Museum in the old power station on the sea front. */
function nature(S, own) {
  const ring = own[0].rings[0], h = 13.6, F = S.face([-563.6, -314.1], [-561.5, -301.7], mean(ring));
  S.prism(ring, 0, h, 0xd8cbb0, { pat: [PUNCHED, 4.6, 6.6], from: 0.6, roof: FLAT, lit: 0.6, flood: 0.5 }), S.prism(grow(ring, 0.3), h - 0.5, h + 0.5, 0xece4d2, { roof: FLAT });
  for (const K of S.around(ring)) if (K.L > 12) K.fins(0.6, K.L - 0.6, Math.round(K.L / 4.6), 0.7, 0, 0.45, 0, h, 0xe5dac2);
  const N = S.face([-619, -317.4], [-582, -323.6], mean(ring)), T = S.face([-572.5, -304.1], [-622.4, -295.8], mean(ring));
  for (const K of [N, T]) K.box(2, K.L - 2, -0.2, 0.5, 1, h - 2.4, 0x2d3c45, { pat: [GLASS, 2.3, 2.6], lit: 0.7 }), K.fins(2, K.L - 2, 8, 0.5, 0, 0.8, 0, h - 1.4, 0xece4d2);
  T.sign('ΜΟΥΣΕΙΟ ΦΥΣΙΚΗΣ ΙΣΤΟΡΙΑΣ ΚΡΗΤΗΣ', T.L / 2, 0.85, h - 1.2, 0.8, 0x2f5a3c, { glow: 0.6 });
}
/** Offices and houses of the years after 1898, when the island was free and the merchants built. */
const house = (o) => (S, own) => { const ring = own[0].rings[0]; S.settle(ring, 0.6), palace(S, ring, { bay: 3.2, base: 0.7, cornice: 0.8, ...o }); };
/** The barracks that the Ottomans built on the ruins of Saint Francis: long, of two floors, under tiles. The law courts, and the Region of Crete beside them. */
function barracks(name) {
  return (S, own) => {
    const ring = own[0].rings[0], h = 10.4, wall = 0xe6cd98, trim = 0xf4ead0, all = S.around(ring);
    S.settle(ring, 0.6);
    S.prism(grow(ring, 0.15), 0, 1.1, SAND), S.prism(ring, 1.1, h, wall, { pat: [NEO, 3.4, 4.6], from: 1.1, flood: 0.5 });
    S.prism(grow(ring, 0.18), 5.5, 5.9, trim), S.prism(grow(ring, 0.5), h - 0.4, h + 0.1, trim), S.prism(grow(ring, 0.6), h + 0.1, h + 2.9, 0x5d4a3c, { shape: 2, rh: 2.7, roof: TILES });
    for (const F of all) if (F.L > 5) for (const u of [0.45, F.L - 0.45]) F.box(u - 0.5, u + 0.5, -0.3, 0.18, 1.1, h - 0.4, trim);
    const F = all.filter((K) => K.n[1] < 0).reduce((a, K) => (K.L > a.L ? K : a)); // the side of the street
    doorway(F, F.L / 2, { trim, h: 6 }), F.sign(name, F.L / 2, 0.2, 7.4, 0.6, 0x4a3c2a, { serif: 1 });
  };
}
/** The airport, first building most visitors see. */
function terminal(S, own) {
  const ring = own[0].rings[0], h = 11;
  S.settle(ring, 0.6);
  S.prism(ring, 0, h, 0x33434d, { pat: [GLASS, 3.2, 3.6], from: 0.3, roof: 0xc9c6bd, lit: 0.85, flood: 0.5 }), S.prism(grow(ring, 0.7), h - 1.6, h + 0.5, 0xf4f2ec, { roof: 0xc9c6bd }), S.prism(grow(ring, 0.5), 3.9, 4.8, 0xf4f2ec);
  for (const F of S.around(ring)) if (F.L > 9) F.fins(0.4, F.L - 0.4, Math.round(F.L / 6.4), 0.7, 0, 0.35, 0, h - 1.6, 0xe9e5da);
  // the side of the road looks south
  const F = S.around(ring).filter((K) => K.n[1] > 0.7).reduce((a, K) => (K.L > a.L ? K : a)), L = F.L;
  F.box(0, L, 0, 7.5, 4.6, 5.3, 0xf4f2ec), F.columns(range(3, L - 3, Math.round(L / 12)), 6.6, 0.32, 0, 4.6, 0xd9d6cc);
  F.sign('ΚΡΑΤΙΚΟΣ ΑΕΡΟΛΙΜΕΝΑΣ ΗΡΑΚΛΕΙΟΥ «Ν. ΚΑΖΑΝΤΖΑΚΗΣ»', L / 2, 7.55, 6.1, 1.3, 0x1f4d8c, { glow: 1 }), F.sign('HERAKLION AIRPORT', L / 2, 0.75, h - 0.5, 1.2, 0x1f4d8c, { glow: 1 });
}
/** The Pancretan Stadium, built for the football of the Olympics of 2004: one bowl of seats, a white roof over the west side, four masts of light. */
function pancretan(S, own) {
  const ring = own[0].rings[0], c = mean(ring), steps = 9, o = { flood: 0.5, lit: 0.1 };
  for (let k = 0; k < steps; k++) S.prism(grow(ring, -k * 3), 0, 15.5 - k * 1.65, k ? (k % 3 ? 0x3f6fae : 0xdedad0) : 0xd9d4c8, { ...o, pat: k ? undefined : [ARCADE, 5.2, 5], from: 0.2, roof: k % 3 ? 0x4a7ab8 : 0xdedad0, holes: [grow(ring, -(k + 1) * 3 - (k === steps - 1 ? 0.5 : 0))] });
  const inner = grow(ring, -steps * 3 - 0.5);
  S.settle([...inner, c], 1); // the field is level with the highest ground
  S.prism(inner, 0, 0.35, 0xa5533d, { roof: 0xa5533d });
  const F = S.face([-2451, 200], [-2463, 306], [-2300, 250]);
  F.box(0, F.L, -29, 29, 0.35, 0.45, 0x3f7a3a, { roof: 0x3f7a3a }), F.box(1, F.L - 1, -28, 28, 0.44, 0.47, 0x47883f, { roof: 0x47883f });
  for (const [x, z] of [[-2400, 140], [-2380, 350], [-2540, 170], [-2510, 372]]) S.prism(circle(x, z, 0.55, 8), 0, 42, 0xcfd2d2), S.prism(rect([[x - 4, z - 0.6], [x + 4, z - 0.6], [x + 4, z + 0.6], [x - 4, z + 0.6]]), 39, 44, 0xe9ecec, { pat: [GLASS, 1, 1], lit: 1 });
}

// ---------------------------------------------------------------- Knossos
/** What Evans put up again in concrete between 1905 and 1930: columns that grow thicker upwards, red under black, on walls of pale gypsum. */
function knossos(S) {
  const RED = 0x9d3326, BLACK = 0x201e1d, GYPSUM = 0xd8cbb2, OCHRE = 0xc99a52, TIMBER = 0xa65a33, SLAB = 0xcfc6b4, rough = { pat: [ROUGH, 0.9, 0.42], flood: 0.5, lit: 0 };
  const column = (x, z, y, h, col = RED) => {
    const cap = col === RED ? BLACK : RED;
    S.prism(circle(x, z, 0.42, 12), y, y + 0.14, SLAB);
    for (const [k, r] of [[0, 0.25], [1, 0.28], [2, 0.31], [3, 0.34]]) S.prism(circle(x, z, r, 14), y + 0.14 + ((h - 0.75) * k) / 4, y + 0.14 + ((h - 0.75) * (k + 1)) / 4, col, { flood: 0.6 });
    S.prism(circle(x, z, 0.42, 14), y + h - 0.61, y + h - 0.5, cap), S.prism(circle(x, z, 0.54, 14), y + h - 0.5, y + h - 0.2, cap), S.prism([[x - 0.52, z - 0.52], [x + 0.52, z - 0.52], [x + 0.52, z + 0.52], [x - 0.52, z + 0.52]], y + h - 0.2, y + h, cap);
  };
  const row = (F, us, v, y, h, col) => us.forEach((u) => column(...F.at(u, v), y, h, col));
  /** Ends of beams, round and painted, under a slab. */
  const eaves = (F, u0, u1, v, y) => { F.box(u0 - 0.4, u1 + 0.4, v - 0.9, v + 0.45, y, y + 0.22, SLAB), F.box(u0, u1, v - 0.8, v + 0.15, y + 0.22, y + 0.75, OCHRE), F.fins(u0 + 0.3, u1 - 0.3, Math.round((u1 - u0) / 0.75), 0.42, v + 0.1, v + 0.24, y + 0.28, y + 0.7, RED), F.box(u0 - 0.5, u1 + 0.5, v - 0.9, v + 0.55, y + 0.75, y + 1.1, SLAB); };
  const ground = (...p) => S.settle(p, 0.5);

  // the bastion over the north entrance: a wall of great blocks, three columns, the charging bull on the wall behind them
  {
    const F = S.face([2695.9, 4527.1], [2693.1, 4540.5], [2688, 4533]), L = F.L;
    ground(F.at(0, 2), F.at(L, 2));
    F.box(0, L, -5, 0, 0, 3, GYPSUM, { ...rough, pat: [SLABS, 1.5, 0.75] }), F.box(-0.2, L + 0.2, -5.2, 0.2, 3, 3.25, SLAB);
    F.box(0.4, L - 0.4, -4, -3.6, 3.25, 7, TIMBER), F.box(1, L - 1, -3.6, -3.52, 3.7, 6.6, 0x5b86a6, { flood: 0.8 });
    // the bull: body, hump, neck, head, horns, legs, all in red clay
    for (const [a, b, c, d] of [[3, 8.4, 4.7, 5.9], [7.4, 9.6, 5, 6.2], [9.2, 10.7, 4.8, 5.6], [10, 10.3, 5.6, 6.3], [9.4, 9.6, 5.9, 6.5], [3.2, 3.7, 3.8, 4.8], [4.4, 4.8, 3.8, 4.8], [7.6, 8, 3.8, 4.8], [8.8, 9.2, 3.9, 5], [2.3, 3.1, 5.5, 5.7]]) F.box(a, b, -3.6, -3.4, c, d, c > 5.5 && b - a < 0.4 ? 0xe9dfc8 : 0xa4442c, { flood: 0.9 });
    row(F, range(1, L - 1, 4), -0.7, 3.25, 3.2), eaves(F, 0, L, -0.35, 6.45), F.box(-0.4, L + 0.4, -5, 0, 7.55, 7.8, SLAB);
    for (const u of [0.2, L - 0.2]) F.box(u - 0.25, u + 0.25, -4, -1.2, 3.25, 6.5, TIMBER);
    const E = S.face([2702, 4528], [2699, 4542], [2706, 4536]); // the other side of the ramp
    E.box(0, E.L, -3, 0, 0, 2, GYPSUM, { ...rough, pat: [SLABS, 1.5, 0.75] });
  }
  // the west wing over the throne room: a hall below, a loggia above, looking on the central court
  {
    const F = S.face([2715.5, 4547.9], [2713.9, 4556.6], [2706, 4551]), L = F.L, q = [[2715.5, 4547.9], [2713.9, 4556.6], [2700.6, 4554.3], [2702.1, 4545.6]];
    ground(F.at(0, 1), F.at(L, 1));
    F.box(0, L, -13.4, -3, 0, 4, GYPSUM, rough), F.box(0, L, -13.4, 0, 3.6, 4, SLAB), F.box(0.3, L - 0.3, -3.1, -2.9, 0.2, 3.4, BLACK, { lit: 0 });
    for (const u of [0.35, L * 0.36, L * 0.64, L - 0.35]) F.box(u - 0.35, u + 0.35, -0.7, 0, 0, 3.6, TIMBER);
    F.box(0, L, -13.4, -5, 4, 7.6, 0xdcc9a0), row(F, [1.2, L / 2, L - 1.2], -0.8, 4, 3), eaves(F, 0, L, -0.4, 7), F.box(-0.4, L + 0.4, -13.6, 0, 8.1, 8.4, SLAB);
    S.block(q);
    // the broad stairs to the upper floor beside it
    const T = S.face([2712.9, 4562.7], [2711.3, 4573], [2705, 4567]);
    for (let k = 0; k < 9; k++) T.box(0, 6.2, -1 - k * 0.8, -0.2 - k * 0.8, 0, 0.25 + k * 0.3, SLAB);
    T.box(-0.6, 0, -9, 0, 0, 2.8, GYPSUM, rough), T.box(6.2, 6.8, -9, 0, 0, 2.8, GYPSUM, rough), row(T, [3.1], -7.6, 2.6, 3);
  }
  // the royal rooms on the east slope, down the grand staircase
  {
    const F = S.face([2772.3, 4595], [2773.1, 4585.9], [2768, 4590]), L = F.L;
    ground([2763, 4590], [2772, 4590]);
    F.box(0, L, -10, -3.4, 0, 3.6, GYPSUM, rough), row(F, range(0.8, L - 0.8, 4), -0.6, 0, 3), F.box(-0.3, L + 0.3, -10, 0, 3, 3.6, SLAB), F.box(0.4, L - 0.4, -3.5, -3.3, 0.2, 2.8, 0x2b2522, { lit: 0 });
    S.block(F.quad(0, L, -10, 0));
    const Q = S.face([2738, 4585.5], [2752.7, 4587.2], [2746, 4580]);
    ground([2739, 4574], [2752, 4586]);
    Q.box(0, Q.L, -11, 0, 0, 1.4, GYPSUM, rough), Q.box(0, 0.6, -11, 0, 1.4, 5, GYPSUM, rough), row(Q, range(1.6, Q.L - 1, 5), -0.8, 1.4, 2.8, BLACK), eaves(Q, 0.6, Q.L, -0.45, 4.2), Q.box(0, Q.L, -11, -0.4, 5.1, 5.4, SLAB), Q.box(1, Q.L, -11, -10.6, 1.4, 5.1, 0xdcc9a0);
    S.block(Q.quad(0, Q.L, -11, 0));
  }
  // the south propylaeum with its painted procession, and the upper hall of the west wing
  {
    const F = S.face([2689.2, 4598], [2686.9, 4608.7], [2684, 4603]), L = F.L;
    ground([2684, 4607], [2690, 4600]);
    F.box(0, L, -6, -5.4, 0, 5, 0xdcc9a0), F.box(1, L - 1, -5.4, -5.34, 1, 4.2, 0x6f98ad, { flood: 0.8 });
    for (let k = 0; k < 6; k++) { const u = 1.9 + k * 1.4; F.box(u - 0.2, u + 0.2, -5.34, -5.28, 1.3, 2.4, k % 2 ? 0xd9b24a : 0xe6dcc6), F.box(u - 0.17, u + 0.17, -5.34, -5.27, 2.4, 3.6, 0xa4553a); }
    row(F, [1.5, L - 1.5], -1.2, 0, 4.4, 0xe2d8c4), F.box(-0.3, L + 0.3, -6, 0, 4.4, 5, SLAB);
    const N = S.face([2664.5, 4608.8], [2670.6, 4581.5], [2660, 4594]);
    ground([2667, 4595]);
    N.box(0, N.L, -5, 0, 0, 2.2, GYPSUM, rough), row(N, range(4, N.L - 4, 4), -2.5, 2.2, 0.9, 0xe2d8c4);
  }
  // the horns of consecration, taller than a man
  ground([2697, 4607]);
  { const F = S.face([2695.4, 4606.6], [2698.8, 4607.4], [2697, 4600]); F.box(0, F.L, -0.5, 0.1, 0, 0.7, 0xe4d9c0); for (const [a, b] of [[0, 0.35], [F.L, F.L - 0.35]]) for (let k = 0; k < 4; k++) { const u = a + (b - a) * (k / 3) * -0.5, w = 0.75 - k * 0.16, s = a ? -1 : 1; F.box(Math.min(u, u + s * w), Math.max(u, u + s * w), -0.45, 0.05, 0.7 + k * 0.5, 1.2 + k * 0.5, 0xe4d9c0); } }
  // the west magazines, eighteen long store rooms, their walls knee-high; other foundations round the court
  {
    const F = S.face([2689.8, 4544.1], [2683.4, 4584], [2700, 4564]), n = 15;
    for (let k = 0; k <= n; k++) { const u = (F.L * k) / n; ground(F.at(u, 8)); F.box(u - 0.4, u + 0.4, 1, 15.6, 0, 0.9 + 0.5 * G.rnd(k, 3), GYPSUM, rough); }
    for (let k = 0; k < 4; k++) { const u = (F.L * (k + 0.5)) / 4; ground(F.at(u, 0)), F.box(u - F.L / 8 + 0.8, u + F.L / 8, -0.4, 0.4, 0, 1.1, GYPSUM, rough); }
    for (const [x, z, w, d] of [[2724, 4536, 12, 0.8], [2742, 4552, 0.8, 9], [2748, 4556, 9, 0.8], [2752, 4562, 0.8, 8], [2760, 4566, 10, 0.8], [2706, 4600, 11, 0.8], [2718, 4604, 0.8, 9], [2728, 4606, 12, 0.8], [2738, 4600, 0.8, 8], [2676, 4536, 14, 0.8], [2712, 4530, 0.8, 9], [2718, 4524, 11, 0.8], [2758, 4606, 9, 0.8], [2764, 4574, 0.8, 7], [2668, 4532, 7, 0.8]]) {
      ground([x, z]), S.prism([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], 0, 0.9 + 0.7 * G.rnd(x, z), GYPSUM, rough);
    }
  }
  // the south house, and the stepped theatre by the royal road
  {
    const q = [[2660.6, 4636], [2664, 4626.4], [2672.7, 4628.1], [2669, 4637.6]];
    ground(...q), S.prism(q, 0, 3.2, 0xdcc9a0, { ...rough, roof: SLAB }), S.prism(q.map(([x, z], i) => (i < 2 ? [x + 3, z + 1] : [x, z])), 3.2, 5.8, 0xdcc9a0, { ...rough, roof: SLAB }), column(2662.6, 4634, 3.2, 2.4), column(2664, 4629.6, 3.2, 2.4), S.block(q);
    const F = S.face([2684, 4500.4], [2692.4, 4501.6], [2688, 4510]), E = S.face([2693, 4499], [2694, 4489], [2700, 4494]);
    ground([2686, 4498]);
    for (let k = 0; k < 6; k++) F.box(-8, F.L, -0.6 - k * 0.55, -k * 0.55, 0, 0.2 + k * 0.17, SLAB), E.box(0, E.L, -0.6 - k * 0.55, -k * 0.55, 0, 0.2 + k * 0.17, SLAB);
  }
}

/** Name, footprints it replaces, recipe, and its outline if the map has it but not as a building. */
export const CANDIA = [
  ['Κούλες', ['r5251039'], koules],
  ['Ενετικά Νεώρια', ['w541862122'], vaults(4, { deep: 21, a: [161.4, -352], b: [199, -345.6] })],
  ['Ενετικά Νεώρια της ανατολής', ['w305679023'], vaults(7, { deep: 8.6, h: 8.6, ruin: 2, a: [324.5, -363.3], b: [366.7, -321.6] })],
  ['Λότζια', ['w305679006'], loggia],
  ['Βασιλική Αγίου Μάρκου', ['w228646533'], marco],
  ['Άγιος Τίτος', ['w91031227'], titos],
  ['Άγιος Μηνάς', ['w175344883'], minas],
  ['Μικρός Άγιος Μηνάς', ['w61430370'], chapel([-0.95, 0.3], { naves: 2, h: 5, wall: 0xe8dcc0 })],
  ['Αγία Αικατερίνη των Σιναϊτών', ['w61430581'], chapel([-1, 0], { naves: 1, h: 7.6, rise: 3 })],
  ['Άγιος Πέτρος των Δομινικανών', ['w237193173'], petros],
  ['Άγιος Ματθαίος', ['w584130404'], chapel([-1, 0.2], { naves: 2, h: 5.4 })],
  ['Χανιώπορτα', [], gatehouse([-774.5, 232.5], [-762, 226.7], { name: 'PANTOCRATOR' }), strip([-774.5, 232.5], [-762, 226.7])],
  ['Καινούρια Πόρτα', [], gatehouse([136.5, 565.6], [154.5, 554.1], { small: 1 }), strip([136.5, 565.6], [154.5, 554.1])],
  ['Αρχαιολογικό Μουσείο', ['w303737272'], archaeological],
  ['Μουσείο Φυσικής Ιστορίας', ['w211917529'], nature],
  ['Ιστορικό Μουσείο', ['w350392018'], house({ h: 10.6, floors: 2, wall: 0xe9c98a, balconies: [1] })],
  ['Δικαστήρια', ['w270684415'], barracks('ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ')],
  ['Περιφέρεια Κρήτης', ['w228646526'], barracks('ΠΕΡΙΦΕΡΕΙΑ ΚΡΗΤΗΣ')],
  ['Μέγαρο Λιοπυράκη', ['w625976556'], house({ h: 13.2, floors: 3, wall: 0xf1e0bd, attic: 3, ground: 1, balconies: [1, 2] })],
  ['Μέγαρο Ντορέ', ['w623090561'], house({ h: 16.4, floors: 4, wall: 0xe8d8bb, attic: 3, ground: 1, balconies: [1, 2, 3], shade: 0x2f4a3a })],
  ['Αεροδρόμιο', ['w6121472'], terminal],
  ['Παγκρήτιο Στάδιο', ['r1626819'], pancretan],
  ['Κνωσός', ['w1214873666', 'w1214873667', 'w1227305057', 'w1216014727'], knossos],
];
