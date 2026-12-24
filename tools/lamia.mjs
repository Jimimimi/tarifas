// The buildings one knows Lamia by. Same table and same words as in famous.mjs, which adds these for that city.
import { archway, balcony, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, GLASS, MARBLE, NEO, PUNCHED, ROUGH, SHUTTERS, SLABS, TILES, WHITE, circle, doorway, grow, palace, range, rect, wing } from './site.mjs';

const LEAD = 0x8b9294, PALE = 0xe9e4d8, RUBBLE = 0xb9ab92, CREAM = 0xf0e0bd, ROOF = 0xb4aca0;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);

/** A dome on its drum, with a cross. */
function dome(S, [x, z], r, y0, y1, wall, { roof = LEAD, n = 24, bay = 2.2, rise = r * 0.95, tall = 2 } = {}) {
  S.prism(circle(x, z, r, n), y0, y1, wall, { pat: [ARCHED, bay, y1 - y0 - 0.9], from: y0 + 0.5, flood: 0.6, lit: 0.3 }), S.prism(circle(x, z, r + 0.35, n), y1 - 0.25, y1 + 0.2, WHITE, { flood: 0.6 });
  S.prism(circle(x, z, r + 0.1, n), y1 + 0.2, y1 + 0.2 + rise, roof, { shape: 5, rh: rise - 0.05, roof, flood: 0.5 });
  const [F, t] = [S.face([x - 1, z], [x + 1, z], [x, z + 3]), y1 + rise];
  F.box(0.92, 1.08, -0.08, 0.08, t, t + tall, 0xd2b04c, { flood: 1 }), F.box(0.55, 1.45, -0.06, 0.06, t + tall * 0.6, t + tall * 0.6 + 0.16, 0xd2b04c, { flood: 1 });
}
/** A clock: a pale disc of slabs, its hands at ten past ten. */
function clock(F, u, y, r, v = 0.1) {
  for (const [k, w, col] of [[r, 0, 0x4a4238], [r * 0.88, 0.05, 0xfaf6ea]]) for (const [a, b] of [[1, 0.42], [0.9, 0.7], [0.7, 0.9], [0.42, 1]]) F.box(u - k * a, u + k * a, v - 0.1, v + w, y - k * b, y + k * b, col, { flood: 1 });
  for (const [a, l] of [[-0.95, 0.5], [1.0, 0.72]]) F.beam(u, y, u + Math.sin(a) * r * l, y + Math.cos(a) * r * l, r * 0.1, v + 0.05, v + 0.09, 0x2a2622);
}

