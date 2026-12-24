// The buildings one knows Chalcis by. Same table and same words as in famous.mjs, which adds these for that city. The two bridges are in src/world/chalcis.js.
import { archway, balcony, flag, gable, hoods, pane } from './centre.mjs';
import { ARCHED, GLASS, MARBLE, NEO, PUNCHED, ROUGH, SLABS, SLOTS, TILES, WHITE, circle, grow, range, rect } from './site.mjs';

const RUBBLE = 0xc2b295, LEAD = 0x8d9190, ROOF = 0xb4aca0, SLATE = 0x5f666b, IRON = 0x2c3130;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const corners = (F, y0, y1, col, w = 0.8) => { for (const [a, b] of [[-0.1, w], [F.L - w, F.L + 0.1]]) for (let y = y0, k = 0; y < y1 - 0.2; y += 0.55, k++) F.box(k % 2 ? a : a + (a > 1 ? 0.25 : 0), k % 2 ? b : b - (a > 1 ? 0 : 0.25), -0.3, 0.14, y, Math.min(y1, y + 0.5), col); };

/** The Red House, built in 1884 on a rock with the sea on three sides: two floors round a yard, big pale stones at the corners, a gable of marble over every window. */
function redHouse(S, own) {
  const ring = own[0].rings[0], c = mean(ring), red = 0xa63a2a, pale = 0xe9dfca, base = 2.1, mid = 6.9, top = 11.8, bay = 2.9;
  S.prism(grow(ring, 0.35), -3, base, RUBBLE, { pat: [ROUGH, 1.1, 0.5], lit: 0 });
  S.prism(ring, base, top, red, { pat: [NEO, bay, (top - base) / 2], from: base, roof: ROOF, flood: 0.75 });
  for (const [y, d, h] of [[base - 0.05, 0.4, 0.25], [mid - 0.1, 0.2, 0.32], [top - 0.35, 0.65, 0.4]]) S.prism(grow(ring, d), y, y + h, pale, { roof: ROOF, flood: 0.7 });
  // two wings and what joins them, each under its own tiles
  const [p, q] = [S.face([182.8, -582.4], [167.2, -590.9], c), S.face([167.2, -590.9], [157.8, -573.9], c)];
  p.box(-0.4, p.L + 0.4, -10.2, 0.6, top, top + 2.7, 0x5d4a3c, { shape: 2, rh: 2.5, roof: TILES });
  for (const [a, b] of [[0, 6.6], [p.L - 6.6, p.L]]) p.box(a - 0.4, b + 0.4, -19, -5, top, top + 2.3, 0x5d4a3c, { shape: 2, rh: 2.1, roof: TILES });
  for (const F of S.around(ring)) {
    if (F.L < 3) continue;
    corners(F, base, top - 0.4, pale);
    for (const y of [base, mid - 0.05]) hoods(F, bay, y, (top - base) / 2, { peak: true, col: MARBLE });
  }
  balcony(p, p.L / 2 - 2.6, p.L / 2 + 2.6, mid + 0.25, { stone: true, out: 1.5, col: MARBLE }), balcony(q, q.L / 2 - 1.6, q.L / 2 + 1.6, mid + 0.25, { stone: true, out: 1.2, col: MARBLE });
}

