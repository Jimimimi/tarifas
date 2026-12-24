// The buildings one knows Alexandroupoli by. Same table and same words as in famous.mjs, which adds these for that city.
// Their outlines are from OpenStreetMap; how high and how old they are, and what they look like, is from what has been written about them.
import { archway, balcony, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, GLASS, LOUVRE, NEO, OFFICE, PUNCHED, ROUGH, SLABS, SLOTS, TILES, WHITE, circle, grow, range, rect } from './site.mjs';

const ROOF = 0xb4aca0, ASHLAR = 0xd9c9a6, PLINTH = 0xb8b1a2, LEAD = 0x8d9190, SHEET = 0x9aa0a0;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const ringOf = (own) => own[0].rings[0];
/** The wall of a footprint that looks the most towards [dx, dz]; among those that do, the longest. */
const front = (S, ring, dx, dz) => S.around(ring).reduce((a, f) => { const v = (F) => (F.n[0] * dx + F.n[1] * dz > 0.8 ? F.L : 0); return v(f) > v(a) ? f : a; });

/** The lighthouse, 1880, by the French company that ran the lights of the Ottoman coasts: a white tower of stone, 18 m high, on a wide round
    foot, with a small window to the south at each of its six landings, a gallery, and a green dome over the lantern. */
const LIGHT = [-81.05, 372.3];
function lighthouse(S) {
  const [x, z] = LIGHT, W = 0xfaf8f2, o = { flood: 1.15, lit: 0 }, n = 40;
  S.y = S.H(x, z) + 0.14;
  S.prism(circle(x, z, 3.7, n), 0, 0.35, 0xcfc8ba, o), S.prism(circle(x, z, 3.05, n), 0.35, 3.1, W, o);
  S.prism(circle(x, z, 3.2, n), 3.1, 3.4, 0xebe7dc, o);
  // the shaft gets a little thinner on its way up
  const r = (y) => 2.32 - (y - 3.4) * 0.026;
  for (let k = 0; k < 10; k++) { const y = 3.4 + k * 1.06; S.prism(circle(x, z, r(y), n), y, y + 1.06, W, o); }
  S.prism(circle(x, z, r(13) + 0.14, n), 12.9, 13.1, 0xebe7dc, o);
  // the gallery stands out on three rings of stone
  for (const [k, y] of [[0.25, 13.9], [0.5, 14.15], [0.8, 14.4]]) S.prism(circle(x, z, 2.05 + k, n), y, y + 0.27, 0xf1ede3, o);
  S.prism(circle(x, z, 2.86, 24), 14.67, 15.67, 0x2f5d49, { pat: [SLOTS, 0.24, 1], from: 14.67, lit: 0, flood: 0.8, holes: [circle(x, z, 2.79, 24)] }), S.prism(circle(x, z, 2.9, 24), 15.62, 15.7, 0x2f5d49, { holes: [circle(x, z, 2.78, 24)] });
  // the lantern: a low wall, panes between green bars, the dome and its ball
  S.prism(circle(x, z, 1.5, 12), 14.6, 15.5, W, o), S.prism(circle(x, z, 1.3, 12), 15.5, 17, 0xcfdde0, { pat: [GLASS, 0.68, 1.5], from: 15.5, lit: 1, flood: 0.6 });
  for (const a of range(0, 6.2832, 13).slice(1)) S.prism(circle(x + Math.cos(a) * 1.34, z + Math.sin(a) * 1.34, 0.055, 4), 15.5, 17, 0x2f5d49);
  S.prism(circle(x, z, 1.62, 24), 16.95, 17.12, 0x2a5a45, o), S.prism(circle(x, z, 1.5, 24), 17.12, 18.2, 0x3b7a5e, { shape: 5, rh: 1.05, roof: 0x3b7a5e, flood: 0.7 });
  S.prism(circle(x, z, 0.2, 8), 18.1, 18.5, 0x2a5a45), S.prism(circle(x, z, 0.03, 4), 18.5, 19.6, 0x2a2e2c);
  // one window for each landing, to the sea, and the door to the avenue
  const look = (a, R) => S.face([x + Math.cos(a - 0.2) * R, z + Math.sin(a - 0.2) * R], [x + Math.cos(a + 0.2) * R, z + Math.sin(a + 0.2) * R], [x, z]);
  for (const y of [1.5, 4.4, 6.3, 8.2, 10.1, 12]) {
    const R = y < 3 ? 3.05 : r(y), F = look(Math.PI / 2, R), m = F.L / 2, v = R * 0.02;
    F.box(m - 0.36, m + 0.36, -0.3, v + 0.07, y - 0.15, y + 1.15, 0xe3dfd3, o), F.box(m - 0.2, m + 0.2, -0.3, v + 0.09, y, y + 1, 0x27302f);
  }
  const D = look(-Math.PI / 2 - 0.3, 3.05), m = D.L / 2;
  D.box(m - 0.8, m + 0.8, -0.6, 0.12, 0, 2.7, 0xe3dfd3, o), D.box(m - 0.5, m + 0.5, -0.6, 0.15, 0.35, 2.35, 0x2f5d49), D.steps(m - 0.9, m + 0.9, 0.2, 3, 0xd9d4c8);
  S.block(circle(x, z, 3.1, 10));
}

