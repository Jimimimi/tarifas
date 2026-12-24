// The buildings one knows Patras by, from the Apollon to the bridge at Rio. Same table and same words as in famous.mjs, which adds these for that city.
import { archway, balcony, crown, flag, gable, hoods, pane } from './centre.mjs';
import { ARCADE, ARCHED, ARCHES, GLASS, LOUVRE, MARBLE, NEO, PUNCHED, ROUGH, SLABS, TILES, WHITE, circle, grow, palace, range, rect } from './site.mjs';

const RUBBLE = 0xb9a88c, LEAD = 0x8f9b9f, GOLD = 0xc9a640, ROOF = 0xb4aca0, CREAM = 0xf0dcae, PALE = 0xe9e6df;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const cross = (S, x, z, y, h) => {
  S.prism(circle(x, z, 0.07 * h, 6), y - 0.3, y + h, GOLD, { flood: 1 });
  S.prism([[x - 0.25 * h, z - 0.25 * h], [x + 0.25 * h, z + 0.25 * h], [x + 0.28 * h, z + 0.2 * h], [x - 0.2 * h, z - 0.28 * h]], y + h * 0.6, y + h * 0.72, GOLD, { flood: 1 });
};
/** A drum with windows and the dome on it. rise: how high the dome is over the drum. */
function dome(S, x, z, r, y0, y1, rise, { wall, trim = WHITE, col = LEAD, bay = 1.9, top = 1.6 } = {}) {
  S.prism(circle(x, z, r, 28), y0, y1, wall, { pat: [ARCHED, bay, Math.max(1.5, (y1 - y0) * 0.75)], from: y0 + (y1 - y0) * 0.12, flood: 0.75, lit: 0.4 });
  S.prism(circle(x, z, r + 0.35, 28), y1 - 0.35, y1 + 0.15, trim, { flood: 0.8 });
  S.prism(circle(x, z, r + 0.1, 28), y1 + 0.15, y1 + 0.15 + rise, col, { shape: 5, rh: rise - 0.05, roof: col, flood: 0.75 });
  cross(S, x, z, y1 + rise, top);
}

// ---------------------------------------------------------------- Georgiou Square
/** The Apollon, by Ernst Ziller, 1872: arches to walk under, a row of tall arched windows above them, and hardly a wall between. */
function apollon(S, own) {
  const ring = own[0].rings[0], c = mean(ring), F = S.face([17.2, -44.4], [31, -30.6], c), W = F.L, wall = 0xeccf95, trim = 0xfaf4e6, A = 5.6, H = 12.6, n = 5, side = 2, w = (W - 2 * side) / n;
  S.settle([F.at(1, 1), F.at(W / 2, 1), F.at(W - 1, 1)], 0.6);
  S.flood = 0.75;
  // the house, set back behind the arcade
  S.prism(ring, A, H, wall, { pat: [NEO, 3.3, H - A], from: A, roof: ROOF }), S.prism(grow(ring, 0.12), A - 0.25, A + 0.2, trim);
  const deep = 3.4, back = S.around(ring).filter((E) => E.n[0] * F.n[0] + E.n[1] * F.n[1] < 0.8);
  for (const E of back) E.box(0, E.L, -3, 0, 0, A, wall, { pat: [NEO, 3.6, A], from: 0.2, lit: 0.3 });
  F.box(0, W, -9, -deep, 0, A, wall, { pat: [ARCADE, w, A - 0.4], from: 0, lit: 0.9 }), F.box(0, W, -deep, 0, A - 0.35, A, trim, { flood: 1 });
  // the arcade: square pillars with a half column each
  const mid = (k) => side + w * (k + 0.5);
  for (const [a, b] of [[0, side + 0.5], [W - side - 0.5, W], ...range(1, n - 1, n - 1).map((k) => [side + w * k - 0.5, side + w * k + 0.5])]) {
    F.box(a, b, -0.9, 0, 0, A - 0.3, wall, { pat: [SLABS, 1.4, 0.5], flood: 0.8 }), F.box(a - 0.06, b + 0.06, -0.95, 0.08, 3.35, 3.55, trim), F.box(a - 0.06, b + 0.06, -0.95, 0.08, 0, 0.45, 0xcfc6b2);
  }
  for (let k = 0; k < n; k++) archway(F, mid(k), w / 2 - 0.5, -0.8, 0, 3.55, A - 0.1, wall, { n: 10, ring: 0.26, trim, o: { flood: 0.85 } });
  F.box(-0.1, W + 0.1, -0.5, 0.35, A - 0.15, A + 0.3, trim);
  // the floor of the foyer: arched windows between pilasters, one balcony along all of them
  F.box(0, W, -0.3, 0.06, A, H, wall, { flood: 0.85 });
  for (let k = 0; k < n; k++) {
    const u = mid(k);
    F.box(u - 1.12, u + 1.12, 0.05, 0.2, A + 0.3, A + 5.1, trim), pane(F, u, 1.76, A + 0.45, A + 4.8, ARCHED, trim, { v: 0.23, lit: 1, flood: 0.9 }), F.box(u - 1.25, u + 1.25, 0.05, 0.42, A + 5.1, A + 5.35, trim);
  }
  for (const u of [0.45, side - 0.35, ...range(1, n - 1, n - 1).map((k) => side + w * k), W - side + 0.35, W - 0.45]) F.box(u - 0.3, u + 0.3, 0, 0.3, A + 0.3, H - 1, trim), F.box(u - 0.4, u + 0.4, 0, 0.38, H - 1.45, H - 1, trim);
  balcony(F, side + 0.2, W - side - 0.2, A + 0.25, { out: 1.05, stone: true, col: trim });
  crown(S, ring, H, { col: trim, out: 0.7, post: w });
  // the low gable over the three bays in the middle
  F.box(side + w, W - side - w, -0.6, 0.45, H, H + 1.3, trim, { flood: 0.9 }), F.pediment(side + w - 0.3, W - side - w + 0.3, -0.7, 0.55, H + 1.3, 1.9, trim, wall);
  S.prism(grow(rect(ring), -2.4), H + 0.2, H + 4.2, 0x6d4a3a, { shape: 2, rh: 3.6, roof: TILES, flood: 0.2 });
  F.sign('ΔΗΜΟΤΙΚΟΝ ΘΕΑΤΡΟΝ', W / 2, 0.45, H + 0.62, 0.62, 0x6a5630, { glow: 0.8, serif: 1 });
}