/** The town hall, once the house of the merchant Kotsikas, by Pothitos Kamaras, 1908: three floors, bays at both ends of the front, and a dome over each of them, towards the sea. */
function townHall(S, own) {
  const ring = own[0].rings[0], c = mean(ring), wall = 0xf0dfb8, trim = WHITE, base = 1.2, H = 4.5, top = base + 3 * H, bay = 3.3;
  S.prism(grow(ring, 0.18), 0, base, RUBBLE);
  S.prism(ring, base, top, wall, { pat: [NEO, bay, H], from: base, roof: ROOF, flood: 0.7 });
  S.prism(grow(ring, 0.08), base, base + H, 0xe4d3ac, { pat: [SLABS, 1.5, 0.55], lit: 0, flood: 0.6, holes: [grow(ring, -0.02)] });
  for (let f = 1; f < 3; f++) S.prism(grow(ring, 0.2), base + f * H - 0.18, base + f * H + 0.16, trim);
  S.prism(grow(ring, 0.95), top - 0.6, top, trim, { roof: ROOF, flood: 0.6 }), S.prism(grow(ring, 0.05), top, top + 1.1, trim, { pat: [SLOTS, 0.45, 1], lit: 0, holes: [grow(ring, -0.5)] });
  for (const F of S.around(ring)) if (F.L > 6) {
    F.box(1, F.L - 1, 0.02, 0.12, base, base + H - 0.3, 0xe4d3ac, { pat: [ARCHED, bay, H - 0.4], from: base, lit: 0.7, flood: 0.6 });
    hoods(F, bay, base + H, H, { peak: 'turns', shelf: 0.7 }), hoods(F, bay, base + 2 * H, H);
  }
  const F = S.face([-3, -157.7], [12, -193.7], c), m = F.L / 2;
  for (const u of [4.4, F.L - 4.4]) {
    F.box(u - 3.4, u + 3.4, -6.4, 0.9, base, top + 1.2, wall, { pat: [NEO, 3.4, H], from: base, roof: ROOF, flood: 0.8 });
    for (let f = 1; f < 3; f++) F.box(u - 3.55, u + 3.55, -6, 1.1, base + f * H - 0.18, base + f * H + 0.16, trim);
    F.box(u - 4.1, u + 4.1, -7, 1.7, top + 0.9, top + 1.4, trim, { roof: ROOF });
    for (const s of [-1, 1]) F.box(u + s * 3.05 - 0.4, u + s * 3.05 + 0.4, 0.8, 1.06, base, top + 0.9, trim);
    const [x, z] = F.at(u, -2.7);
    S.prism(circle(x, z, 3.3, 8), top + 1.4, top + 3.6, wall, { pat: [ARCHED, 1.9, 2], from: top + 1.5, flood: 0.8 }), S.prism(circle(x, z, 3.7, 8), top + 3.5, top + 3.9, trim);
    S.prism(circle(x, z, 3.4, 20), top + 3.9, top + 8, SLATE, { shape: 5, rh: 4, roof: SLATE, flood: 0.8 }), S.prism(circle(x, z, 0.5, 8), top + 7.8, top + 9, trim), S.prism(circle(x, z, 0.09, 6), top + 9, top + 10.8, IRON);
  }
  // the door, a balcony on columns over it, and the flag
  F.steps(m - 3.6, m + 3.6, 2.6, 7, 0xd9d2c2, base / 7), F.box(m - 3.6, m + 3.6, 0, 2.6, 0, base, 0xd9d2c2);
  F.columns(range(m - 3, m + 3, 4), 2, 0.3, base, base + H, MARBLE), balcony(F, m - 3.6, m + 3.6, base + H, { stone: true, out: 2.5, col: MARBLE });
  F.box(m - 1.1, m + 1.1, 0, 0.16, base, base + 3.4, 0x4a3324);
  gable(F, m - 4, m + 4, -1, 1, top + 0.1, 2.4, trim), flag(F, m, 0.4, top + 2.4);
  F.sign('ΔΗΜΑΡΧΕΙΟ', m, 0.2, base + H - 0.5, 0.6, 0x4a4032, { glow: 0.6, serif: 1 });
}

/** The end of the line from Athens, 1905: stone below, plaster above, a clock in the middle of the roof and a canopy on iron columns towards the rails. */
function station(S, own) {
  const ring = own[0].rings[0], q = rect(ring), c = mean(ring), wall = 0xe8c98c, L = 35.1;
  S.prism(grow(ring, 0.12), 0, 0.8, 0xa9a08d), S.prism(ring, 0.8, 5, RUBBLE, { pat: [ARCHED, 3.6, 4.1], from: 0.8, flood: 0.5, lit: 0.6, roof: TILES });
  const N = S.face([-404.3, 92.4], [-439.3, 92.4], c), T = S.face([-439.3, 102.1], [-404.3, 102.1], c);
  N.box(8, L - 8, -9.8, 0.1, 5, 9.6, wall, { pat: [NEO, 3, 4.4], from: 5.1, flood: 0.6 });
  N.box(7.8, L - 7.8, -10, 0.3, 4.9, 5.25, WHITE), N.box(7.4, L - 7.4, -10.4, 0.7, 9.4, 9.8, WHITE), N.box(7.4, L - 7.4, -10.4, 0.7, 9.8, 12.2, 0x5d4a3c, { shape: 2, rh: 2.3, roof: TILES });
  for (const [a, b] of [[0, 8], [L - 8, L]]) N.box(a - 0.5, b + 0.5, -9.2, -0.4, 5, 7, 0x5d4a3c, { shape: 2, rh: 1.9, roof: TILES });
  for (const F of [N, T]) {
    const m = L / 2, v = F === N ? 0.1 : 0;
    F.box(m - 2, m + 2, v - 1.2, v + 0.35, 9.4, 12.6, wall, { flood: 0.7 }), gable(F, m - 2.4, m + 2.4, v - 1.2, v + 0.6, 12.6, 1.4);
    const [x, z] = F.at(m, v + 0.42), t = F.d;
    F.S.prism(F.quad(m - 0.95, m + 0.95, v + 0.3, v + 0.42), 10.1, 12, WHITE, { flood: 1 }), F.box(m - 0.05, m + 0.05, v + 0.4, v + 0.46, 11, 11.75, IRON), F.box(m, m + 0.55, v + 0.4, v + 0.46, 11, 11.1, IRON);
    F.sign('ΧΑΛΚΙΣ', m, v + 0.15, 8.9, 0.6, 0x3a3128, { glow: 0.5, serif: 1 });
  }
  T.columns(range(1, L - 1, 9), 3.4, 0.11, 0.1, 4.4, IRON, 8), T.box(0, L, 0, 4.1, 4.4, 4.75, 0x6b5a48, { shape: 3, rh: 0.3, dir: (T.along() + 90) % 360, roof: TILES });
}