/** The cathedral of the Annunciation, on Eleftherias: a basilica of three aisles with a dome, two bell towers, one with the clock, all of it faced with marble. */
function cathedral(S) {
  const c = [-126, -288], F = S.face([-145.3, -294.4], [-142.8, -276], c), D = 35, m = F.L / 2, o = { flood: 0.65, lit: 0.35 };
  S.settle([F.at(m, 1), F.at(0, 0), F.at(F.L, 0)], 0.5);
  const low = 8.6, high = 13.6, v = -D * 0.62;
  F.box(0, F.L, -D, 0, 0, low, PALE, { pat: [ARCHED, 3.4, 6], from: 1.6, roof: TILES, ...o }), F.box(-0.2, F.L + 0.2, -D - 0.2, 0.2, 0, 1.2, 0xc9c2b2), F.box(-0.35, F.L + 0.35, -D - 0.35, 0.35, low - 0.4, low + 0.1, WHITE, { roof: TILES, ...o });
  for (const [a, b, dir] of [[0, m - 5, 180], [m + 5, F.L, 0]]) F.box(a, b, -D, 0, low, low + 1.9, PALE, { shape: 3, rh: 1.8, dir: (F.along() + dir) % 360, roof: TILES });
  F.box(m - 5, m + 5, -D, 0, low, high, PALE, { pat: [ARCHED, 2.9, 3], from: low + 1.7, ...o }), F.box(m - 5.5, m + 5.5, -D - 0.4, 0.2, high, high + 2.8, WHITE, { shape: 1, rh: 2.6, dir: F.along(), roof: TILES, ...o });
  // the arms of the cross, as wide as the map has them, and the dome over the middle
  F.box(-2.2, F.L + 2.2, v - 5, v + 5, 0, high - 0.6, PALE, { pat: [ARCHED, 3.2, 8.4], from: 3, ...o }), F.box(-2.7, F.L + 2.7, v - 5.5, v + 5.5, high - 0.6, high + 2.2, WHITE, { shape: 1, rh: 2.6, dir: (F.along() + 90) % 360, roof: TILES, ...o });
  F.box(m - 5.4, m + 5.4, v - 5.4, v + 5.4, high - 1, high + 3, PALE, { roof: LEAD, ...o }), dome(S, F.at(m, v), 4.7, high + 3, high + 7.4, PALE);
  // the sanctuary, round, to the east
  S.prism(circle(...F.at(m, -D), 4.1, 20), 0, 9.6, PALE, { pat: [ARCHED, 2.4, 5.6], from: 3, ...o }), S.prism(circle(...F.at(m, -D), 4.5, 20), 9.6, 12, TILES, { shape: 6, rh: 2.3, roof: TILES });
  // the front to the west: a gable over three doors, and the towers
  F.box(m - 5.4, m + 5.4, -0.4, 0.5, 0, high, PALE, { pat: [SLABS, 1.9, 0.75], ...o }), F.pediment(m - 5.9, m + 5.9, -1, 0.9, high, 2.9, WHITE, PALE);
  portal(F, m, 0.5), pane(F, m, 4.2, 7.4, 12, ARCHED, PALE, { v: 0.55, flood: 0.7, lit: 0.7 });
  for (const s of [-1, 1]) {
    const u = m + s * (m - 1.6), t = F.quad(u - 2.6, u + 2.6, -4.4, 0.8), [x, z] = F.at(u, -1.8);
    S.prism(t, 0, 22, PALE, { pat: [SLABS, 1.7, 0.75], ...o }), S.prism(grow(t, 0.2), 0, 1.3, 0xc9c2b2);
    for (const y of [low - 0.3, 14, 18, 21.8]) S.prism(grow(t, 0.32), y, y + 0.42, WHITE, o);
    for (const E of S.faces(t)) pane(E, E.L / 2, 2.5, 18.7, 21.4, ARCHED, PALE, { v: 0.06, flood: 0.8, lit: 0.2 }), E.box(E.L / 2 - 1.1, E.L / 2 + 1.1, -0.3, 0.04, 14.7, 17.5, PALE, { pat: [ARCHED, 1.1, 2.8], from: 14.7, lit: 0.1 });
    pane(F, u, 2, 2.6, 6.8, ARCHED, PALE, { v: 0.86, flood: 0.7, lit: 0.4 });
    if (s > 0) clock(F, u, 11.6, 1.25, 0.86);
    dome(S, [x, z], 1.95, 22.2, 24, PALE, { n: 12, bay: 1, rise: 2.2, tall: 1.6 });
  }
  F.steps(m - 6.5, m + 6.5, 0.8, 5, 0xddd6c6);
}
function portal(F, u, v) {
  F.columns(range(u - 4.2, u + 4.2, 4), v + 1.7, 0.32, 0.8, 5.6, MARBLE), F.box(u - 4.9, u + 4.9, v, v + 2.3, 5.6, 6.3, WHITE, { flood: 0.8 }), F.box(u - 4.9, u + 4.9, v, v + 2.3, 0, 0.8, 0xddd6c6);
  for (const k of [-1, 0, 1]) pane(F, u + k * 2.8, 1.9, 0.9, 4.9, ARCHED, 0x5a3d28, { v: v + 0.05, lit: 0.3 });
}