/** The houses of the currant merchants: an arcade over the pavement, tall windows with small gables, iron balconies. */
const arcaded = ({ wall, trim = 0xf8f2e4, floors = 2, A = 5.2, H = 4.5, tiles = true }) => (S, own) => {
  const ring = own[0].rings[0], top = A + (floors - 1) * H + 0.8, sides = S.around(ring), fronts = sides.filter((F) => F.L > 7.5);
  S.settle(sides.map((F) => F.at(F.L / 2, 1)), 0.5);
  S.flood = 0.5;
  S.prism(ring, A, top, wall, { pat: [NEO, 3.2, H], from: A, roof: ROOF, lit: 0.5 }), S.prism(grow(ring, -2.9), 0, A, 0x4a4038, { pat: [GLASS, 2.6, 4], from: 0.2, lit: 0.95 });
  for (const F of sides) if (!fronts.includes(F)) F.box(0, F.L, -3, 0, 0, A, wall, { pat: [PUNCHED, 3.2, A - 0.6], from: 0.2 });
  for (const F of fronts) {
    const n = Math.max(2, Math.round(F.L / 3.7)), w = F.L / n, r = w / 2 - 0.42;
    F.box(0, F.L, -3, 0, A - 0.35, A, trim, { flood: 0.8 }), F.box(-0.05, F.L + 0.05, -0.4, 0.22, A - 0.12, A + 0.2, trim);
    for (let k = 0; k <= n; k++) { const a = Math.max(0, w * k - 0.42), b = Math.min(F.L, w * k + 0.42); F.box(a, b, -0.8, 0, 0, A - 0.2, wall, { pat: [SLABS, 1.2, 0.5] }), F.box(a - 0.05, b + 0.05, -0.85, 0.08, 3.1, 3.3, trim); }
    for (let k = 0; k < n; k++) archway(F, w * (k + 0.5), r, -0.7, 0, 3.3, A - 0.1, wall, { n: 8, ring: 0.22, trim });
    for (let f = 0; f < floors - 1; f++) {
      hoods(F, 3.2, A + f * H, H, { col: trim, peak: f === 0 });
      const m = Math.max(1, Math.round(F.L / 3.2)), q = F.L / m;
      for (let k = 0; k < m; k++) if (m < 4 || k % 2 === (m % 2 ? 0 : 1)) balcony(F, q * (k + 0.14), q * (k + 0.86), A + f * H + 0.12, { out: 0.85, col: MARBLE });
    }
    for (const u of [0.35, F.L - 0.35]) F.box(u - 0.35, u + 0.35, -0.2, 0.14, A + 0.2, top - 0.4, trim);
  }
  crown(S, ring, top, { col: trim, out: 0.6, rail: tiles ? null : 'balusters' });
  if (tiles) S.prism(grow(ring, 0.45), top, top + 0.25, trim), S.prism(grow(rect(ring), -0.3), top + 0.1, top + 2.7, 0x6d4a3a, { shape: 2, rh: 2.5, roof: TILES });
};
/** Their grander neighbours without one. */
const mansion = (wall, h = 11.4, more = {}) => (S, own) => (S.settle(own[0].rings[0], 0.6), palace(S, own[0].rings[0], { h, floors: h > 12.5 ? 3 : 2, wall, trim: 0xf8f2e4, bay: 3.4, cornice: 0.8, balconies: [1], ...more }));