/** Saint Paraskevi, a basilica of the 13th century with the arches of the Franks inside: a high nave, low aisles, and a front that was built again after 1853, with a round window. */
function paraskevi(S, own) {
  const wall = 0xd9c7a2, pale = 0xeee4cf, q = [[-107.9, 379.2], [-106.5, 356.9], [-70.3, 359.7], [-71.8, 381.6]], c = mean(q), F = S.face(q[0], q[1], c), A = S.face(q[1], q[2], c), B = S.face(q[2], q[3], c), D = S.face(q[3], q[0], c), o = { flood: 0.65, lit: 0.3 }, low = 8.2, high = 14.6;
  S.prism(q, 0, low, wall, { pat: [ARCHED, 4.4, 6.6], from: 1.2, ...o, roof: TILES }), S.prism(grow(q, 0.12), 0, 1.1, RUBBLE);
  for (const E of [A, D]) {
    S.prism(E.quad(-0.2, E.L + 0.2, -6.2, 0.5), low, low + 2.4, wall, { shape: 3, rh: 2.2, dir: (E.along() + 90) % 360, roof: TILES });
    E.fins(1, E.L - 1, 8, 0.8, 0, 0.7, 0, low - 1, RUBBLE);
  }
  const nave = A.quad(0, A.L, -A.S.face(q[0], q[1], c).L + 6.2, -6.2);
  S.prism(nave, low, high, wall, { pat: [ARCHED, 4.4, 4], from: low + 2.2, ...o }), S.prism(grow(nave, 0.5), high, high + 5.2, pale, { shape: 1, rh: 5, roof: TILES });
  // the front: four buttresses, three doors, a gable with its window, a small belfry on the top
  const m = F.L / 2, w = F.L / 2 - 6.2;
  F.box(m - w - 0.3, m + w + 0.3, -1, 0.5, 0, high, wall, o), gable(F, m - w - 0.5, m + w + 0.5, -1, 0.6, high, 5.8, pale);
  for (const u of [0.5, m - w, m + w, F.L - 0.5]) F.box(u - 0.6, u + 0.6, 0, 1.3, 0, u > 1 && u < F.L - 1 ? high + 1 : low + 1.2, pale), S.prism(circle(...F.at(u, 0.6), 0.9, 4), u > 1 && u < F.L - 1 ? high + 1 : low + 1.2, u > 1 && u < F.L - 1 ? high + 3 : low + 2.6, pale, { shape: 6, rh: 1.6, roof: pale });
  for (const [u, r, h] of [[m, 1.9, 6.4], [3.1, 1.2, 4.4], [F.L - 3.1, 1.2, 4.4]]) F.box(u - r, u + r, 0.4, 0.7, 0, h, pale, { pat: [ARCHED, 2 * r, h], from: 0, lit: 0.1 }), F.box(u - r * 0.55, u + r * 0.55, 0.6, 0.78, 0, h * 0.62, 0x4a3324);
  const [x, z] = F.at(m, 0.52), t = F.d;
  for (const [r, v, col] of [[2.3, 0.1, pale], [1.75, 0.16, 0x33414a]]) S.prism(F.quad(m - r, m + r, 0.4, 0.5 + v), 11 - r * 0.42, 11 + r * 0.42, col), S.prism(F.quad(m - r * 0.42, m + r * 0.42, 0.4, 0.5 + v), 11 - r, 11 + r, col), S.prism(F.quad(m - r * 0.78, m + r * 0.78, 0.4, 0.5 + v), 11 - r * 0.78, 11 + r * 0.78, col, col === pale ? {} : { lit: 0.8, pat: [GLASS, 0.7, 0.7] });
  for (const s of [-1, 1]) F.box(m + s * 1 - 0.3, m + s * 1 + 0.3, -0.6, 0.4, high + 5.4, high + 8, pale);
  F.box(m - 1.5, m + 1.5, -0.7, 0.5, high + 8, high + 8.4, pale), gable(F, m - 1.6, m + 1.6, -0.7, 0.5, high + 8.4, 1.1, pale), S.prism(circle(...F.at(m, -0.1), 0.42, 10), high + 6.6, high + 7.4, 0x6d5a34);
  B.box(B.L / 2 - 4, B.L / 2 + 4, -1, 5, 0, 9.4, wall, { pat: [ARCHED, 2.7, 6.4], from: 1.6, shape: 2, rh: 0.1, ...o, roof: TILES });
}