/** The seat of the Region of Central Greece, next to it: three floors, marble all over, tall pilasters along the front. */
function region(S, own) {
  const ring = own[0].rings[0], c = mean(ring), h = 14.4, F = S.face([-156.5, -304], [-152.4, -272.7], c), B = S.face([-173.1, -270], [-152.4, -272.7], c);
  S.settle([F.at(F.L / 2, 1), B.at(B.L / 2, 1)], 0.5);
  palace(S, ring, { h, floors: 3, wall: 0xeae5d9, bay: 3.5, base: 1.2, cornice: 0.8, roof: ROOF, flood: 0.6 });
  for (const E of S.around(ring)) if (E.L > 12) { const n = Math.round(E.L / 3.5); E.fins(E.L / n, E.L - E.L / n, n - 2, 0.55, 0, 0.32, 5.5, h - 0.7, WHITE, { flood: 0.7 }); }
  portico(B), balcony(B, B.L / 2 - 3.2, B.L / 2 + 3.2, 5.7, { stone: true, out: 2.4, col: WHITE });
  flag(B, B.L / 2 - 1, 2.1, 6.6, 'gr', 4.4), flag(B, B.L / 2 + 1, 2.1, 6.6, 'eu', 4.4);
  B.box(B.L / 2 - 6.4, B.L / 2 + 6.4, -0.6, 0.35, h + 0.1, h + 1.9, WHITE, { flood: 0.7 }), B.sign('ΠΕΡΙΦΕΡΕΙΑ ΣΤΕΡΕΑΣ ΕΛΛΑΔΑΣ', B.L / 2, 0.4, h + 1, 0.62, 0x5a4c36, { glow: 0.6, serif: 1 });
}
function portico(F) {
  const m = F.L / 2;
  F.box(m - 3.4, m + 3.4, 0, 2.4, 0, 1.2, 0xddd6c6), F.columns([m - 2.9, m - 1.2, m + 1.2, m + 2.9], 2, 0.3, 1.2, 5.5, MARBLE), F.box(m - 1, m + 1, 0, 0.1, 1.2, 4.6, 0x4a3324), F.steps(m - 3.4, m + 3.4, 2.4, 5, 0xddd6c6, 0.22);
}

/** The Bank of Greece on Diakou, 1927, listed: two high floors, rusticated below, columns at the door. */
function bank(S) {
  const q = [[-214.9, 6.5], [-232.2, 8.9], [-234.5, -7.3], [-217.1, -9.7]], F = S.face(q[3], q[0], mean(q)), m = F.L / 2;
  S.settle([F.at(m, 1)], 0.5);
  palace(S, q, { h: 11.4, floors: 2, wall: 0xe8d9b6, bay: 3.2, base: 1.1, cornice: 0.9 });
  S.prism(grow(q, 0.07), 1.1, 6, 0xdccfae, { pat: [SLABS, 1.5, 0.6] });
  for (const E of S.faces(q)) for (let k = 0, n = Math.round(E.L / 3.2); k < n; k++) pane(E, (E.L * (k + 0.5)) / n, 1.9, 1.9, 5.1, ARCHED, 0xdccfae, { v: 0.12, lit: 0.5 });
  F.columns([m - 2.1, m + 2.1], 1.2, 0.36, 1.1, 5.8, MARBLE), F.box(m - 2.8, m + 2.8, 0, 1.9, 5.8, 6.5, WHITE), F.box(m - 1.2, m + 1.2, 0, 0.2, 1.1, 4.9, 0x3a2c20), F.steps(m - 2.8, m + 2.8, 0.2, 6, 0xddd6c6, 0.18);
  F.sign('ΤΡΑΠΕΖΑ ΤΗΣ ΕΛΛΑΔΟΣ', m, 0.25, 9.95, 0.55, 0x4a4030, { glow: 0.7, serif: 1 });
}