// ---------------------------------------------------------------- churches
/** Saint Andrew, finished in 1974 after sixty-six years: 60 m by 52, a dome of 46 m under a golden cross of five, and twelve small domes for the apostles round it. */
function andrew(S, own) {
  const ring = own[0].rings[0], C = [-631.6, 426.6], q = Math.SQRT1_2, at = (u, v) => [C[0] + (u + v) * q, C[1] + (v - u) * q]; // u: to the north-east, v: towards the altar in the south-east
  const quad = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], wall = 0xeee2c8, trim = 0xfaf5e8, band = 0xd9a878, D = 0x93a4a8, o = { flood: 0.85, lit: 0.35 };
  S.flood = 0.8;
  S.prism(grow(ring, 0.5), 0, 1.6, 0xcfc7b6);
  S.prism(ring, 1.6, 13.4, wall, { pat: [ARCHED, 3.4, 9], from: 2.4, roof: D, ...o });
  for (const y of [5.2, 9.4]) S.prism(grow(ring, 0.1), y, y + 0.4, band);
  S.prism(grow(ring, 0.5), 13, 13.7, trim, { roof: D });
  // the arms of the cross, each ending in a great round gable
  const F = S.face(at(-9, -26), at(9, -26), C), along = F.along();
  for (const [a, dir] of [[quad(-8.6, 8.6, -26, 16), along], [quad(-24.6, 24.6, -9.6, 7.6), (along + 90) % 360]]) S.prism(a, 13.4, 28, wall, { pat: [ARCHED, 3.1, 7], from: 14.6, shape: 4, rh: 7.4, dir, roof: D, ...o }), S.prism(grow(a, 0.35), 20.2, 20.8, trim);
  for (const [a, b] of [[at(-8.6, -26), at(8.6, -26)], [at(24.6, -9.6), at(24.6, 7.6)], [at(-24.6, -9.6), at(-24.6, 7.6)]]) {
    const E = S.face(a, b, C), m = E.L / 2;
    pane(E, m, 7.4, 14.6, 25.4, ARCHED, trim, { v: 0.12, lit: 0.8 }), pane(E, m - 5.7, 2.6, 14.6, 20, ARCHED, trim, { v: 0.12, lit: 0.6 }), pane(E, m + 5.7, 2.6, 14.6, 20, ARCHED, trim, { v: 0.12, lit: 0.6 });
  }
  // the porch: three arches between two bell towers
  const E = S.face(at(-13, -27.6), at(13, -27.6), C);
  E.box(4.6, 21.4, -3, 1.6, 0, 12, wall, { roof: D, ...o }), E.box(4.2, 21.8, -3, 2, 12, 12.8, trim);
  for (const k of [-1, 0, 1]) pane(E, 13 + k * 5.3, k ? 3.6 : 4.6, 1.4, k ? 8 : 9.6, ARCADE, trim, { v: 1.66, lit: 0.9 });
  E.steps(3, 23, 1.6, 7, 0xe2dccd, 0.2, 0.5);
  for (const u of [-13.6, 13.6]) {
    const t = quad(u - 3.3, u + 3.3, -26.4, -19.8), [x, z] = at(u, -23.1);
    S.prism(t, 0, 27, wall, { pat: [ARCHED, 3.2, 6.4], from: 7.4, ...o });
    for (const y of [13.6, 20.2, 26.8]) S.prism(grow(t, 0.4), y, y + 0.6, trim);
    dome(S, x, z, 2.7, 27.4, 32.4, 3, { wall, trim, col: D, bay: 1.7, top: 2.2 });
  }
  // the great dome, and small ones: at its four corners, over the corners of the church and by the altar
  const [cx, cz] = at(0, -1);
  S.prism(quad(-10.6, 10.6, -11.6, 9.6), 22, 28.6, wall, { roof: D, ...o }), S.prism(quad(-11, 11, -12, 10), 28.2, 28.9, trim, { roof: D });
  S.prism(circle(cx, cz, 10, 40), 28.6, 36.4, wall, { pat: [ARCHED, 2.6, 6.2], from: 29.6, flood: 0.95, lit: 0.8 }), S.prism(circle(cx, cz, 10.6, 40), 35.8, 36.7, trim);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832, P = (r) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r], K = S.face([P(10)[0] - Math.sin(a) * 0.3, P(10)[1] + Math.cos(a) * 0.3], [P(10)[0] + Math.sin(a) * 0.3, P(10)[1] - Math.cos(a) * 0.3], [cx, cz]); K.box(0, K.L, -0.2, 0.35, 28.9, 35.9, trim); }
  S.prism(circle(cx, cz, 10.3, 40), 36.6, 46, D, { shape: 5, rh: 9.3, roof: D, flood: 0.9 }), S.prism(circle(cx, cz, 1.1, 12), 45.4, 46.6, trim), cross(S, cx, cz, 46.4, 5);
  for (const [u, v, r, y, h] of [[-13.4, -14.2, 2.6, 13.6, 20.4], [13.4, -14.2, 2.6, 13.6, 20.4], [-13.4, 12, 2.6, 13.6, 20.4], [13.4, 12, 2.6, 13.6, 20.4], [-20.6, -1, 2.1, 27, 30.4], [20.6, -1, 2.1, 27, 30.4], [0, -21.4, 2.1, 27, 30.4], [0, 14, 2.3, 24, 29.6]]) dome(S, ...at(u, v), r, y, h, r * 1.05, { wall, trim, col: D, bay: 1.5, top: 1.8 });
  const [ax, az] = at(0, 20.6);
  S.prism(circle(ax, az, 9.4, 28), 13.4, 18, wall, { pat: [ARCHED, 2.6, 4], from: 13.8, ...o }), S.prism(circle(ax, az, 9.7, 28), 18, 23.6, D, { shape: 5, rh: 5.4, roof: D });
}
/** The old church beside it, by Lysandros Kaftanzoglou, 1843: a plain long house with a gable, by the spring where the saint is said to have died. */
function oldAndrew(S) {
  const q = [[-702.4, 412.1], [-687.1, 399.8], [-663.7, 429.2], [-679.5, 441.2]], F = S.face(q[0], q[1], mean(q)), D = S.face(q[1], q[2], mean(q)).L, wall = 0xefdcb2, W = F.L;
  S.prism(q, 0, 10.4, wall, { pat: [ARCHED, 4, 7.4], from: 1.6, flood: 0.6, lit: 0.3 }), S.prism(grow(q, 0.15), 0, 1.2, 0xc9bfab), S.prism(grow(q, 0.5), 9.9, 10.5, WHITE);
  F.pediment(-0.5, W + 0.5, -D - 0.5, 0.7, 10.5, 3.8, WHITE, wall), S.prism(grow(q, 0.45), 10.55, 14.25, TILES, { shape: 1, rh: 3.35, dir: F.along(), roof: TILES });
  for (const u of [0.5, W * 0.33, W * 0.67, W - 0.5]) F.box(u - 0.45, u + 0.45, 0, 0.25, 1.2, 9.9, WHITE);
  pane(F, W / 2, 2.8, 1, 6.2, ARCADE, WHITE, { v: 0.1, lit: 0.8 });
  for (const u of [2.2, W - 2.2]) { const t = F.quad(u - 1.9, u + 1.9, -4, 0); S.prism(t, 10, 17.4, wall, { pat: [ARCHED, 3, 4.6], from: 12, flood: 0.7 }), S.prism(grow(t, 0.3), 17.2, 17.7, WHITE), S.prism(grow(t, 0.1), 17.7, 19.6, TILES, { shape: 6, rh: 1.8, roof: TILES }); }
}
/** The parish churches: a cross in plan with a dome, two bell towers on the front from a to b, the altar `depth` behind it. */
const parish = (a, b, depth, { wall, trim = WHITE, roof = TILES, low = 9, high = 14.4, r = 4.6, tall = 20, rise = 4.4, tower = 4, towers = 22, cap = 'dome', more = [], ground = true } = {}) => (S, own) => {
  const ring = own[0].rings[0], c = mean(ring), F = S.face(a, b, c), W = F.L, m = W / 2, v = -depth * 0.55, arm = Math.min(5.4, W * 0.24), o = { flood: 0.65, lit: 0.35 };
  if (ground) S.settle([F.at(1, 1), F.at(W - 1, 1), ...ring], 0.55);
  S.prism(grow(ring, 0.15), 0, 1.2, 0xc9bfab), S.prism(ring, 1.2, low, wall, { pat: [ARCHED, 3.4, low - 2.6], from: 1.6, roof, ...o }), S.prism(grow(ring, 0.4), low - 0.35, low + 0.15, trim, { roof });
  for (const [u0, u1, v0, v1, d] of [[m - arm, m + arm, -depth + 1, 0.4, 0], [0.6, W - 0.6, v - arm, v + arm, 90]]) F.box(u0, u1, v0, v1, low, high, wall, { pat: [ARCHED, 3, high - low - 2.4], from: low + 0.4, shape: 1, rh: 2.2, dir: (F.along() + d) % 360, roof, ...o });
  const [x, z] = F.at(m, v), [ax, az] = F.at(m, -depth);
  dome(S, x, z, r, low, tall, rise, { wall, trim, col: roof === TILES ? 0xa8583a : roof, bay: 2.1, top: 2 });
  for (const [u, w, k] of more) dome(S, ...F.at(m + u, v + w), k, low, high + 1, k, { wall, trim, col: roof === TILES ? 0xa8583a : roof, bay: 1.5 });
  S.prism(circle(ax, az, arm * 0.8, 18), 0, low - 0.6, wall, { pat: [ARCHED, 2.4, 5], from: 2, ...o }), S.prism(circle(ax, az, arm * 0.85, 18), low - 0.6, low + 1.8, roof, { shape: 6, rh: 2.2, roof });
  pane(F, m, arm * 0.8, 1, 5.4, ARCADE, trim, { v: 0.45, lit: 0.8 }), pane(F, m, 2.6, low + 0.6, high - 1.6, ARCHED, trim, { v: 0.45, lit: 0.7 }), F.steps(m - arm, m + arm, 0.4, 5, 0xe2dccd);
  if (tower) for (const u of [tower / 2, W - tower / 2]) {
    const t = F.quad(u - tower / 2, u + tower / 2, -tower + 0.5, 0.5), [tx, tz] = F.at(u, -tower / 2 + 0.5);
    S.prism(t, 0, towers, wall, { pat: [ARCHED, tower * 0.9, 4.6], from: towers - 10, ...o });
    for (const y of [low, towers - 5.4, towers - 0.2]) S.prism(grow(t, 0.3), y, y + 0.45, trim);
    if (cap === 'dome') S.prism(circle(tx, tz, tower * 0.45, 16), towers + 0.2, towers + 0.2 + tower * 0.7, roof === TILES ? 0xa8583a : roof, { shape: 5, rh: tower * 0.68, roof: roof === TILES ? 0xa8583a : roof });
    else S.prism(grow(t, 0.1), towers + 0.2, towers + 3, roof, { shape: 6, rh: 2.7, roof });
    cross(S, tx, tz, towers + tower * 0.7, 1.4);
  }
};
/** Pantanassa: its two bell towers stand out from the corners of the front, over all the roofs around. */
function pantanassa(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xf1e2bd, trim = WHITE, o = { flood: 0.65, lit: 0.3 }, F = S.face([33.9, 303.5], [50.1, 291.8], c), q = [[34, 305.8], [51.7, 291.9], [68.7, 314.9], [51.9, 328.3]];
  S.settle(ring, 0.5);
  S.prism(ring, 0, 10, wall, { pat: [ARCHED, 3.4, 7], from: 1.6, roof: TILES, ...o }), S.prism(grow(ring, 0.35), 9.6, 10.2, trim, { roof: TILES });
  S.prism(grow(q, -5), 10, 16.4, wall, { pat: [ARCHED, 3, 3.8], from: 10.5, shape: 1, rh: 2.2, dir: F.along(), roof: TILES, ...o });
  dome(S, ...mean(q), 5, 10, 20.6, 4.8, { wall, trim, col: 0xa8583a, top: 2 });
  for (const t of [[[53.6, 288.6], [46.9, 280.2], [40.4, 285.4], [47.2, 293.8]], [[20, 301.4], [27.3, 295.6], [32.6, 302.3], [25.6, 308]]]) {
    const k = grow(rect(t), -0.6), p = mean(k);
    S.prism(k, 0, 27, wall, { pat: [ARCHED, 3.4, 5.6], from: 11, ...o });
    for (const y of [10, 16.4, 22, 26.8]) S.prism(grow(k, 0.35), y, y + 0.5, trim);
    S.prism(circle(...p, 2.7, 8), 27.3, 31, wall, { pat: [ARCHED, 2, 3.2], from: 27.5, ...o }), S.prism(circle(...p, 2.9, 16), 31, 34, 0xa8583a, { shape: 5, rh: 2.9, roof: 0xa8583a }), cross(S, ...p, 34, 1.8);
  }
}
/** The Anglican church of 1878: grey stone, steep roof, as if in Yorkshire. */
function anglican(S) {
  const q = [[230.1, -634], [238.3, -632.1], [234.4, -613.1], [226, -614.9]], c = mean(q), F = S.face(q[2], q[3], c), D = S.face(q[1], q[2], c).L, stone = 0xb5aa95, slate = 0x5d6166;
  S.prism(q, 0, 11, stone, { pat: [ARCHED, 3, 3.6], from: 1.4, shape: 1, rh: 5.4, dir: F.along(), roof: slate, flood: 0.4, lit: 0.4 });
  F.box(-0.3, F.L + 0.3, -0.5, 0.25, 0, 11.6, stone, { shape: 1, rh: 5.6, dir: F.along(), roof: stone, pat: [ROUGH, 0.8, 0.35] }), F.box(F.L / 2 - 0.8, F.L / 2 + 0.8, -0.5, 0.25, 10.4, 13.4, stone, { shape: 1, rh: 1, dir: F.along(), roof: stone });
  pane(F, F.L / 2, 1.8, 0.2, 3.4, ARCADE, stone, { v: 0.3 }), pane(F, F.L / 2, 2.4, 4.4, 8.4, ARCHED, stone, { v: 0.3, lit: 0.8 });
  for (const s of [0, 1]) for (let v = -2; v > -D; v -= 3.2) F.box(s ? F.L - 0.1 : -0.7, s ? F.L + 0.7 : 0.1, v - 0.35, v + 0.35, 0, 4.4, stone, { pat: [ROUGH, 0.8, 0.35] });
}