/** The mosque of Emir Zade, 15th century: a cube of stone under one dome; its minaret is gone. */
function mosque(S, own) {
  const q = own[0].rings[0], [x, z] = mean(q), wall = 0xcbb48e, o = { pat: [ROUGH, 1, 0.42], flood: 0.7, lit: 0 };
  S.prism(grow(q, 0.12), 0, 0.8, RUBBLE), S.prism(q, 0.8, 8.2, wall, { ...o, roof: ROOF }), S.prism(grow(q, 0.3), 8, 8.5, 0xdccbaa, { roof: TILES });
  S.prism(circle(x, z, 7.4, 8), 8.5, 10.9, wall, o), S.prism(circle(x, z, 7.7, 8), 10.8, 11.1, 0xdccbaa, { roof: TILES }), S.prism(circle(x, z, 6.9, 28), 11.1, 16.2, 0xa8674c, { shape: 5, rh: 5, roof: 0xa8674c, flood: 0.7 }), S.prism(circle(x, z, 0.1, 6), 16, 17.6, LEAD);
  for (const F of S.faces(q)) for (const u of [F.L * 0.28, F.L * 0.72]) pane(F, u, 1.5, 1.7, 4.2, PUNCHED, wall, { v: 0.06 }), pane(F, u, 1.3, 5.2, 7.2, ARCHED, wall, { v: 0.06, lit: 0.2 });
  const W = S.faces(q).reduce((a, F) => (F.n[1] < a.n[1] ? F : a)); // the door looks north, over the square
  W.box(W.L / 2 - 2, W.L / 2 + 2, 0, 0.5, 0, 5.6, MARBLE), W.box(W.L / 2 - 1, W.L / 2 + 1, 0.4, 0.6, 0, 3.4, 0x4a3324);
}

/** Kamares: what still stands of the aqueduct that brought water to the walled town, arches of rubble with a channel on top. */
function aqueduct(S) {
  const line = [[1639, 206.6], [1659, 233.6], [1672.6, 250.3], [1709, 279.3]], o = { pat: [ROUGH, 0.8, 0.36], flood: 0.8, lit: 0 }, col = 0xb9a27c, D = [-0.95, 0.95];
  S.settle(line, 0.5);
  const top = 7.6;
  for (let k = 1; k < line.length; k++) {
    const [a, b] = [line[k - 1], line[k]], F = S.face(a, b, [a[0] + (b[1] - a[1]), a[1] - (b[0] - a[0])]), n = Math.max(2, Math.round(F.L / 8.2)), w = F.L / n, pier = 1.15;
    for (let i = 0; i <= n; i++) {
      const u0 = Math.max(-0.4, w * i - pier), u1 = Math.min(F.L + 0.4, w * i + pier);
      F.box(u0, u1, ...D, -1, top, col, o), F.box(u0 - 0.15, u1 + 0.15, D[0] - 0.15, D[1] + 0.15, -1, 0.9, RUBBLE, o), S.block(F.quad(u0, u1, ...D));
    }
    for (let i = 0; i < n; i++) archway(F, w * (i + 0.5), w / 2 - pier, ...D, 3.6, top, col, { n: 10, ring: 0.55, o });
    F.box(-0.4, F.L + 0.4, D[0] - 0.1, D[1] + 0.1, top, top + 0.8, col, o);
  }
}