/** The law courts, listed: a long house with a middle that stands forward, and four columns before the door. */
function courts(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xead3a0, F = S.face([102.2, 7.3], [89.3, 9.3], c), G = S.face([103.1, 13.2], [116.9, 11.1], c), m = G.L / 2;
  S.settle([F.at(3, 2), G.at(m, 1)], 0.4);
  palace(S, ring, { h: 12.6, floors: 2, wall, bay: 3.3, base: 1.6, cornice: 0.8 });
  G.box(0.4, G.L - 0.4, 0, 3, 0, 1.6, 0xddd6c6), G.columns(range(1.4, G.L - 1.4, 4), 2.4, 0.46, 1.6, 10.6, MARBLE), G.box(0, G.L, 0, 3.2, 10.6, 12.3, WHITE, { flood: 0.8 }), G.pediment(-0.4, G.L + 0.4, -1, 3.5, 12.3, 2.9, WHITE, wall);
  G.box(m - 1.3, m + 1.3, 0, 0.1, 1.6, 6, 0x4a3324), G.steps(0.4, G.L - 0.4, 3, 7, 0xddd6c6, 0.22), G.sign('ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ', m, 3.25, 11.5, 0.7, 0x4a4030, { glow: 0.7, serif: 1 }), flag(G, m, 1.6, 15);
}

/** The old boys' gymnasium on Ypsilantou: built of stone, arched windows, a gable with a clock, a tiled roof. */
function gymnasium(S, own) {
  const ring = own[0].rings[0], c = mean(ring), stone = 0xc6b18d, o = { flood: 0.55, lit: 0.35 }, q = rect(ring), h = 10.4;
  const faces = S.faces(q), F = faces.filter((E) => E.L > 25).reduce((a, E) => (E.n[0] > a.n[0] ? E : a)), m = F.L / 2;
  S.settle([F.at(m, 1), F.at(2, 1), F.at(F.L - 2, 1)], 0.5);
  S.prism(ring, 0, h, stone, { pat: [ROUGH, 1.1, 0.5], roof: TILES, ...o }), S.prism(grow(ring, 0.15), 0, 1.2, RUBBLE), S.prism(grow(ring, 0.6), h - 0.4, h, 0xe6dac0, { roof: TILES });
  S.prism(grow(q, -1.2), h, h + 3.4, 0x5d4a3c, { shape: 2, rh: 3.3, roof: TILES });
  for (const E of S.around(ring)) if (E.L > 5) for (let k = 0, n = Math.round(E.L / 3.3); k < n; k++) for (const y of [1.9, 6.1]) {
    const u = (E.L * (k + 0.5)) / n;
    E.box(u - 1.15, u + 1.15, -0.1, 0.09, y - 0.2, y + 3.5, 0xe6dac0), pane(E, u, 1.9, y, y + 3.2, ARCHED, stone, { v: 0.1, lit: 0.4 });
  }
  F.box(m - 4.6, m + 4.6, -3, 0.7, 0, 11.2, stone, { pat: [ROUGH, 1.1, 0.5], ...o }), F.pediment(m - 5.1, m + 5.1, -5, 1.1, 11.2, 3.2, 0xe6dac0, stone), clock(F, m, 12.5, 0.75, 1.2);
  for (const k of [-1, 0, 1]) for (const y of [1.9, 6.1]) if (k || y > 2) F.box(m + k * 2.9 - 1.15, m + k * 2.9 + 1.15, 0, 0.78, y - 0.2, y + 3.5, 0xe6dac0), pane(F, m + k * 2.9, 1.9, y, y + 3.2, ARCHED, stone, { v: 0.8, lit: 0.4 });
  F.box(m - 1.2, m + 1.2, 0, 0.85, 0.7, 4.9, 0x34302c), F.steps(m - 2, m + 2, 0.7, 5, 0xd9d2c2);
}