// ---------------------------------------------------------------- the castle, the Romans
/** A fortress wall t thick along the outside of a ring; its top goes up and down in steps with the ground. */
function curtain(S, ring, { h, t = 2.6, col, step = 7, teeth = 0, o }) {
  for (const F of S.around(ring)) {
    const n = Math.max(1, Math.ceil(F.L / step)), w = F.L / n;
    for (let k = 0; k < n; k++) {
      const g = [0, 0.5, 1].map((e) => { const p = F.at(w * (k + e), 1.5); return S.H(...p) - S.y; }), top = Math.ceil((Math.max(...g) + h) / 1.2) * 1.2;
      F.box(w * k - 0.12, w * (k + 1) + 0.12, -t, 0, Math.min(...g) - 1.5, top, col, o);
      if (teeth) for (let u = w * k + 0.5; u < w * (k + 1) - 0.9; u += teeth) F.box(u, u + 1.25, -0.75, 0, top, top + 1.05, col, o);
    }
  }
}
/** The castle, begun by Justinian in 551 from the stones of the old acropolis: rubble with bands of marble and brick, a round bastion in the south-west. */
function castle(S, own) {
  const o = { pat: [ROUGH, 1.1, 0.42], flood: 0.75, lit: 0 }, col = 0xbfae90, ring = own.map((b) => b.rings[0]).sort((a, b) => b.length - a.length)[0];
  curtain(S, ring, { h: 8.2, t: 2.8, col, teeth: 2.3, o });
  const tower = (outline, up, c = col) => {
    const g = outline.map((p) => S.H(...p) - S.y), top = Math.max(...g) + up;
    S.prism(outline, Math.min(...g) - 2, top, c, { ...o, roof: 0xa99a7f }), S.prism(grow(outline, 0.25), top - 1.4, top - 1, 0xd8cbb0, o);
    for (const F of S.around(outline)) for (let u = 0.2; u < F.L - 0.6; u += 2.1) F.box(u, Math.min(F.L, u + 1.2), -0.75, 0, top, top + 1.1, c, o);
  };
  tower(circle(451.6, 117.6, 12.3, 20), 10.6);
  tower(circle(667.8, 186.4, 7.6, 14), 11.4), tower(circle(546.8, 78.6, 5.2, 12), 11);
  tower([[676, 71], [694, 75.6], [692.4, 88.4], [673.6, 88.6]], 13.4), tower([[701.6, 74], [720.3, 80.2], [713.3, 89.5], [700.8, 88]], 13.6), tower([[693.8, 114.1], [705.1, 106.8], [710, 108.2], [700.9, 118.5], [697.8, 127], [690.8, 118.3]], 12.4), tower([[612.8, 185], [622, 184.4], [619.6, 194.3], [612.8, 193]], 10.4);
}
/** The castle of the Morea at Rio, 1499 and Venetian since: low, thick, in the sea on two sides. */
function rio(S, own) {
  const o = { pat: [ROUGH, 1.3, 0.5], flood: 0.7, lit: 0 }, col = 0xc4b494, main = own.find((b) => b.id === 'r2066909') || own[0], [ring, ...holes] = main.rings;
  S.y = Math.min(S.y, 2.4);
  S.prism(ring, 0, 7.4, col, { ...o, holes, roof: 0xa39a72 }), S.prism(grow(ring, 0.25), 5.6, 6, 0xd9ccb0, { ...o, holes });
  for (const b of own) if (b !== main) S.prism(b.rings[0], 0, 5, col, { ...o, roof: 0xa39a72 });
  for (const [x, z, r] of [[4139.2, -7174.4, 8.8], [4079.6, -7262, 8.4]]) S.prism(circle(x, z, r, 24), 0, 9.6, col, { ...o, roof: 0xa99a7f }), S.prism(circle(x, z, r + 0.3, 24), 7.6, 8, 0xd9ccb0, o);
  for (const F of S.around(ring)) if (F.L > 18) for (let u = 4; u < F.L - 4; u += 7) F.box(u, u + 3.4, -1.6, 0, 7.4, 8.5, col, o);
}
/** The Roman odeon, 160 after Christ, dug out in 1889: rings of white marble seats, brick behind them, and the wall of the stage with its doors. */
function odeon(S, own) {
  const F = S.face([260.8, 324.9], [291.5, 333.9], [282, 312]), m = F.L / 2, brick = 0xb08062, o = { pat: [ROUGH, 0.6, 0.22], flood: 0.8, lit: 0 }, a0 = 0.12, N = 14;
  S.settle([F.at(m, 2), F.at(2, 2), F.at(F.L - 2, 2)], 0.4);
  const arc = (r) => range(a0, Math.PI - a0, N + 1).map((a) => F.at(m - Math.cos(a) * r, -Math.sin(a) * r)), half = (r0, r1) => [...arc(r0), ...arc(r1).reverse()];
  S.prism(arc(5.2), 0, 0.12, 0xd9d0bf);
  for (let k = 0; k < 13; k++) S.prism(half(5.2 + k * 0.82, 6.1 + k * 0.82 + (k > 11 ? 0.6 : 0)), 0, 0.4 + k * 0.42 + (k > 5 ? 0.5 : 0), k === 5 ? 0xd2c8b6 : MARBLE, { flood: 0.95 });
  S.prism(half(16.6, 18.6), 0, 7.6, brick, { ...o, roof: 0x9d7458 }), S.prism(half(16.4, 18.8), 7.5, 7.9, 0xd9ccb0, o);
  // the stage
  F.box(1, F.L - 1, -2.6, 2.4, 0, 1.2, 0xd2c8b6, { flood: 0.9 });
  const doors = 5, w = (F.L - 1) / doors;
  for (let k = 0; k <= doors; k++) F.box(Math.max(0, 0.5 + w * k - 1.7), Math.min(F.L, 0.5 + w * k + 1.7), 3, 4.6, 0, 6.8, brick, { ...o, roof: 0x9d7458 });
  for (let k = 0; k < doors; k++) archway(F, 0.5 + w * (k + 0.5), w / 2 - 1.7, 3, 4.6, 3.8, 6.8, brick, { n: 8, ring: 0.4, o });
}
/** What stands of the aqueduct that Hadrian's engineers brought down from Romanos: brick piers and arches. */
function aqueduct(S) {
  const F = S.face([1194.7, -202.5], [1227.2, -202.9], [1211, -206]), o = { pat: [ROUGH, 0.7, 0.24], flood: 0.7, lit: 0 }, col = 0xb79a7a, w = F.L / 5;
  S.settle([F.at(2, 1), F.at(F.L / 2, 1), F.at(F.L - 2, 1)], 0.3);
  for (let k = 0; k <= 5; k++) F.box(Math.max(0, w * k - 1.1), Math.min(F.L, w * k + 1.1), -3.4, -1, 0, k === 5 ? 5.4 : 9.4 - (k % 3) * 0.5, col, o);
  for (let k = 0; k < 4; k++) archway(F, w * (k + 0.5), w / 2 - 1.1, -3.4, -1, 5.2, 9.2 - (k % 3) * 0.4, col, { n: 10, ring: 0.6, o });
  S.block(F.quad(0, F.L, -3.4, -1));
}