/** The cathedral of Saint Nicholas, 1901, on the only hill of the old town: a basilica of dressed stone with a dome, and two bell towers of 1908 on its front. */
function nicholas(S) {
  const A = [40.6, -60.6], B = [70.4, -65], C = [73.4, -44.6], D = [43.6, -40.2], mid = mean([A, B, C, D]), o = { flood: 0.8, lit: 0.35 }, trim = 0xefe4cb;
  const F = S.face(D, C, mid), N = S.face(A, B, mid), W = S.face(A, D, mid), L = F.L, w = W.L, low = 8.2, high = 12.6;
  S.settle([A, B, C, D], 0.6);
  F.box(-0.2, L + 0.2, -w - 0.2, 0.2, 0, 1.1, PLINTH);
  F.box(0, L, -w, 0, 1.1, low, ASHLAR, { pat: [SLABS, 1.3, 0.5], roof: TILES, ...o });
  // aisles under lean-to roofs, the nave and the transept above them
  for (const [E, far] of [[F, 1], [N, 1]]) E.box(4.3, E.L + 0.35, -5.6 * far, 0.5, low, low + 2.2, trim, { shape: 3, rh: 2, dir: (E.along() + (E === F ? 90 : 270)) % 360, roof: TILES });
  F.box(0.4, L - 0.4, -w + 5.2, -5.2, low, high, ASHLAR, { pat: [ARCHED, 2.7, 3.2], from: low + 1.2, ...o });
  F.box(-0.2, L + 0.2, -w + 4.8, -4.8, high, high + 3, trim, { shape: 1, rh: 2.7, dir: (F.along() + 90) % 360, roof: TILES });
  const u = 19, v = -w / 2, [x, z] = F.at(u, v);
  F.box(u - 4.4, u + 4.4, -w + 0.4, -0.4, low, high, ASHLAR, { pat: [ARCHED, 2.9, 3.4], from: low + 0.6, ...o }), F.box(u - 4.8, u + 4.8, -w, 0, high, high + 3, trim, { shape: 1, rh: 2.7, dir: F.along(), roof: TILES });
  S.prism(circle(x, z, 4.5, 24), high, 18.6, ASHLAR, { pat: [ARCHED, 2.35, 3], from: 15.1, ...o }), S.prism(circle(x, z, 4.85, 24), 18.5, 19, trim, { flood: 0.8 });
  S.prism(circle(x, z, 4.6, 24), 19, 23.3, LEAD, { shape: 5, rh: 4.2, roof: LEAD, flood: 0.8 }), cross(S, x, z, 23.2);
  // tall round-headed windows along both sides, between flat piers
  for (const E of [F, N]) {
    for (const k of range(5.6, E.L - 2.4, 7)) E.box(k - 0.95, k + 0.95, -0.2, 0.1, 2.2, 6.9, trim, o), pane(E, k, 1.5, 2.5, 6.6, ARCHED, ASHLAR, { v: 0.11, ...o });
    for (const k of range(7.4, E.L - 4.3, 6)) E.box(k - 0.3, k + 0.3, -0.2, 0.28, 1.1, low, trim, o);
    E.box(0, E.L, -0.2, 0.35, low - 0.35, low + 0.05, trim, o);
  }
  // the apse looks east
  const [ax, az] = S.face(B, C, mid).at(w / 2, 0);
  S.prism(circle(ax, az, 4.1, 20), 0, 7.4, ASHLAR, { pat: [ARCHED, 2.6, 4.6], from: 2, ...o }), S.prism(circle(ax, az, 4.5, 20), 7.4, 9.6, TILES, { shape: 6, rh: 2, roof: TILES });
  // the front: a gable with a round window between the towers, three doors behind a porch of arches
  W.box(4.4, w - 4.4, -2, 0.1, 0, high, ASHLAR, { pat: [SLABS, 1.3, 0.5], ...o }), W.pediment(4.2, w - 4.2, -2, 0.35, high, 2.9, trim, ASHLAR);
  for (const k of [-1, 0, 1]) pane(W, w / 2 + k * 2.6, 1.9, 8.2, 11.6 + (k ? 0 : 0.5), ARCHED, ASHLAR, { v: 0.12, ...o });
  W.box(4.6, w - 4.6, 0, 3.1, 0, 0.6, 0xd9d2c2), W.steps(4.6, w - 4.6, 3.1, 4, 0xd9d2c2, 0.15);
  for (const k of [-1, 0, 1]) W.box(w / 2 + k * 3.7 - 0.95, w / 2 + k * 3.7 + 0.95, 0, 0.16, 0.6, 4, 0x4a3022), archway(W, w / 2 + k * 3.7, 1.45, 2.5, 3, 3.3, 5.6, ASHLAR, { n: 8, ring: 0.3, trim, o });
  for (const k of [-1.5, -0.5, 0.5, 1.5]) W.columns([w / 2 + k * 3.7], 2.75, 0.25, 0.6, 3.3, trim, 10), W.box(w / 2 + k * 3.7 - 0.42, w / 2 + k * 3.7 + 0.42, 2.5, 3, 3.3, 5.6, ASHLAR, o);
  W.box(4.5, w - 4.5, 0, 3.3, 5.6, 6, trim, o);
  for (const c of [2.2, w - 2.2]) {
    const q = (g) => W.quad(c - 2.2 - g, c + 2.2 + g, -4.4 - g, 0.25 + g);
    S.prism(q(0.15), 0, 1.1, PLINTH), S.prism(q(0), 1.1, 13.4, ASHLAR, { pat: [SLABS, 1.2, 0.5], ...o }), S.prism(q(-0.15), 13.4, 18.2, ASHLAR, { pat: [ARCHED, 2.05, 4.2], from: 13.7, flood: 0.9, lit: 0.05 });
    for (const y of [5.7, 9.4, 13.2, 18]) S.prism(q(0.28), y, y + 0.4, trim, o);
    pane(W, c, 1.3, 6.8, 9, ARCHED, ASHLAR, { v: 0.27, ...o }), pane(W, c, 1.3, 10.4, 12.6, ARCHED, ASHLAR, { v: 0.27, ...o });
    const [tx, tz] = W.at(c, -2.08);
    S.prism(circle(tx, tz, 1.85, 8), 18.4, 19.9, ASHLAR, { pat: [ARCHED, 1.4, 1.4], from: 18.4, ...o }), S.prism(circle(tx, tz, 2, 16), 19.9, 22, LEAD, { shape: 5, rh: 2, roof: LEAD, flood: 0.8 }), cross(S, tx, tz, 21.9);
  }
}
function cross(S, x, z, y) {
  S.prism(circle(x, z, 0.24, 8), y, y + 0.4, 0xc9a640), S.prism(circle(x, z, 0.05, 6), y, y + 1.9, 0xc9a640), S.prism([[x - 0.05, z - 0.45], [x + 0.05, z - 0.45], [x + 0.05, z + 0.45], [x - 0.05, z + 0.45]], y + 1.2, y + 1.3, 0xc9a640);
}

