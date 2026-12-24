// The buildings one knows Katerini by. Same table and same words as in famous.mjs, which adds these for that city.
import { balcony, flag, pane } from './centre.mjs';
import { ARCHED, CONCRETE, GLASS, NEO, OFFICE, PUNCHED, ROUGH, TILES, WHITE, circle, doorway, grow, range, rect, wing } from './site.mjs';

const LEAD = 0x8d9190, ROOF = 0xb4aca0, PLINTH = 0xb8b1a2, IRON = 0x24282a;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const longest = (S, ring) => S.around(ring).reduce((a, f) => (f.L > a.L ? f : a));

/** A church in the shape of a cross with a dome over the middle, as they were built from 1950 to 1990. q: its corners from the left of the front, seen from the street, round by the right. */
function crossed(S, q, { wall, trim = WHITE, low = 8, high = 13.6, r = 5, dome = LEAD, towers = 0 }) {
  const F = S.face(q[0], q[1], mean(q)), D = S.face(q[1], q[2], mean(q)).L, m = F.L / 2, v = -D * 0.56, o = { flood: 0.65, lit: 0.3 }, [x, z] = F.at(m, v), way = F.along();
  S.prism(grow(q, 0.14), 0, 1.1, PLINTH), S.prism(q, 0, low, wall, { pat: [ARCHED, 3.2, low - 2], from: 1.8, roof: TILES, ...o });
  S.prism(grow(q, 0.35), low - 0.35, low + 0.1, trim, { roof: TILES });
  // the arms of the cross
  F.box(m - r - 0.6, m + r + 0.6, -D + 0.6, 0.35, 0, high, wall, { pat: [ARCHED, 3, 5], from: low + 0.4, shape: 1, rh: 2.6, dir: way, roof: TILES, ...o });
  F.box(-0.3, F.L + 0.3, v - r - 0.6, v + r + 0.6, 0, high, wall, { pat: [ARCHED, 3, 5], from: low + 0.4, shape: 1, rh: 2.6, dir: (way + 90) % 360, roof: TILES, ...o });
  S.prism(circle(x, z, r, 24), high - 2.6, high + 4, wall, { pat: [ARCHED, (r * 6.2832) / 12, 3.8], from: high - 0.4, ...o });
  S.prism(circle(x, z, r + 0.35, 24), high + 3.8, high + 4.25, trim), S.prism(circle(x, z, r + 0.15, 24), high + 4.2, high + 4.2 + r * 0.92, dome, { shape: 5, rh: r * 0.9, roof: dome, flood: 0.7 });
  const top = high + 4.1 + r * 0.92;
  S.prism(circle(x, z, 0.09, 6), top, top + 1.7, 0xc9a640), F.box(m - 0.5, m + 0.5, v - 0.06, v + 0.06, top + 1, top + 1.16, 0xc9a640);
  // the apse, and the front with its three doors
  const [ax, az] = F.at(m, -D);
  S.prism(circle(ax, az, r * 0.72, 18), 0, low + 1.4, wall, { pat: [ARCHED, 2.4, 4], from: 3, ...o }), S.prism(circle(ax, az, r * 0.78, 18), low + 1.4, low + 3.4, TILES, { shape: 6, rh: 1.9, roof: TILES });
  F.box(m - r - 0.6, m + r + 0.6, 0.3, 3.3, 4.7, 5.2, trim), F.box(m - r - 1, m + r + 1, 0, 4.2, 0, 0.45, 0xd9d2c2), F.steps(m - r - 1, m + r + 1, 4.2, 3, 0xd9d2c2);
  F.columns(range(m - r, m + r, 4), 2.9, 0.22, 0.45, 4.7, trim, 10);
  for (const u of [-1, 0, 1]) F.box(m + u * r * 0.62 - 0.85, m + u * r * 0.62 + 0.85, 0.3, 0.42, 0.45, 3.5, 0x4a3324);
  F.box(m - r - 0.6, m + r + 0.6, 0.3, 0.4, 5.2, high, wall, { flood: 0.65, shape: 1, rh: 2.6, dir: way, roof: wall }), F.box(m - 2.1, m + 2.1, 0.3, 0.44, low - 1.5, low - 1.2, trim);
  pane(F, m, 3.4, low - 1.2, low + 3.4, ARCHED, wall, { v: 0.42, flood: 0.8, lit: 0.6 });
  if (towers) for (const u of [2.3, F.L - 2.3]) {
    const t = F.quad(u - 2.2, u + 2.2, -4, 0.5);
    S.prism(t, 0, towers, wall, { pat: [ARCHED, 2.2, 4], from: towers - 4.6, ...o });
    for (const h of [low, towers - 4.8, towers - 0.3]) S.prism(grow(t, 0.25), h, h + 0.35, trim);
    S.prism(grow(t, 0.3), towers, towers + 2.6, dome, { shape: 6, rh: 2.5, roof: TILES });
    S.prism(circle(...F.at(u, -1.75), 0.07, 6), towers + 2.5, towers + 3.8, 0xc9a640);
  }
}
/** The cathedral of the Ascension, begun in 1978. */
const ascension = (S) => crossed(S, [[98.3, 71.2], [90.1, 95.2], [127.2, 107.8], [135.4, 83.9]], { wall: 0xf0e2c4, low: 9, high: 15.4, r: 5.8, towers: 20.5 });
const trinity = (S) => crossed(S, [[-611.7, 97], [-611.7, 127], [-581.6, 127], [-581.6, 97]], { wall: 0xeedfc2, low: 7.6, high: 12.6, r: 5, dome: TILES });