// ---------------------------------------------------------------- the front, the new town
/** The lighthouse of 1878 stood on the pier until 1972; this is the one that was built again at the foot of Trion Navarchon in 1999. */
function lighthouse(S) {
  const [x, z] = [-823.8, 120.5], W = 0xe6decb, o = { pat: [ROUGH, 0.9, 0.38], flood: 0.95, lit: 0 }, ring = (r, n = 28) => circle(x, z, r, n);
  S.y += 0.05;
  S.prism(ring(9.8), 0, 0.7, 0xcfc6b4), S.prism(ring(7.6), 0.7, 4.6, W, { pat: [ARCHED, 3.4, 3.5], from: 0.8, flood: 0.8, lit: 0.8 }), S.prism(ring(8.3), 4.6, 5, 0xf4efe2, { roof: 0xcfc6b4 });
  S.prism(ring(8.1), 5, 5.9, 0xf4efe2, { pat: [ARCHES, 0.45, 0.9], from: 5, holes: [ring(7.8)], lit: 0 });
  for (const [r, a, b] of [[2.55, 5, 8.4], [2.35, 8.4, 11.8], [2.15, 11.8, 14.6]]) S.prism(ring(r, 20), a, b, W, o);
  for (const y of [8.3, 11.7]) S.prism(ring(2.6, 20), y, y + 0.25, 0xf4efe2);
  S.prism(ring(2.7, 20), 14.2, 14.6, 0xf4efe2), S.prism(ring(3.2, 20), 14.6, 14.95, 0xf4efe2), S.prism(ring(3.1, 20), 14.95, 15.9, 0x3c4245, { pat: [ARCHES, 0.3, 0.9], from: 14.95, holes: [ring(3, 20)], lit: 0 });
  S.prism(ring(1.45, 12), 14.95, 17.2, 0xdfe9ec, { pat: [GLASS, 0.75, 2.2], from: 15, lit: 1, flood: 1 }), S.prism(ring(1.75, 12), 17.2, 18.6, 0x4e6a5c, { shape: 5, rh: 1.3, roof: 0x4e6a5c }), S.prism(ring(0.08, 6), 18.5, 20, 0x3c4245);
}
/** The first Arsakeio school for girls, now the town hall: two long wings round a corner. */
function arsakeio(S, own) {
  const ring = own[0].rings[0], F = S.face([471.6, -428.7], [435.2, -465.6], mean(ring));
  S.settle(ring, 0.6);
  palace(S, ring, { h: 12.6, floors: 2, wall: 0xe9c27c, trim: 0xf8f2e4, bay: 3.5, cornice: 0.9, balconies: [] });
  const m = F.L / 2;
  F.box(m - 6, m + 6, 0, 0.7, 0, 13.6, 0xe9c27c, { pat: [NEO, 3.9, 5.8], from: 1 }), F.pediment(m - 6.4, m + 6.4, -1, 1.1, 13.6, 2.4, 0xf8f2e4, 0xe9c27c), balcony(F, m - 3, m + 3, 7, { out: 1.8, stone: true });
  flag(F, m - 2.4, 1.5, 7.1, 'gr'), flag(F, m + 2.4, 1.5, 7.1, 'eu');
  F.sign('ΔΗΜΑΡΧΕΙΟ', m, 0.8, 6, 0.55, 0x5a4a30, { glow: 0.7, serif: 1 });
}
/** The Archaeological Museum by Theofanis Bobotis, 2009: long walls of stone and glass, and half a ball of titanium over a sheet of water. */
function museum(S, own) {
  const ring = own[0].rings[0], stone = 0xd9d2c4, [x, z] = [1478.6, -1894.6], T = 0xa9b3ba;
  S.prism(ring, 0, 9.4, stone, { pat: [SLABS, 2.4, 1.2], roof: ROOF, flood: 0.5 }), S.prism(grow(ring, 0.25), 9, 10, 0xe9e4d9, { roof: ROOF, holes: [grow(ring, -0.6)] });
  for (const F of S.around(ring)) if (F.L > 24) F.box(3, F.L - 3, -0.2, 0.1, 1, 7.6, 0x2b3a42, { pat: [GLASS, 1.9, 3.3], lit: 0.8 }), F.fins(3, F.L - 3, Math.round(F.L / 4), 0.3, 0, 0.6, 0, 8.6, 0xe9e4d9);
  S.prism(circle(x, z, 17, 36), 0, 0.35, 0x24444c, { flood: 0.3 }), S.prism(circle(x, z, 12.4, 40), 0, 2.4, T, { pat: [SLABS, 1.6, 1.2], flood: 0.8 }), S.prism(circle(x, z, 12.4, 40), 2.4, 14, T, { shape: 5, rh: 11.5, roof: T, flood: 0.9 });
}
/** The terminal of the new port, 2011: a long low hall of glass under a white roof that flies out on both sides. */
function terminal(S, own) {
  const ring = own[0].rings[0], W = 0xf0f0ec;
  S.prism(grow(ring, -1), 0, 9.4, 0x2f4450, { pat: [GLASS, 2, 3.1], lit: 0.9 }), S.prism(grow(ring, 0.4), 4.4, 5.3, W, { roof: W, flood: 0.5 }), S.prism(grow(ring, 1.8), 9.4, 10.5, W, { roof: 0xdedfdc, flood: 0.6 });
  for (const F of S.around(ring)) if (F.L > 20) F.fins(1, F.L - 1, Math.round(F.L / 7), 0.45, 0.6, 1.1, 0, 9.4, W);
  const q = grow(rect(ring), -13), G = S.face(q[0], q[1], mean(q));
  S.prism(q, 10.5, 15, W, { shape: 4, rh: 3.2, dir: (G.along() + 90) % 360, roof: 0xdedfdc, pat: [GLASS, 2, 1.2], flood: 0.5 });
  const E = S.around(ring).reduce((a, f) => (f.L > a.L ? f : a));
  E.sign('ΝΟΤΙΟΣ ΛΙΜΕΝΑΣ ΠΑΤΡΩΝ', E.L / 2, 1.9, 9.95, 0.9, 0x1f4f86, { glow: 1 });
}
/** The Pampeloponnisiako, rebuilt for the Olympic football of 2004: a bowl round the running track, a roof over the western side. */
function stadium(S, own) {
  const ring = own[0].rings[0], C = 0xe2ded3, seat = [0xc9cdd2, 0x2f62ae, 0xc9cdd2, 0xb23a33], N = 8;
  S.y = S.low;
  for (let k = 0; k < N; k++) S.prism(grow(ring, -1.2 - k * 2.6), 0, 10.4 - k * 1.15, k % 2 ? seat[1] : C, { holes: [grow(ring, -1.2 - (k + 1) * 2.6)], roof: seat[k % 4], flood: 0.7 });
  S.prism(ring, 0, 11.4, C, { pat: [LOUVRE, 7, 2.6], holes: [grow(ring, -1.3)], flood: 0.5 });
  for (const F of S.around(ring)) F.box(F.L / 2 - 0.5, F.L / 2 + 0.5, -0.5, 1.8, 0, 11.6, C, { flood: 0.5 });
  const R = [[1391, 2652], [1384, 2664], [1376, 2684], [1373, 2706], [1374, 2728], [1380, 2748], [1389, 2766], [1405, 2758], [1398, 2738], [1395, 2712], [1398, 2688], [1406, 2662]], F = S.face([1385, 2662], [1385, 2762], [1420, 2712]);
  S.prism(R, 19, 20, WHITE, { roof: 0xe6e8e8, flood: 0.8 });
  for (let k = 0; k <= 8; k++) F.box(4 + k * 11.4, 4.7 + k * 11.4, 1, 1.8, 0, 19.4, WHITE, { flood: 0.6 });
  for (const [x, z] of [[1402, 2628], [1540, 2612], [1560, 2796], [1418, 2806]]) S.prism(circle(x, z, 0.8, 10), 0, 38, 0xbfc4c6), S.prism(rect([[x - 5, z - 0.5], [x + 5, z - 0.5], [x + 5, z + 0.5], [x - 5, z + 0.5]]), 36, 41.5, 0xe9ecec, { pat: [GLASS, 1, 1], lit: 1 });
}