/** The Leontarideios school, 1909, now the museum of church art: neoclassical, and nine Muses of plaster along the edge of its roof. */
function leontarideios(S, own) {
  const ring = ringOf(own), wall = 0xf0dfb4, h = 11.6, H = 5.2, base = 1.2;
  S.settle(ring, 0.6);
  S.prism(grow(ring, 0.14), 0, base, PLINTH), S.prism(ring, base, h, wall, { pat: [NEO, 3, H], from: base, flood: 0.6, roof: ROOF });
  for (const y of [base + H - 0.2, h - 0.7]) S.prism(grow(ring, 0.18), y, y + 0.35, WHITE);
  S.prism(grow(ring, 0.7), h - 0.35, h + 0.15, WHITE, { roof: ROOF }), S.prism(grow(rect(ring), -0.8), h + 0.1, h + 2.6, 0x5d4a3c, { shape: 2, rh: 2.3, roof: TILES });
  for (const F of S.around(ring)) if (F.L > 4) for (const [a, b] of [[-0.12, 0.7], [F.L - 0.7, F.L + 0.12]]) F.box(a, b, -0.4, 0.2, base, h - 0.5, WHITE);
  const F = front(S, ring, 0.34, 0.94), m = F.L / 2; // to the street below it
  F.pediment(m - 4.6, m + 4.6, -2.5, 0.6, h + 0.1, 2.3, WHITE, wall), F.columns([m - 3.8, m - 1.4, m + 1.4, m + 3.8], 0.5, 0.34, base + H + 0.2, h - 0.4, WHITE, 12);
  F.box(m - 1.1, m + 1.1, 0, 0.2, base, base + 3.6, 0x4a3022), F.box(m - 2, m + 2, 0, 1.4, 0, base, 0xd9d2c2), F.steps(m - 2, m + 2, 1.4, 6, 0xd9d2c2, base / 6), balcony(F, m - 2.4, m + 2.4, base + H, { stone: true, out: 1.3, col: WHITE });
  for (let k = 0; k < 9; k++) { const p = F.at(1 + ((F.L - 2) * k) / 8, 0.2), y = Math.abs(1 + ((F.L - 2) * k) / 8 - m) < 4.6 ? h + 2.4 * (1 - Math.abs(1 + ((F.L - 2) * k) / 8 - m) / 4.6) : h + 0.15; S.prism(circle(...p, 0.24, 8), y, y + 0.9, WHITE, { flood: 0.8 }), S.prism(circle(...p, 0.17, 8), y + 0.9, y + 1.35, WHITE, { flood: 0.8 }), S.prism(circle(...p, 0.11, 8), y + 1.35, y + 1.62, WHITE, { flood: 0.8 }); }
}

/** The Zarifeios Academy: three floors with the lowest sunk by a third, a band above each, tall arched windows at the top, and a front to the
    park that stands out, with a great stair, four Doric half-columns and a gable. */