/** Old houses of merchants: plaster, shutters, a marble balcony over the door, tiles. */
const mansion = (wall, front, { trim = WHITE, h = 9.6, gable = 0 } = {}) => (S, own) => {
  const ring = own[0].rings[0], q = rect(ring), H = (h - 1) / 2, F = S.face(...front, mean(ring)), m = F.L / 2;
  S.settle([F.at(m, 1)], 0.5);
  S.prism(grow(ring, 0.12), 0, 1, 0xb8b1a2), S.prism(ring, 1, h, wall, { pat: [SHUTTERS, 2.9, H], from: 1, flood: 0.5, roof: TILES }), S.prism(grow(ring, 0.12), 1 + H - 0.16, 1 + H + 0.12, trim), S.prism(grow(ring, 0.6), h - 0.4, h + 0.1, trim);
  S.prism(grow(q, 0.3), h + 0.1, h + 2.9, 0x5d4a3c, { shape: 2, rh: 2.7, roof: TILES });
  for (const E of S.around(ring)) if (E.L > 4) for (const [a, b] of [[-0.1, 0.55], [E.L - 0.55, E.L + 0.1]]) E.box(a, b, -0.4, 0.14, 1, h - 0.4, trim);
  F.box(m - 0.95, m + 0.95, 0, 0.14, 0.6, 3.9, trim), F.box(m - 0.7, m + 0.7, 0, 0.18, 0.6, 3.6, 0x5a3a26), balcony(F, m - 1.9, m + 1.9, 1 + H + 0.05, { out: 1.1, col: MARBLE }), F.steps(m - 1.2, m + 1.2, 0.1, 4, 0xddd6c6);
  if (gable) F.pediment(m - 3, m + 3, -2, 0.4, h, 2, trim, wall);
};

/** Agios Loukas on its hill: a cross in a square under a dome, stone and brick, tiled roofs. q: west front first, then round. */
function loukas(S) {
  const q = [[-603.2, -241.3], [-590.2, -228.8], [-572.6, -248.7], [-585.7, -261]], wall = 0xd9bf98, F = S.face(q[0], q[1], mean(q)), D = 26.6, m = F.L / 2, o = { flood: 0.65, lit: 0.35 }, v = -D * 0.55;
  S.settle(q, 0.6);
  S.prism(q, 0, 7.6, wall, { pat: [ARCHED, 3, 4.6], from: 2, roof: TILES, ...o }), S.prism(grow(q, 0.2), 0, 1.1, RUBBLE), S.prism(grow(q, 0.5), 7.4, 7.8, 0xa8583a, { roof: TILES });
  for (let y = 1.8; y < 7.2; y += 1.3) S.prism(grow(q, 0.05), y, y + 0.22, 0xb06a4a);
  F.box(m - 4, m + 4, -D, 0, 7.6, 13.4, wall, { pat: [ARCHED, 2.6, 3], from: 8, shape: 1, rh: 2.6, dir: F.along(), roof: TILES, ...o }), F.box(0, F.L, v - 4, v + 4, 7.6, 13.4, wall, { pat: [ARCHED, 2.6, 3], from: 8, shape: 1, rh: 2.6, dir: (F.along() + 90) % 360, roof: TILES, ...o });
  F.box(m - 4.2, m + 4.2, v - 4.2, v + 4.2, 11, 13.8, wall, { roof: TILES, ...o }), dome(S, F.at(m, v), 3.8, 13.8, 17.6, wall, { roof: TILES, n: 16, bay: 1.5, rise: 2.6 });
  for (const [a, b] of [[3, -D + 4], [F.L - 3, -D + 4], [3, -5], [F.L - 3, -5]]) dome(S, F.at(a, b), 1.7, 7.6, 10.2, wall, { roof: TILES, n: 12, bay: 0.9, rise: 1.3, tall: 0.9 });
  S.prism(circle(...F.at(m, -D), 3.4, 16), 0, 9, wall, { pat: [ARCHED, 1.8, 4], from: 3, ...o }), S.prism(circle(...F.at(m, -D), 3.8, 16), 9, 10.8, TILES, { shape: 6, rh: 1.7, roof: TILES });
  F.box(1.5, F.L - 1.5, 0, 3.2, 0, 4.8, wall, { pat: [ARCADE, 3, 4.6], from: 0, shape: 3, rh: 0.9, dir: (F.along() + 90) % 360, roof: TILES, lit: 0.6 });
}
/** The chapel at the end of the steps from Diakou, 1910. */
function chapel(S) {
  const q = [[-519.5, -53.4], [-518.1, -46.2], [-506.2, -48.7], [-507.7, -55.8]], F = S.face(q[0], q[1], mean(q)), m = F.L / 2;
  S.settle(q, 0.6);
  S.prism(q, 0, 4.6, 0xf2ecdd, { pat: [ARCHED, 3, 3], from: 1, flood: 0.7, lit: 0.3 }), S.prism(grow(q, 0.1), 0, 0.7, RUBBLE), S.prism(grow(q, 0.45), 4.6, 7, 0xe6dcc6, { shape: 1, rh: 2.3, dir: F.along(), roof: TILES });
  S.prism(circle(...F.at(m, -F.S.face(q[1], q[2], mean(q)).L), 2, 14), 0, 4, 0xf2ecdd, { flood: 0.7 }), F.box(m - 0.8, m + 0.8, 0, 0.1, 0.3, 2.9, 0x5a3a26);
  for (const s of [-0.75, 0.75]) F.box(m + s - 0.22, m + s + 0.22, -0.7, 0, 6, 8.6, 0xf2ecdd); // the bell
  F.box(m - 1.2, m + 1.2, -0.8, 0.1, 8.6, 9.6, TILES, { shape: 1, rh: 0.9, dir: F.along(), roof: TILES }), S.prism(circle(...F.at(m, -0.35), 0.32, 10), 7.4, 8.2, 0x6d5a34);
}