// ---------------------------------------------------------------- the bridge
// The way of its road: from the shore of Antirrio straight over the strait, then round and down to the tolls of Rio
const WAY = [[2804, -9497], [3947, -6844], [3975, -6794], [4028, -6737], [4085, -6688], [4160, -6635], [4265, -6573], [4363, -6518], [4427, -6488]];
/** The Charilaos Trikoupis bridge, 2004: 2,252 metres of deck hung without a break from four pylons in 65 metres of water, three spans of 560 metres. */
function bridge(S) {
  S.y = 0; // the sea
  const C = 0xe9e7e0, STAY = 0xf4f4f1, DECK = 0xcfd3d4, o = { flood: 1, lit: 0 }, F = S.face(WAY[0], WAY[1], [WAY[0][0] + 1000, WAY[0][1]]), L = F.L, half = 13.6, end = S.H(...WAY.at(-1));
  const y = (u) => 57 - 29 * ((u - L / 2 + 40) / (L / 2)) ** 2; // the road over the water
  const slab = (E, u0, u1, a, b) => {
    E.beam(u0, a - 2.4, u1, b - 2.4, 2.4, -half, half, DECK, { ...o, flood: 0.7, roof: 0x55585a });
    for (const s of [-1, 1]) E.beam(u0, a, u1, b, 1.1, s * half - 0.15, s * half + 0.15, C, o);
  };
  for (let k = 0, n = 72; k < n; k++) slab(F, (L * k) / n - 0.1, (L * (k + 1)) / n + 0.1, y((L * k) / n), y((L * (k + 1)) / n));
  // the four pylons, 286 metres from the ends of the hung part and 560 from each other
  for (let p = 0; p < 4; p++) {
    const u = 239 + 286 + 560 * p, [x, z] = F.at(u, 0), at = (a, b) => F.at(u + a, b), square = (r) => [at(-r, -r), at(r, -r), at(r, r), at(-r, r)], d = y(u), foot = d - 11, head = d + 78;
    S.prism(circle(x, z, 19, 8), 0, 3.4, 0xb9b6ac), S.prism(circle(x, z, 13.4, 8), 3.4, foot - 16, C, { ...o, flood: 0.8 });
    for (let k = 0; k < 8; k++) S.prism(square(10.6 + k * 1.35), foot - 16 + k * 2, foot - 14 + k * 2, C, o);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const E = S.face(at(a * 19.4, b * 19.4), at(a * 0.9, b * 0.9), at(a * 19.4 + b, b * 19.4 - a));
      E.beam(0, foot - 6, E.L, head - 6, 15, -2, 2, C, o);
    }
    S.prism(square(2.9), head - 4, head + 35, C, o), S.prism(square(2.2), head + 35, head + 37, 0xc9ccca, o);
    for (let k = 1; k <= 23; k++) for (const s of [-1, 1]) for (const e of [-1, 1]) {
      const a = at(s * (8 + k * 11.8), e * (half - 0.6)), E = S.face(a, at(s * 2.4, e * 0.8), [a[0] + F.n[0], a[1] + F.n[1]]), y0 = y(u + s * (8 + k * 11.8)), y1 = head - 1 + k * 1.45;
      E.beam(0, y0, E.L, y1, 0.22 + (0.3 * (y1 - y0)) / E.L, -0.16, 0.16, STAY, o);
    }
  }
  // the ends on land: round piers in pairs, then the long curve down
  for (const u of [60, 120, 180, 239, L - 392, L - 336, L - 280, L - 224, L - 168, L - 112, L - 56]) { for (const v of [-7, 7]) S.prism(circle(...F.at(u, v), 1.7, 12), 0, y(u) - 2.3, C, o); F.box(u - 1.6, u + 1.6, -11, 11, y(u) - 4, y(u) - 2.3, C, o); }
  const long = WAY.slice(2).reduce((s, p, i) => s + Math.hypot(p[0] - WAY[i + 1][0], p[1] - WAY[i + 1][1]), 0), from = y(L);
  for (let k = 2, s = 0; k < WAY.length; k++) {
    const [a, b] = [WAY[k - 1], WAY[k]], E = S.face(a, b, [a[0] + 1000, a[1]]), n = Math.ceil(E.L / 36), down = (q) => from + (end + 0.6 - from) * (q / long);
    for (let j = 0; j < n; j++) {
      const [u0, u1] = [(E.L * j) / n, (E.L * (j + 1)) / n], [g, h] = [down(s + u0), down(s + u1)], [x, z] = E.at(u0, 0), ground = S.H(x, z);
      slab(E, u0 - 0.8, u1 + 0.8, g, h);
      if (g - ground > 7) S.prism(circle(x, z, 1.9, 12), ground - 1, g - 2.2, C, o), E.box(u0 - 1.4, u0 + 1.4, -9, 9, g - 3.8, g - 2.2, C, o);
    }
    s += E.L;
  }
}