function zarifeios(S, own) {
  const ring = ringOf(own), wall = 0xf1dca8, h = 14.2, base = 2.4, H = (h - base) / 2;
  S.settle(ring, 0.5);
  S.prism(grow(ring, 0.16), 0, base, 0xd9cfb8, { pat: [PUNCHED, 3.1, 2.1], from: 0.2 });
  S.prism(ring, base, base + H, wall, { pat: [NEO, 3.1, H], from: base, flood: 0.55 }), S.prism(ring, base + H, h, wall, { pat: [ARCHED, 3.1, H - 0.8], from: base + H + 0.3, flood: 0.55, roof: ROOF });
  for (const y of [base - 0.15, base + H - 0.2, h - 0.9]) S.prism(grow(ring, 0.2), y, y + 0.36, WHITE);
  S.prism(grow(ring, 0.85), h - 0.4, h + 0.15, WHITE, { roof: ROOF });
  const q = rect(ring);
  S.prism(grow(q, -1.4), h + 0.1, h + 3.8, 0x5d4a3c, { shape: 2, rh: 3.5, roof: TILES });
  for (const F of S.around(ring)) if (F.L > 5) for (const [a, b] of [[-0.12, 0.7], [F.L - 0.7, F.L + 0.12]]) F.box(a, b, -0.4, 0.2, base, h - 0.5, WHITE);
  const F = S.face([-379, 390.1], [-383.5, 379.7], [-400, 392]), m = F.L / 2;
  for (const u of [-4.7, -1.75, 1.75, 4.7]) F.columns([m + u], 0.22, 0.48, base, h - 0.8, WHITE, 16);
  F.box(-0.3, F.L + 0.3, -1, 0.95, h - 0.8, h + 0.3, WHITE), F.pediment(-0.5, F.L + 0.5, -5, 1.1, h + 0.3, 2.9, WHITE, wall);
  F.box(m - 1.1, m + 1.1, 0, 0.16, base, base + 4, 0x4a3022), F.box(m - 3.2, m + 3.2, 0, 1.8, 0, base, 0xe2dccd), F.steps(m - 3.2, m + 3.2, 1.8, 14, 0xe2dccd, base / 14, 0.32);
  for (const u of [-3.6, 3.6]) F.box(m + u - 0.35, m + u + 0.35, 0, 6.2, 0, 1.3, 0xd9cfb8);
  F.sign('ΖΑΡΙΦΕΙΟΣ ΑΚΑΔΗΜΙΑ', m, 0.98, h - 0.25, 0.5, 0x5a4a30, { serif: 1, glow: 0.3 });
}

/** A school or an office of the state from before the war: plaster, white bands, tiles; its door on the side that looks to `to`. */
const plain = ({ wall, to, h = 10, floors = 2, name, land, gable = 0 }) => (S, own) => {
  const ring = ringOf(own), q = rect(ring), H = (h - 1) / floors, F = front(S, ring, ...to), m = F.L / 2;
  S.settle(ring, 0.55);
  S.prism(grow(ring, 0.14), 0, 1, PLINTH), S.prism(ring, 1, h, wall, { pat: [NEO, 3.1, H], from: 1, flood: 0.5, roof: ROOF });
  for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.15), 1 + H * f - 0.2, 1 + H * f + 0.14, WHITE);
  S.prism(grow(ring, 0.65), h - 0.4, h + 0.12, WHITE, { roof: ROOF }), S.prism(grow(q, 0.4), h + 0.1, h + 3, 0x5d4a3c, { shape: 2, rh: 2.75, roof: TILES });
  F.box(m - 1.9, m + 1.9, 0, 0.5, 0, 4.7, WHITE), F.box(m - 1.1, m + 1.1, 0.45, 0.55, 1, 4, 0x4a3022), F.box(m - 1.9, m + 1.9, 0, 1.3, 0, 1, 0xd9d2c2), F.steps(m - 1.9, m + 1.9, 1.3, 5, 0xd9d2c2, 0.2);
  if (gable) F.pediment(m - gable, m + gable, -2, 0.75, h + 0.1, 2.4, WHITE, wall);
  if (name) F.sign(name, m, 0.55, 5.4, 0.5, 0x4a4234, { serif: 1, glow: 0.3 });
  if (land) flag(F, m, 0.8, h + 0.2, 'gr', 3.4);
};
/** An office of the state from the seventies: floors of concrete and glass, a frame round the doors. */
const modern = ({ to, floors = 4, name, wall = 0xe2ddd0, glass = 0x3a4c56, bay = 3.2 }) => (S, own) => {
  const ring = ringOf(own), F = front(S, ring, ...to), m = F.L / 2, H = 3.5, h = 4.4 + (floors - 1) * H;
  S.settle(ring, 0.55);
  S.prism(grow(ring, -0.7), 0, 4.1, glass, { pat: [GLASS, 2.4, 3.9], from: 0.2, lit: 0.7 }), S.prism(ring, 4.1, h, wall, { pat: [OFFICE, bay, H], from: 4.4, roof: ROOF, lit: 0.35 });
  for (let f = 0; f < floors; f++) S.prism(grow(ring, 0.32), 4.05 + f * H, 4.5 + f * H, 0xf0ece2, { roof: ROOF });
  S.prism(grow(ring, 0.1), h + 0.4, h + 1.1, wall, { roof: ROOF, holes: [grow(ring, -0.25)] });
  for (const E of S.around(ring)) if (E.L > 9) E.fins(0.4, E.L - 0.4, Math.round(E.L / (bay * 2)), 0.45, -0.7, 0.18, 0, h, 0xf0ece2);
  F.box(m - 4, m + 4, 0, 3, 3.7, 4.1, 0xf0ece2), F.columns([m - 3.6, m + 3.6], 2.7, 0.16, 0, 3.7, 0xd8d8d4, 8);
  for (const [u, land] of [[-2, 'gr'], [2, 'eu']]) flag(F, m + u, 2, 4.1, land, 4.2);
  if (name) F.sign(name, m, 3.05, 4.5, 0.75, 0x2c3a44, { glow: 0.8 });
};