/** A corner of the fortress on the hill: a leaning foot, a round moulding, a parapet with places for guns. */
const bastion = (h) => (S, own) => {
  const ring = own[0].rings[0], wall = 0xc9b48c, o = { pat: [ROUGH, 1, 0.45], flood: 0.95, lit: 0 };
  S.settle(ring, 0.3);
  S.prism(grow(ring, 0.8), -5, h * 0.35, 0xbfa982, o), S.prism(grow(ring, 0.4), h * 0.35, h * 0.7, wall, o), S.prism(ring, h * 0.7, h, wall, { ...o, roof: 0xb7a583 }), S.prism(grow(ring, 0.25), h * 0.78, h * 0.78 + 0.35, 0xdac7a2, o);
  for (const F of S.around(ring)) { const n = Math.max(1, Math.round(F.L / 4.4)), w = F.L / n; for (let k = 0; k < n; k++) F.box(w * (k + 0.16), w * (k + 0.84), -1.5, 0, h, h + 1.7, wall, o); }
};
/** Prophet Elias inside the fortress, 1895. */
function chapel(S, own) {
  const q = rect(own[0].rings[0]), wall = 0xf2ece0, c = mean(q), fs = S.faces(q), W = fs.reduce((a, F) => (F.n[0] < a.n[0] ? F : a)), E = fs.reduce((a, F) => (F.n[0] > a.n[0] ? F : a));
  S.prism(q, 0, 5.2, wall, { pat: [ARCHED, 3.4, 4], from: 0.8, flood: 0.8 }), S.prism(grow(q, 0.45), 5.2, 7.6, 0x5d4a3c, { shape: 1, rh: 2.3, dir: W.along() % 360, roof: TILES });
  S.prism(circle(...E.at(E.L / 2, 0), 2.4, 14), 0, 4.4, wall, { flood: 0.8 }), S.prism(circle(...E.at(E.L / 2, 0), 2.7, 14), 4.4, 5.6, TILES, { shape: 6, rh: 1.1, roof: TILES });
  for (const s of [-1, 1]) W.box(W.L / 2 + s * 0.9 - 0.25, W.L / 2 + s * 0.9 + 0.25, -0.6, 0.1, 7.4, 9.6, WHITE);
  W.box(W.L / 2 - 1.3, W.L / 2 + 1.3, -0.7, 0.2, 9.6, 9.9, WHITE), W.box(W.L / 2 - 0.8, W.L / 2 + 0.8, 0, 0.1, 0, 2.6, 0x4a3324);
}
/** The factory on Arethousis that has become the archaeological museum: halls of rubble with brick round the windows, tiles above. */
function arethousa(S, own) {
  const ring = own[0].rings[0], h = 7.6;
  S.prism(ring, 0, h, 0xcdb894, { pat: [ARCHED, 4.2, 6], from: 0.8, flood: 0.55, lit: 0.6, roof: TILES }), S.prism(grow(ring, 0.12), 0, 0.8, RUBBLE), S.prism(grow(ring, 0.4), h - 0.3, h + 0.1, 0xa8583a, { roof: TILES });
  for (const F of S.around(ring)) if (F.L > 9) corners(F, 0.8, h - 0.4, 0xb0664a, 0.6);
  const F = S.around(ring).reduce((a, f) => (f.L > a.L ? f : a));
  F.sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ ΑΡΕΘΟΥΣΑ', F.L / 2, 0.1, h - 1.2, 0.8, 0x3a3128, { glow: 0.6 });
}

/** Name, footprints it replaces, recipe. */
export const CHALCIS = [
  ['Κόκκινο Σπίτι', ['w684925349'], redHouse],
  ['Δημαρχείο Χαλκίδας', ['w556357111'], townHall],
  ['Σταθμός Χαλκίδας', ['w266423176'], station],
  ['Αγία Παρασκευή', ['w406265440'], paraskevi],
  ['Τέμενος Εμίρ Ζαδέ', ['w734000471'], mosque],
  ['Καμάρες', ['w1082690877'], aqueduct],
  ['Καράμπαμπα', ['w571083046'], bastion(9.6)],
  ['Καράμπαμπα, δυτικός προμαχώνας', ['w758172279'], bastion(10.4)],
  ['Προφήτης Ηλίας', ['w334103220'], chapel],
  ['Μουσείο Αρέθουσα', ['w558667655'], arethousa],
];