const OLD = [0xecc98a, 0xf1dfb8, 0xe3ab8c, 0xf3e7cb, 0xd9b27a, 0xe9d3a6];
/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const PATRAS = [
  ['Δημοτικό Θέατρο Απόλλων', ['w151678149'], apollon],
  // listed houses of the lower town, with the arcades that Voulgaris had drawn along its streets
  ...['w151678151', 'w151678873', 'w151680008', 'w151687998', 'w156064901', 'w156064914', 'w156058151', 'w156055989', 'w156064912', 'w156055984', 'w160319684', 'w434914544'].map((id, k) => ['Στοές', [id], arcaded({ wall: OLD[k % 6], floors: 2 + (k % 3 === 1), tiles: k % 4 !== 1 })]),
  ['Αγορά Αργύρη', ['w160320956'], arcaded({ wall: 0xe6cf9f, floors: 2, A: 5.6, H: 4.2 })],
  ...['w151687987', 'w170441363', 'w160322293', 'w497934342', 'w498995541', 'w507859435', 'w507859765', 'w473256173', 'w483196306', 'w505144376', 'w497821538', 'w498991586', 'w156064943', 'w151743643', 'w151687437'].map((id, k) => ['Αρχοντικά', [id], mansion(OLD[(k + 2) % 6], 10.6 + (k % 3) * 1.1)]),
  ['Δημοτική Βιβλιοθήκη Πατρών', ['w504914416'], mansion(0xefd9a8, 12, { cornice: 0.9 })],
  ['Παλιό Δημαρχείο', ['w497816006'], mansion(0xe8bf80, 13, { floors: 2, cornice: 1 })],
  ['Παλαιό Αρσάκειο', ['w50061707'], arsakeio],
  ['Άγιος Ανδρέας', ['w10933620'], andrew],
  ['Παλαιός Άγιος Ανδρέας', ['w50061840'], oldAndrew],
  ['Ευαγγελίστρια', ['w208917853'], parish([77.1, -123.6], [94.8, -141], 26, { wall: 0xf1dfb6, tower: 4.2, towers: 21 })],
  ['Παντάνασσα', ['w434914470'], pantanassa],
  ['Παντοκράτορας', ['w10755028'], parish([441.6, 344.4], [451.6, 326.8], 36, { wall: 0xe8cfa8, roof: LEAD, r: 5.4, tall: 19, rise: 5.2, tower: 3.6, towers: 19, more: [[0, -11, 3], [0, 11, 3], [-7, 0, 2.4], [7, 0, 2.4]] })],
  ['Άγιος Διονύσιος', ['w10755026'], parish([314.2, -841.5], [319.7, -861.2], 31, { wall: 0xf0e0be, tower: 3.8, towers: 20 })],
  ['Καθολική Εκκλησία Αγίου Ανδρέα', ['w208917850'], parish([171, -217.1], [179, -225.1], 30, { wall: 0xe9d8b4, r: 2.4, tall: 13.4, high: 13, rise: 2.2, tower: 0 })],
  ['Αγγλικανική Εκκλησία', ['w156060368'], anglican],
  ['Κάστρο της Πάτρας', ['r12037562', 'r12037616'], castle],
  ['Ρωμαϊκό Ωδείο', ['w434914468'], odeon],
  ['Ρωμαϊκό Υδραγωγείο', [], aqueduct, [[1194.7, -208.1], [1227.2, -208.5], [1227.3, -202.7], [1194.7, -202.3]]],
  ['Φάρος', ['w154525274'], lighthouse],
  ['Αρχαιολογικό Μουσείο', ['w151683359'], museum],
  ['Νότιο Λιμάνι', ['w168251744'], terminal],
  ['Παμπελοποννησιακό Στάδιο', ['r2051367'], stadium],
  ['Κάστρο Ρίου', ['r2066909', 'w153109157', 'w153109159'], rio],
  ['Γέφυρα Ρίου - Αντιρρίου', [], bridge, WAY],
];