/** The station by the port, 1958: one low floor, large panes, and thin roofs of concrete that reach far out over the platform and the street. */
function station(S, own) {
  const ring = ringOf(own), P = S.face([211.4, 222.2], [239.9, 212.3], mean(ring)), K = S.face([206.7, 208.8], [237.2, 204.5].map((v, i) => v + [0.4, 0.3][i]), mean(ring)), wall = 0xf2ecdc, L = P.L;
  S.settle(ring, 0.5);
  S.prism(ring, 0, 4.4, wall, { pat: [GLASS, 2.6, 3.4], from: 0.5, lit: 0.7, roof: ROOF }), S.prism(grow(ring, 0.1), 0, 0.5, 0x9a8f7c);
  const hall = P.quad(-0.4, 10.4, -13.6, 0.4);
  S.prism(hall, 0, 6.6, wall, { pat: [GLASS, 2.6, 4.6], from: 1, lit: 0.8, roof: ROOF }), S.prism(grow(hall, 0.9), 6.6, 6.95, 0xf7f4ec, { roof: ROOF });
  S.prism(grow(ring, 0.6), 4.4, 4.7, 0xf7f4ec, { roof: ROOF });
  P.box(-1, L + 14, 0.3, 5.2, 3.9, 4.15, 0xeae5d8, { roof: ROOF }), P.box(-1, L + 14, 5, 5.25, 3.75, 4.35, 0xf7f4ec);
  for (const u of range(1, L + 12.5, 9)) P.box(u - 0.14, u + 0.14, 3.6, 3.95, 0, 3.9, 0xcfc9bb);
  for (const u of [-0.8, 9.8]) P.box(u - 0.2, u + 0.2, -13.8, 0.5, 0, 6.6, 0x8c5a43, { pat: [SLABS, 0.8, 0.3] });
  P.sign('ΑΛΕΞΑΝΔΡΟΥΠΟΛΗ', L / 2 + 5, 5.3, 4.05, 0.6, 0x1c3f6e, { glow: 1 }), K.sign('ΟΣΕ  ΑΛΕΞΑΝΔΡΟΥΠΟΛΗ', K.L * 0.24, 1.2, 6.75, 0.7, 0x1c3f6e, { glow: 1 });
}
/** The stores of the port: long, of stone, under tiles or sheets, a row of doors along them. */
const store = ({ wall = 0xd8c39c, roof = TILES, h = 6.4, peak = 3, door = 0x3f6b5b, pat = [ROUGH, 1.1, 0.5], step = 9 } = {}) => (S, own) => {
  const q = rect(ringOf(own)), [a, b, c, d] = S.faces(q), W = b.L;
  S.prism(q, 0, h, wall, { pat, lit: 0 }), S.prism(grow(q, 0.16), h - 0.5, h, 0xe9ddc2);
  a.box(-0.5, a.L + 0.5, -W - 0.5, 0.5, h, h + peak, wall, { shape: 1, rh: peak - 0.15, dir: (a.along() + 90) % 360, roof });
  for (const F of [a, c]) for (const u of range(step / 2 + 0.5, F.L - step / 2 - 0.5, Math.max(1, Math.floor(F.L / step)))) F.box(u - 1.75, u + 1.75, -0.1, 0.12, 0, 4.4, 0xe9ddc2), F.box(u - 1.4, u + 1.4, 0, 0.16, 0, 4, door, { pat: [LOUVRE, 1.4, 0.3], lit: 0 });
  for (const F of [b, d]) { const m = F.L / 2; F.box(m - 1.8, m + 1.8, -0.1, 0.12, 0, 4.6, 0xe9ddc2), F.box(m - 1.45, m + 1.45, 0, 0.16, 0, 4.2, door, { pat: [LOUVRE, 1.45, 0.3], lit: 0 }), pane(F, m, 1.6, h + 0.1, h + peak * 0.62, ARCHED, wall, { v: 0.42, lit: 0 }); }
};
/** The grain silos: two rows of concrete cylinders, a gallery along their top, and the tower of the lift at one end. */
const silos = ({ h = 27, tower = 9 } = {}) => (S, own) => {
  const q = rect(ringOf(own)), F = S.faces(q)[0], W = S.faces(q)[1].L, r = W / 4, n = Math.floor((F.L - tower) / (2 * r)), C = 0xd6d0c2;
  F.box(0, F.L, -W, 0, 0, 5, 0xc5beaf, { pat: [PUNCHED, 6, 4.6], lit: 0.1, roof: ROOF });
  for (let k = 0; k < n; k++) for (const v of [-r, -3 * r]) S.prism(circle(...F.at(tower + r * (2 * k + 1), v), r * 0.99, 18), 4, h, k % 3 ? C : 0xcfc8b9, { roof: ROOF, flood: 0.35 });
  F.box(tower, tower + 2 * r * n, -W * 0.72, -W * 0.28, h, h + 4.4, 0xe3ddcf, { pat: [PUNCHED, 4, 3.6], lit: 0.1, roof: ROOF });
  F.box(0, tower, -W + 1, -1, 0, h + 11, 0xe3ddcf, { pat: [PUNCHED, 4.4, 5], lit: 0.12, roof: ROOF }), F.box(-0.2, tower + 0.2, -W + 0.8, -0.8, h + 11, h + 11.6, C, { roof: ROOF });
};
/** The tobacco warehouse of Ainou street, 1924: several floors of small windows and the year in its gable. */
function tobacco(S, own) {
  const ring = ringOf(own), F = front(S, ring, 0.38, 0.92), m = F.L / 2, wall = 0xdcbf8d, h = 14.6, H = 3.4;
  S.settle(ring, 0.5);
  S.prism(ring, 0, h, wall, { pat: [PUNCHED, 2.6, H], from: 1, roof: ROOF, flood: 0.5 }), S.prism(grow(ring, 0.12), 0, 1, PLINTH);
  for (let f = 1; f <= 4; f++) S.prism(grow(ring, 0.12), 0.9 + H * f, 1.15 + H * f, 0xf1e6cd);
  for (const E of S.around(ring)) if (E.L > 8) E.fins(0.35, E.L - 0.35, Math.round(E.L / 5.2), 0.5, -0.2, 0.2, 1, h, 0xe9d5ac);
  F.pediment(-0.3, F.L + 0.3, -1.6, 0.45, h, 2.6, 0xf1e6cd, wall), F.sign('1924', m, 0.5, h + 0.75, 0.8, 0x6a4a2c, { serif: 1, glow: 0.3 }), F.box(m - 1.4, m + 1.4, 0, 0.2, 0, 3.4, 0x4a3022);
}
/** Saint Joseph of the Catholics, 1901: a nave between two aisles, a front of carved stone, one bell gable. */
function joseph(S, own) {
  const ring = ringOf(own), c = mean(ring), F = S.face(ring[2], ring[3], c), A = S.face(ring[1], ring[2], c), d = A.L, L = F.L, wall = 0xeee3c8, trim = 0xfaf5ea, o = { flood: 0.65, lit: 0.35 };
  S.settle(ring, 0.5);
  F.box(-0.1, L + 0.1, -d - 0.1, 0.1, 0, 0.9, PLINTH), F.box(0, L, -d, 0, 0.9, 6.6, wall, { pat: [ARCHED, 3.2, 4.8], from: 1.4, roof: TILES, ...o });
  F.box(2.9, L - 2.9, -d, 0.15, 0.9, 9.8, wall, { pat: [ARCHED, 3, 3], from: 6.7, ...o }), F.box(2.6, L - 2.6, -d - 0.3, 0.3, 9.8, 12.8, trim, { shape: 1, rh: 2.7, dir: F.along(), roof: TILES });
  F.pediment(2.4, L - 2.4, -0.6, 0.55, 9.8, 3, trim, wall);
  for (const u of [0, 2.9, L - 2.9, L]) F.box(u - 0.3, u + 0.3, -0.2, 0.4, 0, u > 1 && u < L - 1 ? 9.8 : 6.8, trim);
  const m = L / 2;
  F.box(m - 1.5, m + 1.5, 0, 0.5, 0, 5, trim), F.box(m - 0.95, m + 0.95, 0.4, 0.56, 0.5, 4, 0x4a3022), pane(F, m, 2.2, 5.9, 8.9, ARCHED, wall, { v: 0.3, ...o }), F.steps(m - 2, m + 2, 0.5, 4, 0xd9d2c2);
  F.box(m - 1.2, m + 1.2, -0.7, 0.3, 12.4, 15.2, wall, { pat: [ARCHED, 1.2, 2.2], from: 12.7, lit: 0 }), F.pediment(m - 1.4, m + 1.4, -0.8, 0.4, 15.2, 1, trim), cross(S, ...F.at(m, -0.2), 16.1);
}
/** Small churches of the town: one nave under tiles, an arch over the door, and a bell gable. */
const chapel = ({ wall, h = 6.4, to, trim = WHITE, dome = 0 }) => (S, own) => {
  const ring = ringOf(own), q = rect(ring), [a, b, c2, d] = S.faces(q), F = [a, b, c2, d].reduce((x, f) => (f.n[0] * to[0] + f.n[1] * to[1] > x.n[0] * to[0] + x.n[1] * to[1] ? f : x)), W = b.L, m = F.L / 2, o = { flood: 0.6, lit: 0.3 };
  S.settle(ring, 0.5);
  S.prism(ring, 0, h * 0.8, wall, { pat: [ARCHED, 3, h * 0.55], from: 1.2, roof: TILES, ...o });
  a.box(0.4, a.L - 0.4, -W + 1.6, -1.6, 0, h + 1.2, wall, { pat: [ARCHED, 3, 2], from: h * 0.8, ...o }), a.box(0, a.L, -W + 1.1, -1.1, h + 1.2, h + 3.6, trim, { shape: 1, rh: 2.2, dir: (a.along() + 90) % 360, roof: TILES });
  if (dome) { const [x, z] = a.at(a.L / 2, -W / 2); S.prism(circle(x, z, dome, 20), h, h + 6, wall, { pat: [ARCHED, 1.9, 2.4], from: h + 3.4, ...o }), S.prism(circle(x, z, dome + 0.3, 20), h + 6, h + 6 + dome, TILES, { shape: 5, rh: dome - 0.1, roof: TILES }), cross(S, x, z, h + 5.9 + dome); }
  F.box(m - 1.3, m + 1.3, 0, 0.4, 0, 4, trim), F.box(m - 0.8, m + 0.8, 0.3, 0.46, 0.2, 3.2, 0x4a3022);
  F.box(m - 1.1, m + 1.1, -1.4, -0.6, h, h + 6, wall, { pat: [ARCHED, 1.1, 2], from: h + 3.6, lit: 0 }), F.pediment(m - 1.3, m + 1.3, -1.5, -0.5, h + 6, 0.9, trim), cross(S, ...F.at(m, -1), h + 6.8);
};
/** The mosque of the harbour quarter: a plain hall under a tiled roof, and its minaret. */
function mosque(S, own) {
  const ring = ringOf(own), q = rect(ring), F = S.face([426.2, -2.5], [413.3, -1], mean(ring)), wall = 0xf0e8d4, o = { pat: [ROUGH, 1.1, 0.5], flood: 0.7, lit: 0 };
  S.prism(ring, 0, 7.2, wall, { pat: [ARCHED, 3, 4.6], from: 1.4, flood: 0.55 }), S.prism(grow(ring, 0.13), 0, 0.9, PLINTH), S.prism(grow(q, 0.6), 7.2, 10, 0x6b5444, { shape: 2, rh: 2.6, roof: TILES });
  F.box(1, F.L - 1, 0, 2.8, 0, 4.2, wall, { pat: [ARCADE, 3.5, 4], from: 0, shape: 3, rh: 0.7, dir: (F.along() + 90) % 360, roof: TILES });
  const [x, z] = F.at(-1.4, -2);
  S.prism(circle(x, z, 1.5, 8), 0, 5.4, 0xd8cbb0, o), S.prism(circle(x, z, 1, 14), 5.4, 16.4, 0xf0e8d4, o), S.prism(circle(x, z, 1.65, 14), 16.2, 17.3, 0xe5dcc6, o), S.prism(circle(x, z, 0.8, 14), 17.3, 20.2, 0xf0e8d4, o), S.prism(circle(x, z, 1, 14), 20.2, 23.4, LEAD, { shape: 6, rh: 3.1, roof: LEAD });
  S.block(circle(x, z, 1.5, 8));
}
/** The museum of the ethnography of Thrace, a house of 1899: one floor of bare stone over a cellar, neoclassical trimmings. */
function ethnological(S, own) {
  const ring = ringOf(own), q = rect(ring), F = front(S, ring, 0.95, -0.32), stone = 0xc7b083, h = 7.4;
  S.settle(ring, 0.5);
  S.prism(ring, 0, 2, 0xb9a47c, { pat: [ROUGH, 1, 0.45], lit: 0 }), S.prism(ring, 2, h, stone, { pat: [ROUGH, 1, 0.42], flood: 0.6, lit: 0, roof: ROOF });
  S.prism(grow(ring, 0.12), 1.9, 2.15, 0xefe4cb), S.prism(grow(ring, 0.55), h - 0.3, h + 0.15, 0xefe4cb), S.prism(grow(q, 0.3), h + 0.1, h + 2.6, 0x5d4a3c, { shape: 2, rh: 2.4, roof: TILES });
  for (const E of S.around(ring)) {
    if (E.L < 4) continue;
    for (const [a, b] of [[-0.1, 0.55], [E.L - 0.55, E.L + 0.1]]) E.box(a, b, -0.3, 0.15, 0, h - 0.3, 0xe0cfa8, { pat: [SLABS, 0.55, 0.45] });
    const n = Math.max(1, Math.round((E.L - 1.4) / 2.7)), w = (E.L - 1.4) / n;
    for (let k = 0; k < n; k++) { const u = 0.7 + w * (k + 0.5); E.box(u - 0.8, u + 0.8, -0.1, 0.1, 2.9, 6.3, 0xefe4cb), E.box(u - 0.55, u + 0.55, 0, 0.13, 3.1, 5.9, 0x2c3840, { pat: [GLASS, 1.1, 1.4], lit: 0.7 }), E.box(u - 0.95, u + 0.95, -0.1, 0.26, 6.2, 6.42, 0xefe4cb); }
  }
  const m = F.L / 2;
  F.box(m - 1.5, m + 1.5, 0, 1.5, 0, 2, 0xd9d2c2), F.steps(m - 1.5, m + 1.5, 1.5, 11, 0xd9d2c2, 2 / 11, 0.28), F.box(m - 0.8, m + 0.8, 0.1, 0.2, 2, 5.2, 0x4a3022);
}
/** The archaeological museum: long low boxes of white and rust-red, and a wall of glass. */
function archaeological(S, own) {
  const ring = ringOf(own), F = front(S, ring, 0.94, 0.33), m = F.L / 2, W = 0xf1ede4;
  S.prism(ring, 0, 6.6, W, { pat: [SLABS, 3.2, 1.6], roof: ROOF, lit: 0 }), S.prism(grow(ring, 0.12), 6.4, 7, 0xd8d2c4, { roof: ROOF });
  S.prism(grow(ring, -14), 6.6, 10.6, 0xa8583f, { pat: [SLABS, 2.4, 0.8], roof: ROOF, lit: 0 });
  F.box(m - 15, m + 15, -1, 0.5, 0, 5.8, 0x2f3f49, { pat: [GLASS, 2, 5.6], from: 0.1, lit: 0.9 }), F.box(m - 17, m + 17, -1, 4.5, 5.8, 6.4, W), F.fins(m - 16.4, m + 16.4, 8, 0.3, 4, 4.3, 0, 5.8, 0xd8d8d4);
  F.sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ ΑΛΕΞΑΝΔΡΟΥΠΟΛΗΣ', m, 4.55, 5.85, 0.6, 0x3a3a38, { glow: 0.7 });
}
/** The terminal of Dimokritos airport: glass under a wide pale roof. */
function terminal(S, own) {
  const ring = ringOf(own), F = front(S, ring, 0.96, 0.29), m = F.L / 2;
  S.prism(ring, 0, 7.4, 0xe4e0d5, { pat: [GLASS, 3, 3.7], from: 0, lit: 0.8, roof: ROOF }), S.prism(grow(ring, 1.4), 7.4, 8.4, 0xf4f2ec, { roof: 0xd5d3cc });
  F.box(2, F.L - 2, 1.4, 8, 5, 5.5, 0xf4f2ec), F.fins(4, F.L - 4, 7, 0.4, 7, 7.4, 0, 5, 0xd8d8d4);
  F.sign('ΚΡΑΤΙΚΟΣ ΑΕΡΟΛΙΜΕΝΑΣ ΑΛΕΞΑΝΔΡΟΥΠΟΛΗΣ "ΔΗΜΟΚΡΙΤΟΣ"', m, 1.5, 7.5, 0.8, 0x1c3f6e, { glow: 1 });
}
/** The university hospital: four floors in long wings. */
function hospital(S, own) {
  const [ring, ...holes] = own[0].rings, H = 4, h = 4 * H, F = front(S, ring, -0.99, -0.02);
  S.settle(ring, 0.5);
  S.prism(ring, 0, h, 0xe9e2d2, { pat: [OFFICE, 3.6, H], from: 0.3, roof: ROOF, holes, lit: 0.6 });
  for (let f = 1; f <= 4; f++) S.prism(grow(ring, 0.25), f * H - 0.3, f * H + 0.15, f === 4 ? 0xc98a62 : 0xf6f2e8, { roof: ROOF, holes });
  F.sign('ΠΑΝΕΠΙΣΤΗΜΙΑΚΟ ΝΟΣΟΚΟΜΕΙΟ', F.L / 2, 0.4, h + 0.3, 1.5, 0x1c5f8e, { glow: 1.4 });
}