/** What King Otto's soldiers lived in, up in the castle; the archaeological museum since 1994: two long floors of stone, a tiled roof, one window after the other. */
function barracks(S, own) {
  const q = [[127.1, -577.1], [140.9, -578.2], [145.9, -514.6], [132.1, -513.5]], wall = 0xe0c08c, h = 9.4;
  S.settle(q, 0.6);
  S.prism(q, 0, h, wall, { pat: [PUNCHED, 3.5, 4.2], from: 0.8, flood: 0.7, lit: 0.3 }), S.prism(grow(q, 0.15), 0, 0.8, RUBBLE), S.prism(grow(q, 0.1), 4.8, 5.1, 0xefe0c0), S.prism(grow(q, 0.55), h - 0.3, h + 0.1, 0xefe0c0);
  S.prism(grow(q, 0.7), h + 0.1, h + 3.4, 0x5d4a3c, { shape: 2, rh: 3.2, roof: TILES });
  for (const F of S.faces(q)) {
    for (const [a, b] of [[-0.12, 0.8], [F.L - 0.8, F.L + 0.12]]) F.box(a, b, -0.4, 0.14, 0.8, h - 0.3, 0xcbb48c, { pat: [ROUGH, 1, 0.5] });
    if (F.L > 40 && F.n[0] > 0) doorway(F, F.L / 2, { w: 3.6, h: 4.4, door: 0x5a3a26, trim: 0xefe0c0, steps: 3 });
  }
  void own;
}
/** A gate of the castle: two stumps of tower and an arch between them. a, b: where the wall ends on both sides; out: a place in front of it. */
const gate = (a, b, inner, { top = 8.6, r = 1.6 } = {}) => (S) => {
  const F = S.face(a, b, inner), m = F.L / 2, o = { pat: [ROUGH, 1, 0.45], flood: 0.6, lit: 0 };
  S.settle([F.at(m, 2), F.at(m, -2)], 0.5);
  for (const [u0, u1] of [[-1.4, m - r], [m + r, F.L + 1.4]]) F.box(u0, u1, -1.6, 1.3, -1.5, top, RUBBLE, o), F.S.block(F.quad(u0, u1, -1.6, 1.3));
  archway(F, m, r, -1.6, 1.3, 2.7, top, RUBBLE, { n: 10, ring: 0.5, o }), F.fins(-0.8, F.L + 0.8, Math.max(3, Math.round(F.L / 1.9)), 0.95, 0.5, 1.3, top, top + 1.2, RUBBLE, o);
  for (const s of [-1, 1]) F.box(m + s * r - (s < 0 ? 0 : 0.12), m + s * r + (s < 0 ? 0.12 : 0), -1.5, 0.2, 0.1, 3, 0x3b2f26); // its iron leaves, open
};