/** The town school of 1905: one tall floor over a half cellar, the same on both sides of its door. */
function school(S, own) {
  const q = rect(own[0].rings[0]), F = S.faces(q).filter((f) => f.L > 18).sort((a, b) => b.n[1] - a.n[1])[1];
  wing(S, q, { h: 7.8, floors: 1, wall: 0xe9c98c, base: 1.9, bay: 2.9, roof: 3.2 });
  doorway(F, F.L / 2, { w: 3.6, h: 6.4, steps: 9 });
}
/** The house of a tobacco merchant, 1908, since then of the Nine Muses: two floors over a half cellar, and a tower on its south-western corner. */
function muses(S, own) {
  const ring = own[0].rings[0], wall = 0xe8d3a8, trim = 0xf6f1e4, base = 1.7, h = 10.3, H = (h - base) / 2, q = rect(ring);
  S.prism(grow(ring, 0.12), 0, base, PLINTH), S.prism(ring, base, h, wall, { pat: [NEO, 2.5, H], from: base, flood: 0.6, roof: ROOF });
  S.prism(grow(ring, 0.14), base + H - 0.16, base + H + 0.14, trim), S.prism(grow(ring, 0.55), h - 0.35, h + 0.15, trim, { roof: ROOF });
  S.prism(grow(q, 0.35), h + 0.1, h + 3.3, 0x5d4a3c, { shape: 2, rh: 3, roof: TILES });
  const [x, z] = [120.4, 185.2], t = [[x - 2, z - 0.4], [x + 0.4, z - 2], [x + 2.2, z + 0.4], [x - 0.2, z + 2.2]];
  S.prism(t, 0, h + 3.4, wall, { pat: [ARCHED, 1.5, H], from: base, flood: 0.6 }), S.prism(grow(t, 0.3), h + 3.2, h + 3.65, trim);
  S.prism(grow(t, 0.35), h + 3.6, h + 7.8, 0x6b5148, { shape: 6, rh: 4.1, roof: 0x6b5148 }), S.prism(circle(x + 0.1, z, 0.06, 6), h + 7.6, h + 9.2, IRON);
  const F = longest(S, ring);
  balcony(F, F.L / 2 - 1.5, F.L / 2 + 1.5, base + H), F.box(F.L / 2 - 0.7, F.L / 2 + 0.7, 0, 0.1, base * 0.5, base + 2.8, 0x4a3324);
}
function tsouplis(S, own) {
  const q = rect(own[0].rings[0]);
  wing(S, q, { h: 9.6, floors: 2, wall: 0xdba98c, base: 1, bay: 2.6, roof: 2.8 });
  const F = S.faces(q).sort((a, b) => b.n[1] - a.n[1])[0];
  balcony(F, F.L / 2 - 1.6, F.L / 2 + 1.6, 5.3), F.box(F.L / 2 - 0.8, F.L / 2 + 0.8, 0, 0.12, 0.3, 3.8, 0x3f2d20);
  for (const u of [F.L / 2 - 1.3, F.L / 2 + 1.3]) F.box(u - 0.17, u + 0.17, 0, 0.3, 4.6, 5.15, WHITE); // the two heads that carry the balcony
}
/** The tobacco store of the fifties: three floors of small windows on a high ground floor. */
function store(S, own) {
  const ring = own[0].rings[0], wall = 0xd9c6a2, H = 3.7;
  S.prism(grow(ring, 0.1), 0, 4.6, 0xcbbb9c, { pat: [GLASS, 3.4, 4.2], from: 0.3, lit: 0.6 });
  S.prism(ring, 4.6, 4.6 + 3 * H, wall, { pat: [PUNCHED, 2.7, H], from: 4.6, flood: 0.4, roof: LEAD });
  for (let f = 0; f <= 3; f++) S.prism(grow(ring, 0.16), 4.5 + f * H, 4.8 + f * H, 0xc2ae8a, { roof: LEAD });
  S.prism(grow(ring, 0.5), 4.6 + 3 * H, 4.9 + 3 * H, 0xc2ae8a, { roof: LEAD });
  for (const F of S.around(ring)) if (F.L > 9) for (const u of range(0.3, F.L - 0.3, Math.round(F.L / 5.4) + 1)) F.box(u - 0.28, u + 0.28, -0.3, 0.18, 0, 4.6 + 3 * H, 0xcdb991);
}
/** The town hall: a long modern block, its back to the market. */
function hall(S, own) {
  const ring = own[0].rings[0], H = 3.6, F = S.around(ring).filter((f) => f.L > 30).sort((a, b) => a.n[1] - b.n[1])[0], m = F.L / 2;
  S.prism(grow(ring, -0.7), 0, 4.4, 0x2f3a42, { pat: [GLASS, 1.9, 4.2], from: 0.1, lit: 0.8 });
  S.prism(ring, 4.4, 4.4 + 3 * H, 0xeae4d6, { pat: [OFFICE, 2.6, H], from: 4.4, lit: 0.35, flood: 0.5 });
  for (let f = 0; f <= 3; f++) S.prism(grow(ring, 0.35), 4.1 + f * H, 4.6 + f * H, 0xf3efe4);
  for (const E of S.around(ring)) if (E.L > 9) for (const u of range(0.4, E.L - 0.4, Math.max(2, Math.round(E.L / 6)))) E.box(u - 0.3, u + 0.3, -0.7, 0.45, 0, 4.6 + 3 * H, 0xf3efe4);
  F.box(m - 5, m + 5, 0, 4, 4.2, 4.7, 0xf3efe4), F.columns([m - 4.4, m + 4.4], 3.5, 0.25, 0, 4.2, 0xf3efe4, 10), F.sign('ΔΗΜΑΡΧΕΙΟ', m, 4, 4.9, 0.7);
  balcony(F, m - 3, m + 3, 8), flag(F, m - 2, 0.8, 8.1), flag(F, m + 2, 0.8, 8.1, 'eu');
}
/** The Greek Evangelical church, built again in 1931 by refugees from Asia Minor: a plain hall under a tiled gable. */
function evangelical(S) {
  const q = [[-624.4, -613.2], [-629.8, -597.8], [-604.6, -588.9], [-599.1, -604.2]], wall = 0xf3ecdc, F = S.face(q[0], q[1], mean(q)), D = 26.7, m = F.L / 2;
  S.prism(grow(q, 0.12), 0, 1, PLINTH), S.prism(q, 0, 7.6, wall, { pat: [ARCHED, 3.4, 5], from: 1.7, flood: 0.5, lit: 0.3 });
  F.box(-0.5, F.L + 0.5, -D - 0.4, 0.4, 7.6, 12, wall, { shape: 1, rh: 4.2, dir: F.along(), roof: TILES });
  F.box(m - 1.9, m + 1.9, -2.6, 0.9, 0, 14, wall, { pat: [ARCHED, 3.8, 3.4], from: 10.2, flood: 0.6 });
  for (const y of [7.4, 9.9, 13.8]) F.box(m - 2.1, m + 2.1, -2.8, 1.1, y, y + 0.3, WHITE);
  F.box(m - 2.1, m + 2.1, -2.8, 1.1, 14.1, 18, 0x8f5a42, { shape: 6, rh: 3.8, roof: TILES }), F.box(m - 0.95, m + 0.95, 0.9, 1, 0.5, 3.6, 0x4a3324), F.steps(m - 1.8, m + 1.8, 0.9, 3, 0xd9d2c2);
}
/** The tekke, the tomb of a dervish: six sides of rubble and brick and a dome. What is left of the Ottoman town. */
function tekke(S) {
  const [x, z] = [-1125, -36.4], o = { pat: [ROUGH, 0.8, 0.35], flood: 0.6, lit: 0 }, wall = 0xc4a988;
  S.prism(circle(x, z, 3.3, 6), 0, 4.6, wall, o), S.prism(circle(x, z, 3.55, 6), 4.4, 4.8, 0xd8c6a8), S.prism(circle(x, z, 2.9, 12), 4.8, 5.6, wall, o), S.prism(circle(x, z, 3, 20), 5.6, 8, TILES, { shape: 5, rh: 2.3, roof: 0xa8674c });
  S.prism([[-1122.7, -38.4], [-1119.7, -38.4], [-1119.7, -34.5], [-1122.7, -34.5]], 0, 3.2, wall, { ...o, shape: 3, rh: 0.6, dir: 90, roof: TILES });
}
/** The station of 1916, when the line from Athens at last met the one from Salonica. */
function station(S, own) {
  const q = rect(own[0].rings[0]), brick = 0xb0694c, trim = 0xeadfca;
  wing(S, q, { h: 9.4, floors: 2, wall: brick, trim, base: 0.8, bay: 3.2, roof: 2.6 });
  for (const F of S.faces(q)) if (F.L > 20) {
    const m = F.L / 2;
    F.box(m - 5.6, m + 5.6, -1, 0.72, 0, 0.8, PLINTH), F.box(m - 5.5, m + 5.5, -1, 0.6, 0.8, 11, brick, { pat: [NEO, 3.6, 4.3], from: 0.8, shape: 1, rh: 1.6, dir: F.along(), roof: TILES });
    F.box(0.4, F.L - 0.4, 0, 2.8, 4.6, 4.85, 0x4f5a55); // the canopy
    for (const u of range(1, F.L - 1, 8)) F.box(u - 0.07, u + 0.07, 2.55, 2.69, 0, 4.6, 0x3f4a45);
    F.sign('ΚΑΤΕΡΙΝΗ', m, 0.65, 8.9, 0.75, 0x23303a);
  }
}
/** The "fort" by the tracks: a German tower of concrete that guarded the line. */
function fort(S, own) {
  const ring = own[0].rings[0], q = rect(ring), o = { pat: [ROUGH, 2.4, 0.9], lit: 0, flood: 0.3 };
  S.prism(ring, 0, 9.4, 0xaaa498, o), S.prism(grow(ring, 0.3), 9.2, 10.3, 0xa09a8e, { ...o, holes: [grow(ring, -0.4)], roof: CONCRETE });
  for (const F of S.faces(q)) for (const y of [1.5, 4.5, 7.4]) for (const u of F.L > 8 ? [F.L * 0.3, F.L * 0.7] : [F.L / 2]) F.box(u - 0.5, u + 0.5, 0, 0.06, y, y + 0.3, 0x1b1a18);
}

/** Name, footprints it replaces, recipe. */
export const KATERINI = [
  ['Θεία Ανάληψη', ['w408575945'], ascension],
  ['Αγία Τριάδα', ['w408575946'], trinity],
  ['Αστική Σχολή', ['w434708806'], school],
  ['9 Μούσες', ['w475037633'], muses],
  ['Οικία Τσουπλή', ['w530674442'], tsouplis],
  ['Χατζόγλειο', ['w448578844'], store],
  ['Δημαρχείο', ['w448517830'], hall],
  ['Ευαγγελική Εκκλησία', ['w444744184'], evangelical],
  ['Τεκές', ['w486880635'], tekke],
  ['Σιδηροδρομικός Σταθμός', ['w498495101'], station],
  ['Φρούριο', ['w530897730'], fort],
];