/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const ALEXANDROUPOLI = [
  ['Φάρος', ['w282628027'], lighthouse],
  ['Άγιος Νικόλαος', ['w462678750'], nicholas],
  ['Λεονταρίδειος', ['w462678753'], leontarideios],
  ['3ο Δημοτικό', ['w986592316'], plain({ wall: 0xf0cf9a, to: [0.15, 0.98] })],
  ['Ζαρίφειος', ['w986592314'], zarifeios],
  ['Δημαρχείο', ['w265427525'], modern({ to: [0.42, 0.9], floors: 3, name: 'ΔΗΜΑΡΧΕΙΟ ΑΛΕΞΑΝΔΡΟΥΠΟΛΗΣ', wall: 0xeadfca })],
  ['Δικαστικό Μέγαρο', ['w463408201'], modern({ to: [0.42, 0.9], floors: 4, name: 'ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ' })],
  ['Νομαρχείο', ['w426146020'], modern({ to: [0.42, 0.9], floors: 5, name: 'ΠΕΡΙΦΕΡΕΙΑΚΗ ΕΝΟΤΗΤΑ ΕΒΡΟΥ', wall: 0xdcd6c8 })],
  ['ΧΙΙ Μεραρχία', ['w992632026'], plain({ wall: 0xeed39c, to: [0.42, 0.9], h: 12.5, floors: 3, land: true, gable: 5 })],
  ['Καπναποθήκη', ['w1557927832'], tobacco],
  ['Παλιό Νοσοκομείο', ['w609667635'], plain({ wall: 0xefdba8, to: [-0.13, 0.99], h: 10.6, gable: 4.4 })],
  ['Άγιος Ιωσήφ', ['w987100431'], joseph],
  ['Αρμένικη Εκκλησία', ['w987100430'], chapel({ wall: 0xe6d5b2, to: [0.36, -0.93] })],
  ['Άγιος Ελευθέριος', ['w280535004'], chapel({ wall: 0xeadfc4, h: 7.6, to: [-1, 0], dome: 3.6 })],
  ['Άγιος Εύπλους', ['w463097720'], chapel({ wall: 0xf7f5ee, h: 4.6, to: [-0.6, 0.8], dome: 1.9 })],
  ['Τζαμί', ['w742761903'], mosque],
  ['Εθνολογικό Μουσείο Θράκης', ['w9716641411426'], ethnological],
  ['Αρχαιολογικό Μουσείο', ['w602573625'], archaeological],
  ['Σταθμός', ['w463131310'], station],
  ['Τελωνείο', ['w463097723'], modern({ to: [-0.6, -0.8], floors: 2, name: 'ΤΕΛΩΝΕΙΟ', wall: 0xf2ecdc })],
  ['Αποθήκες λιμένος', ['w788251047'], store({ wall: 0xd9d2c0, roof: SHEET, h: 8, pat: [SLABS, 3.2, 1.2] })],
  ...['w788251048', 'w788251049', 'w788251050', 'w788251052', 'w788251053'].map((id, k) => ['Αποθήκες λιμένος', [id], store({ wall: [0xd8c39c, 0xe0cba2, 0xd3bd94][k % 3] })]),
  ['Αποθήκη', ['w788251055'], store({ wall: 0xd5cfc0, roof: SHEET, h: 9, pat: [SLABS, 3.2, 1.2] })],
  ['Σιλό', ['w992987445'], silos()],
  ['Σιλό', ['w1441488039'], store({ wall: 0xcfc9ba, roof: SHEET, h: 10, pat: [SLABS, 3.2, 1.2], step: 14 })],
  ['Νοσοκομείο', ['w398728196'], hospital],
  ['Αεροδρόμιο', ['w228240687'], terminal],
];