/** The station of the town line, 1909: two floors, stone corners, a wide eave over the platform. */
function station(S, own) {
  const q = [[109.7, 384.7], [109.5, 373.9], [74.5, 374.5], [74.7, 385.4]], F = S.face(q[1], q[2], mean(q)), B = S.face(q[3], q[0], mean(q)), wall = 0xe9c98e, m = F.L / 2;
  wing(S, q, { h: 8.8, floors: 2, wall, bay: 3.2, base: 0.7, roof: 2.8 });
  for (const E of [F, B]) E.box(-2, E.L + 2, 0, 3.6, 4.2, 4.5, 0x6f4a34, { roof: TILES }), E.columns(range(0, E.L, 8), 3.2, 0.13, 0, 4.2, 0x3c4a3e, 8);
  F.sign('ΛΑΜΙΑ', m, 0.1, 5.15, 0.8, 0x2a3c5c, { glow: 0.8 }), B.sign('ΛΑΜΙΑ', m, 0.1, 5.15, 0.8, 0x2a3c5c, { glow: 0.8 });
  void own;
}
/** The municipal theatre, 1957. */
function theatre(S, own) {
  const ring = own[0].rings[0], c = mean(ring), F = S.face([-140, -508.7], [-184.4, -518.5], c), W = 0xe6ddc8, long = S.around(ring).filter((E) => E.L > 10);
  S.settle(ring, 0.6);
  S.prism(ring, 0, 9.6, W, { pat: [SLABS, 2.4, 1.2], roof: ROOF, flood: 0.5 }), S.prism(grow(ring, 0.4), 9.4, 10.1, WHITE, { roof: ROOF }), S.prism(grow(rect(ring), -7), 10, 15, W, { roof: ROOF, pat: [SLABS, 2.4, 1.2] });
  const E = long.reduce((a, f) => (f.n[1] > a.n[1] ? f : a));
  for (const K of long) if (K.n[1] > 0.3) K.box(1, K.L - 1, -0.2, 0.12, 0.4, 8, 0x2c3840, { pat: [GLASS, 2, 3.8], lit: 0.9 }), K.fins(1, K.L - 1, Math.round(K.L / 3.6), 0.4, 0, 0.8, 0, 9.4, WHITE);
  E.sign('ΔΗΜΟΤΙΚΟ ΘΕΑΤΡΟ ΛΑΜΙΑΣ', E.L / 2, 0.85, 8.8, 0.62, 0x6a2d28, { glow: 0.9 });
  void F;
}

/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const LAMIA = [
  ['Μητρόπολη', ['w379982682'], cathedral],
  ['Μέγαρο Περιφέρειας', ['w379969002'], region],
  ['Τράπεζα της Ελλάδος', ['w380015136'], bank],
  ['Δικαστικό Μέγαρο', ['w235506421'], courts],
  ['Γυμνάσιο Αρρένων', ['w628990307'], gymnasium],
  ['Αρχοντικό Χατζηχρήστου', ['w1312883788'], mansion(0xe4b48c, [[-186.4, -221.7], [-170.5, -223.7]], { gable: 1 })],
  ['Οικία Κατσούδη', ['w1312895012'], mansion(CREAM, [[-206.7, -298.8], [-205.4, -285.5]])],
  ['Άγιος Λουκάς', ['w380010126'], loukas],
  ['Εκκλησάκι Αγίου Λουκά', ['w380259078'], chapel],
  ['Στρατώνες', ['w281037225'], barracks],
  ['Πύλη του Κάστρου', [], gate([226.1, -506.4], [223.1, -501.4], [150, -530]), [[221, -499], [227, -507], [224, -509], [218, -501]]],
  ['Πύλη προς βορρά', [], gate([149.6, -597.4], [151.4, -591.5], [130, -590]), [[148, -598], [152, -591], [155, -592], [151, -599]]],
  ['Σιδηροδρομικός Σταθμός', ['w379983189'], station],
  ['Δημοτικό Θέατρο', ['w379968582'], theatre],
];
