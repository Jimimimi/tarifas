// The buildings one knows Larissa by. Same table and same words as in famous.mjs, which adds these for that city.
// Outlines are from OpenStreetMap. The mill's five floors, the courts' five, the mosque's porch and the all-seated arena are written about; where
// nothing was, the walls are our own guess: the cathedral's bell tower, the station, the theatres and the two museums.
import { archway, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, GLASS, LOUVRE, MARBLE, OFFICE, PUNCHED, ROUGH, SLABS, TILES, WHITE, circle, doorway, grow, palace, range, rect } from './site.mjs';

const BRICK = 0xa9674c, RUBBLE = 0xc6b699, LEAD = 0x8d9190, ROOF = 0xb4aca0, OLD = 0xe2dac8, GOLD = 0xc9a640;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
/** Part of a ring round (x, z), from r0 to r1 and from angle a to b: 0 is east, a quarter turn south. */
const sector = (x, z, r0, r1, a, b, n = 20) => { const arc = (r) => range(a, b, n + 1).map((q) => [x + Math.cos(q) * r, z + Math.sin(q) * r]); return [...arc(r1), ...arc(r0).reverse()]; };
/** Rows of seats round an orchestra, cut by stairs, each higher than the one before it. */
function cavea(S, x, z, { r0, rows, run, rise, a, b, stairs, col = OLD, gap = [], from = 0 }) {
  const o = { flood: 0.8, lit: 0 };
  for (let k = 0, r = r0; k < rows; k++, r += run) {
    if (gap.includes(k)) r += run * 0.8; // the walk half way up
    S.prism(sector(x, z, r, r + run + (gap.includes(k + 1) ? run * 0.8 : 0), a, b), 0, from + (k + 1) * rise, k % 3 ? col : 0xd8cfba, o);
    for (let s = 0; s <= stairs; s++) { const q = a + 0.03 + ((b - a - 0.06) * s) / stairs, w = 0.45 / r; S.prism(sector(x, z, r - 0.02, r + run * 0.5, q - w, q + w, 1), 0, from + (k + 0.5) * rise, 0xc9bfa8, o); }
  }
}
/** Seats all round a pitch: `outer` pushed in step by step and down step by step. */
function stands(S, outer, { rows, run, top, low, cols, wall, pat }) {
  for (let k = 0; k < rows; k++) S.prism(grow(outer, -k * run), 0, top - ((top - low) * k) / (rows - 1), k ? 0xc9c6bd : wall, { roof: cols[k % cols.length], holes: [grow(outer, -(k + 1) * run)], flood: 0.4, lit: 0.3, ...(k ? {} : { pat }) });
}

// ---------------------------------------------------------------- old
/** The First Ancient Theatre, 3rd century BC: marble rows in the side of the hill, found under houses and shops. */
function theatre(S) {
  const [x, z] = [-62.3, -224.6], a = 2.88, b = 6.75, o = { pat: [ROUGH, 0.9, 0.4], flood: 0.7, lit: 0 };
  S.y = Math.max(...circle(x, z, 12, 12).map((p) => S.H(...p))) + 0.1;
  S.prism(circle(x, z, 12.4, 36), 0, 0.14, 0xcdbd9c, o);
  S.prism(sector(x, z, 12, 12.6, a, b), 0, 1.25, MARBLE, { flood: 0.8 }); // it was an arena too, so the front row stands high
  cavea(S, x, z, { r0: 12.6, rows: 17, run: 1.06, rise: 0.44, a, b, stairs: 10, gap: [12], from: 1 });
  S.prism(sector(x, z, 31.4, 32.4, a, b), 0, 9.3, RUBBLE, o);
  for (const q of [a, b]) { const F = S.face([x + Math.cos(q) * 13, z + Math.sin(q) * 13], [x + Math.cos(q) * 32, z + Math.sin(q) * 32], [x, z - 20]); F.slope(0, F.L, -0.5, 0.5, 0, 1.6, 9.2, RUBBLE, o); }
}
/** Its stage: four rooms, and what is left of the pillars before them. */
function stage(S, own) {
  const q = rect([[-82.6, -211.8], [-83.5, -203.7], [-48.3, -200], [-47.5, -207.9]]), F = S.face([-82.6, -211.8], [-47.5, -207.9], [-65, -203]), o = { pat: [ROUGH, 1.1, 0.55], flood: 0.8, lit: 0 };
  S.prism(grow(q, 0.3), 0, 0.5, 0xcfc4ab, o);
  const back = -F.S.face([-83.5, -203.7], [-82.6, -211.8], [-65, -203]).L;
  for (const v of [-0.9, back + 0.2]) for (const [u0, u1, h] of [[0, 7.6, 2.4], [9.4, 15.6, 1.7], [18.6, 25.4, 2.9], [27.2, F.L, 2]]) F.box(u0, u1, v, v + 0.8, 0, h, OLD, o);
  for (const u of [0.4, 8.4, 17, 26.4, F.L - 0.4]) F.box(u - 0.4, u + 0.4, back + 0.2, 0, 0, 1.5 + ((u * 7) % 13) / 10, OLD, o);
  F.box(8, F.L - 8, 0, 2.9, 0, 0.4, 0xcfc4ab, o);
  for (let k = 0; k <= 10; k++) { const u = 8.4 + k * 1.86, h = [2.6, 2.6, 1.1, 0.7, 2.6, 2.6, 2.6, 1.4, 0.8, 2.6, 2.6][k]; F.box(u - 0.3, u + 0.3, 2.1, 2.8, 0.4, h, MARBLE, { flood: 0.9 }); }
  for (const u of [8.4, 15.84, 24.9]) F.box(u - 0.4, u + 2.3, 2, 2.9, 2.6, 3.1, MARBLE, { flood: 0.9 });
}
/** The Second Ancient Theatre, a smaller one of the 1st century BC with only its lowest rows in marble. */
function second(S) {
  const [x, z] = [-339.1, -222.5], a = 2.6, b = 6.72;
  S.y = S.H(x, z) + 0.12;
  S.prism(circle(x, z, 10, 30), 0, 0.12, 0xcbb994, { flood: 0.6 });
  cavea(S, x, z, { r0: 10, rows: 5, run: 0.95, rise: 0.42, a, b, stairs: 6 });
  S.prism(sector(x, z, 14.8, 16.8, a, b), 0, 2.5, 0x9c9468, { pat: [ROUGH, 1, 0.5], lit: 0, flood: 0.3 });
}
/** The Bezesteni, the cloth market of about 1500: four walls with a gate in three of them. Its six domes are long gone. */
function bezesteni(S, own) {
  const q = own[0].rings[0], W = 0xc9b48f, o = { pat: [ROUGH, 0.9, 0.36], flood: 0.9, lit: 0 }, t = -1.7, C = mean(q);
  S.settle(q, 0.7);
  for (const F of S.faces(rect(q))) {
    const m = F.L / 2, [nx, nz] = F.n, blind = nz < -0.7, top = 7.2 - Math.abs(nx) * 0.5, r = 1.9;
    if (blind) F.box(0, F.L, t, 0, 0, top, W, o);
    else {
      F.box(0, m - r - 0.6, t, 0, 0, top, W, o), F.box(m + r + 0.6, F.L, t, 0, 0, top, W, o);
      for (const s of [-1, 1]) F.box(m + s * (r + 0.3) - 0.32, m + s * (r + 0.3) + 0.32, t - 0.1, 0.15, 0, 3.4, 0xdccfb2, { flood: 0.9 });
      archway(F, m, r, t, 0, 3.2, top, W, { ring: 0.4, trim: 0xb5714f, o });
      for (const s of [-1, 1]) F.box(m + s * (r + 0.3) - 0.32, m + s * (r + 0.3) + 0.32, t, 0, 3.2, top, W, o);
    }
    for (const y of [2.3, 4.5]) for (const [u0, u1] of blind ? [[0, F.L]] : [[0, m - r - 0.7], [m + r + 0.7, F.L]]) F.box(u0, u1, -0.1, 0.05, y, y + 0.2, 0xae7355, { flood: 0.8 }); // courses of brick
    for (const u of range(3, F.L - 3, Math.max(2, Math.round(F.L / 6)))) if (blind || Math.abs(u - m) > r + 1.6) F.box(u - 0.35, u + 0.35, -0.2, 0.06, 5.2, 6.2, 0x3a332b, { lit: 0.1 });
  }
  S.prism(grow(rect(q), t - 0.1), 0, 0.12, 0xb7ab8c, { flood: 0.4 });
  for (const s of [-1, 1]) S.prism(rect([[C[0] + s * 5 - 1, C[1] - 1], [C[0] + s * 5 + 1, C[1] - 1], [C[0] + s * 5 + 1, C[1] + 1], [C[0] + s * 5 - 1, C[1] + 1]]), 0, 1.5, W, o); // the stumps that carried the domes
}
/** The basilica over the grave of Saint Achillios, 6th century: foundations in the grass beside the Bezesteni. */
function basilica(S) {
  const F = S.face([-45, -291.5], [-45, -331], [-20, -311]), o = { pat: [ROUGH, 0.8, 0.35], flood: 0.8, lit: 0 }, h = [0.9, 0.6, 1.2, 0.7];
  S.settle([[-44, -293], [-5, -293], [-5, -330], [-44, -330]], 0.7);
  [[5, 5.8], [12, 12.7], [25.3, 26], [32.2, 33]].forEach(([a, b], k) => F.box(a, b, -34, -3, 0, h[k], OLD, o)); // three aisles
  for (const v of [-34, -10, -3.8]) F.box(5, 33, v, v + 0.8, 0, 0.8, OLD, o);
  const [x, z] = F.at(19, -34);
  S.prism(sector(x, z, 5.4, 6.3, -1.57, 1.57, 14), 0, 1.1, OLD, o);
  F.columns([15], -15, 0.35, 0, 2.6, MARBLE), F.columns([15], -21, 0.35, 0, 1.5, MARBLE), F.columns([23], -15, 0.35, 0, 1.9, MARBLE), F.columns([23], -27, 0.35, 0, 2.9, MARBLE);
}
/** The New Mosque, end of the 19th century: brick and stone under a tiled hat, a porch in three parts, the stump of a minaret. */
function mosque(S, own) {
  const q = rect(own[0].rings[0]), C = mean(q), fs = S.faces(q), F = fs.reduce((a, f) => (f.n[0] * -0.7 + f.n[1] * -0.7 > a.n[0] * -0.7 + a.n[1] * -0.7 ? f : a)), D = 12.6, o = { flood: 0.7 };
  const body = F.quad(1.4, F.L - 1.4, -4 - D, -4), wall = 0xc79a72;
  S.prism(grow(body, 0.15), 0, 1.1, RUBBLE), S.prism(body, 1.1, 9.6, wall, { pat: [ARCHED, 3.4, 5.4], from: 2.2, ...o, lit: 0.3 });
  for (let y = 2; y < 9; y += 1.3) S.prism(grow(body, 0.05), y, y + 0.32, 0xe0d2b4, o);
  S.prism(grow(body, 0.35), 9.4, 9.9, 0xeadfc6, o), S.prism(grow(body, 0.6), 9.9, 12.9, 0x8f5a42, { shape: 6, rh: 2.8, roof: TILES });
  for (const E of S.faces(body)) for (const [a, b] of [[-0.12, 0.8], [E.L - 0.8, E.L + 0.12]]) E.box(a, b, -0.5, 0.14, 1.1, 9.5, 0xeadfc6, o);
  const w = (F.L - 1) / 3;
  F.box(0.5, F.L - 0.5, -4.1, 0, 0, 0.8, 0xd9d2c2);
  for (let k = 0; k < 3; k++) {
    const u = 0.5 + w * (k + 0.5), [x, z] = F.at(u, -2.1);
    archway(F, u, w / 2 - 0.5, -0.7, 0, 3.7, 6.3, wall, { n: 10, ring: 0.35, trim: 0xeadfc6, o }), S.prism(circle(x, z, 1.95, 18), 6.7, 8.6, LEAD, { shape: 5, rh: 1.85, roof: LEAD });
  }
  F.columns(range(0.9, F.L - 0.9, 4), -0.35, 0.3, 0.8, 3.8, MARBLE), F.box(0.3, F.L - 0.3, -4.1, 0.2, 6.3, 6.8, 0xeadfc6, o);
  const [x, z] = F.at(F.L - 0.6, -5.4);
  S.prism(circle(x, z, 1.5, 8), 0, 5.4, RUBBLE, { pat: [ROUGH, 0.8, 0.4], ...o }), S.prism(circle(x, z, 1.15, 12), 5.4, 7.6, 0xd9cdb6, { shape: 6, rh: 1 });
}

// ---------------------------------------------------------------- churches
/** Agios Achillios on its hill over the bridge, by Karantinos and Nomikos, 1965: a wide pale basilica with arches along it, and a tower beside it. */
function achillios(S, own) {
  const F = S.face([-240.8, -331.4], [-204, -327.4], [-222, -343]), W = 0xefe6d2, trim = 0xfaf5e8, o = { flood: 0.75, lit: 0.35 }, D = 27.4, L = F.L;
  S.settle([F.at(4, -4), F.at(L - 4, -4), F.at(L - 4, 4 - D), F.at(4, 4 - D)], 0.7);
  const body = F.quad(0, L, -D, 0), high = F.quad(0.6, L - 1, -D + 7.4, -7.4), along = (F.along() + 360) % 360;
  S.prism(grow(body, 0.2), 0, 1.2, 0xcfc4ae), S.prism(body, 1.2, 8.8, W, { pat: [ARCHED, 3.3, 6.4], from: 1.8, ...o, roof: TILES }), S.prism(grow(body, 0.35), 8.6, 9.1, trim, { roof: TILES });
  for (const [v0, v1, d] of [[-7.6, 0.4, 90], [-D - 0.4, -D + 7.6, 270]]) S.prism(F.quad(-0.3, L + 0.3, v0, v1), 9.1, 11.4, W, { shape: 3, rh: 2.1, dir: (along + d) % 360, roof: TILES });
  S.prism(high, 9, 16.6, W, { pat: [ARCHED, 2.7, 4.2], from: 11.8, ...o }), S.prism(grow(high, 0.6), 16.4, 20.4, trim, { shape: 1, rh: 3.6, roof: TILES });
  // the arches along the side that looks at the bridge, and along the front
  const N = S.face([-240.8, -331.4], [-237.9, -358.9], [-222, -343]);
  for (const E of [F, N, S.face([-237.9, -358.9], [-205.2, -355.4], [-222, -343])]) {
    const n = Math.round(E.L / 4), w = E.L / n;
    for (let k = 0; k < n; k++) archway(E, w * (k + 0.5), w / 2 - 0.35, 2.3, 2.75, 3.6, 5.9, trim, { n: 8, ring: 0.25, o });
    E.columns(range(0.2, E.L - 0.2, n + 1), 2.52, 0.27, 0.3, 3.7, MARBLE, 10), E.box(-0.3, E.L + 0.3, 0, 3, 5.9, 6.5, trim, { ...o, roof: TILES }), E.box(-0.3, E.L + 0.3, 0, 3.2, 0, 0.3, 0xd9d2c2);
  }
  pane(N, N.L / 2, 5, 11.6, 16.2, ARCHED, W, { v: -0.45, lit: 0.8 });
  // the apse, and a small dome before it
  S.prism(circle(-204.6, -341.4, 6, 24), 0, 12.4, W, { pat: [ARCHED, 2.5, 6], from: 5, ...o }), S.prism(circle(-204.6, -341.4, 6.4, 24), 12.4, 15.2, TILES, { shape: 6, rh: 2.7, roof: TILES });
  const [x, z] = F.at(L - 9, -D / 2);
  S.prism(circle(x, z, 5.2, 16), 17, 22.4, W, { pat: [ARCHED, 2.04, 4], from: 17.8, ...o }), S.prism(circle(x, z, 5.6, 16), 22.2, 22.7, trim, o), S.prism(circle(x, z, 5.5, 24), 22.7, 26.6, TILES, { shape: 5, rh: 3.8, roof: TILES });
  S.prism(circle(x, z, 0.12, 6), 26.4, 28.6, GOLD), S.prism(circle(x, z, 0.35, 8), 26.5, 27.1, GOLD);
}
function belfry(S) {
  const q = rect([[-240, -323], [-234.4, -322.4], [-233.8, -328.4], [-239.4, -329]]), W = 0xefe6d2, trim = 0xfaf5e8, o = { flood: 0.9, lit: 0.1 }, C = mean(q);
  S.prism(grow(q, 0.25), 0, 1.4, 0xcfc4ae), S.prism(q, 1.4, 21, W, { pat: [SLABS, 3, 1.5], ...o });
  for (const [y, h] of [[21, 5.4], [26.4, 4.6]]) {
    S.prism(grow(q, 0.4), y - 0.35, y + 0.1, trim, o);
    for (const F of S.faces(y > 22 ? grow(q, -0.4) : q)) { const w = F.L / 2; for (const u of [w / 2, w * 1.5]) archway(F, u, w / 2 - 0.42, -0.6, 0, y + h - 2.3, y + h - 0.35, W, { n: 8, ring: 0.2, o }); F.columns([w], -0.3, 0.24, y, y + h - 2.2, MARBLE, 10); for (const u of [0.3, F.L - 0.3]) F.box(u - 0.3, u + 0.3, -0.6, 0, y, y + h - 0.35, W, o); }
    S.prism(circle(C[0], C[1], 0.55, 14), y + h - 2.4, y + h - 1.1, 0x6d5a35, { shape: 5, rh: 0.7 });
  }
  S.prism(grow(q, 0.4), 30.7, 31.2, trim, o), S.prism(grow(q, 0.5), 31.2, 35.6, 0x8f5a42, { shape: 6, rh: 4.3, roof: TILES });
  S.prism(circle(C[0], C[1], 0.1, 6), 35.4, 37.6, GOLD);
}
/** A parish church as they were built after the war: a cross with a dome, and a tower on either side of the door. a, b: the front, from left to right. */
const parish = ({ a, b, depth, wall, r = 5, high = 11.5, tiles = TILES }) => (S, own) => {
  const ring = own[0].rings[0], F = S.face(a, b, mean(ring)), L = F.L, m = L / 2, v = -depth * 0.52, o = { flood: 0.6, lit: 0.35 }, trim = 0xf6efdf, al = F.along(), [x, z] = F.at(m, v);
  S.prism(grow(ring, 0.12), 0, 1.1, RUBBLE), S.prism(ring, 1.1, 7.6, wall, { pat: [ARCHED, 3.1, 5.2], from: 1.6, roof: tiles, ...o }), S.prism(grow(ring, 0.3), 7.4, 7.9, trim, { roof: tiles });
  F.box(m - r - 0.4, m + r + 0.4, -depth + 1, 0.2, 7.6, high + 2.6, wall, { pat: [ARCHED, 2.6, high - 8], from: 7.9, shape: 1, rh: 2.4, dir: al % 360, roof: tiles, ...o });
  F.box(0.4, L - 0.4, v - r - 0.4, v + r + 0.4, 7.6, high + 2.6, wall, { pat: [ARCHED, 2.6, high - 8], from: 7.9, shape: 1, rh: 2.4, dir: (al + 90) % 360, roof: tiles, ...o });
  S.prism(circle(x, z, r, 16), high, high + 6.6, wall, { pat: [ARCHED, r * 0.39, 4], from: high + 2.1, ...o }), S.prism(circle(x, z, r + 0.35, 16), high + 6.4, high + 6.9, trim), S.prism(circle(x, z, r + 0.25, 24), high + 6.9, high + 6.9 + r * 0.8, tiles, { shape: 5, rh: r * 0.8 - 0.05, roof: tiles });
  S.prism(circle(x, z, 0.1, 6), high + 6.8 + r * 0.8, high + 8.8 + r * 0.8, GOLD);
  for (const u of [2.1, L - 2.1]) {
    const t = F.quad(u - 2, u + 2, -3.8, 0.4);
    S.prism(t, 0, 17.4, wall, { pat: [ARCHED, 2, 4], from: 12.8, ...o });
    for (const y of [7.6, 12.4, 17.1]) S.prism(grow(t, 0.25), y, y + 0.4, trim);
    S.prism(grow(t, 0.35), 17.5, 20.3, tiles, { shape: 6, rh: 2.7, roof: tiles });
  }
  F.box(4.6, L - 4.6, 0, 2.6, 0, 4.9, wall, { pat: [ARCADE, 3, 4.7], from: 0, shape: 3, rh: 0.8, dir: (al + 90) % 360, roof: tiles, lit: 0.6 });
};
/** The synagogue of 1860, plain outside. */
function synagogue(S, own) {
  const q = rect(own[0].rings[0]), W = 0xeadfc4;
  S.prism(grow(q, 0.12), 0, 1, RUBBLE), S.prism(q, 1, 8, W, { pat: [ARCHED, 3.2, 5.6], from: 1.6, flood: 0.5, lit: 0.3 }), S.prism(grow(q, 0.4), 7.8, 8.2, WHITE), S.prism(grow(q, 0.55), 8.2, 11.2, 0x8f5a42, { shape: 2, rh: 2.8, roof: TILES });
}

// ---------------------------------------------------------------- the town
/** The law courts across the south side of the central square, 1969 to 1972: a grid of concrete, five floors, on pillars. */
function courts(S, own) {
  const q = [[5.2, 63.4], [54, 63.7], [54, 113], [5.2, 112.5]], W = 0xe2dccd, H = 3.9, top = 5 + H * 4;
  S.prism(grow(q, -3.4), 0, 5, 0x2c353c, { pat: [GLASS, 2.4, 4.8], lit: 0.7 }), S.prism(grow(q, -0.9), 5, top, 0x35414a, { pat: [OFFICE, 2.44, H], from: 5, roof: ROOF, lit: 0.35 });
  S.prism(q, 4.6, 5.5, W, { flood: 0.5 });
  for (let f = 1; f <= 4; f++) S.prism(q, 5 + f * H - 0.5, 5 + f * H + (f < 4 ? 0.35 : 1.2), W, { roof: ROOF, flood: 0.5 });
  for (const F of S.faces(q)) {
    const n = Math.round(F.L / 2.44);
    F.fins(0.3, F.L - 0.3, n, 0.34, -1, 0.35, 5.4, top + 0.3, W, { flood: 0.5 }), F.fins(0.5, F.L - 0.5, Math.round(n / 3), 0.8, -1.1, -0.2, 0, 4.8, 0xd3ccbb);
  }
  S.prism(grow(q, -14), top, top + 3.4, W, { pat: [LOUVRE, 3, 0.5], roof: ROOF });
  const F = S.face(q[0], q[1], mean(q)), m = F.L / 2;
  F.box(m - 8, m + 8, 0, 4.6, 4.3, 4.9, W, { flood: 0.7 }), F.columns([m - 7, m + 7], 3.8, 0.35, 0, 4.3, W), F.box(m - 9, m + 9, -3.4, 5.6, 0, 0.5, 0xd9d2c2), F.steps(m - 9, m + 9, 5.6, 3, 0xd9d2c2);
  F.sign('ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ', m, 4.65, 5.05, 1.1, 0x4a4438, { glow: 0.6, serif: 1 }), flag(F, m - 10.5, 3, 0, 'gr', 9), flag(F, m + 10, 3, 0, 'eu', 9);
}
/** The City Hall by the Tachydromeiou side of Papakyriazi: white bands and dark glass. */
function cityHall(S, own) {
  for (const b of own) {
    const ring = b.rings[0], h = 17.6, W = 0xf0ece2;
    S.prism(grow(ring, -1.1), 0, h, 0x2d3942, { pat: [OFFICE, 1.8, 4.3], from: 0.2, roof: ROOF, lit: 0.45 });
    for (let f = 1; f <= 4; f++) S.prism(ring, f * 4.3 - 0.7, f * 4.3 + (f < 4 ? 0.5 : 1), W, { roof: ROOF, flood: 0.5 });
    for (const F of S.around(ring)) if (F.L > 10) F.fins(0.4, F.L - 0.4, Math.round(F.L / 5.4), 0.7, -1.1, 0.12, 0, h, W, { flood: 0.5 });
  }
  const F = S.face([-71.7, 93.9], [-71.7, 66.6], [-80, 80]);
  F.sign('ΔΗΜΑΡΧΕΙΟ ΛΑΡΙΣΑΣ', F.L / 2, 0.1, 4.1, 0.9, 0x2a4a72, { glow: 0.8 }), flag(F, 3, 1.4, 0, 'gr', 7.5), flag(F, 5, 1.4, 0, 'eu', 7.5);
}
/** The officers' club at the corner of Kyprou, rounded towards the square. */
function club(S, own) {
  const ring = own[0].rings[0];
  palace(S, ring, { h: 13.4, floors: 3, wall: 0xecd9ae, bay: 3.2, balconies: [1], cornice: 0.8 });
  const F = S.face([11, -63.8], [35.7, -65.8], mean(ring));
  F.sign('ΛΕΣΧΗ ΑΞΙΩΜΑΤΙΚΩΝ', F.L / 2, 0.2, 12, 0.8, 0x4a3d28, { glow: 0.6, serif: 1 }), flag(F, F.L / 2, -0.6, 14.5, 'gr', 5);
}
/** The Divani Palace by the ancient theatre: white storeys with a balcony to every room. */
function divani(S, own) {
  const ring = own[0].rings[0], W = 0xf1ede3, H = 3.2;
  S.prism(grow(ring, -1), 0, 4.6, 0x2b343b, { pat: [GLASS, 2.6, 4.4], lit: 0.9 }), S.prism(grow(ring, 0.5), 4.3, 5, W, { flood: 0.6 }), S.prism(grow(ring, -1.2), 5, 5 + H * 6, 0xe4ddcd, { pat: [PUNCHED, 3.5, H], from: 5, roof: ROOF, lit: 0.5 });
  for (const F of S.around(ring)) {
    if (F.L < 8) continue;
    const n = Math.round(F.L / 3.5);
    for (let f = 0; f < 6; f++) F.box(0.2, F.L - 0.2, -1.3, 0, 4.9 + f * H, 5.1 + f * H, W), F.box(0.2, F.L - 0.2, -0.12, 0, 5.1 + f * H, 6 + f * H, W, { flood: 0.5 });
    F.fins(0.2, F.L - 0.2, n, 0.18, -1.3, -0.05, 5, 5 + H * 6, W);
  }
  S.prism(ring, 5 + H * 6, 6.1 + H * 6, W, { roof: ROOF, flood: 0.6 });
  const F = S.face([-59, -164.9], [-23.6, -157.8], mean(ring)), B = S.face([-19.6, -157.3], [-19.3, -143.6], mean(ring));
  F.sign('DIVANI PALACE LARISSA', F.L / 2, 0.1, 25.7, 1.3, 0x23508c, { glow: 1 }), B.sign('DIVANI PALACE', B.L / 2, 0.55, 4.55, 0.6, 0xc9a24a, { glow: 1 });
}
/** A two-storey house of the time when the town was new to Greece. */
function mouson(S, own) {
  const ring = own[0].rings[0];
  palace(S, ring, { h: 9.8, floors: 2, wall: 0xe8c48c, bay: 2.9, balconies: [1], cornice: 0.6 });
}
/** The mill of Pappas, 1893, with two floors more from the 1920s: five storeys of windows in rows round a yard with stone paving. */
function mill(S, own) {
  const ring = own[0].rings[0], W = 0xd9bd93, H = 3.7;
  const Q = S.face([157.1, -544.9], [150.6, -562.4], [180, -560]), main = Q.quad(0.2, 18.2, -29, -0.2), low = Q.quad(-0.4, 18.6, -50.5, -29);
  S.prism(grow(ring, -0.05), 0, 4.4, 0xcdb084, { pat: [PUNCHED, 3.2, 4], from: 0.4, roof: TILES });
  S.prism(grow(main, 0.12), 0, 1, RUBBLE), S.prism(main, 1, 1 + 5 * H, W, { pat: [PUNCHED, 2.9, H], from: 1, flood: 0.6, lit: 0.45 });
  for (let f = 1; f < 5; f++) S.prism(grow(main, 0.12), 1 + f * H - 0.14, 1 + f * H + 0.14, 0xb5714f, { flood: 0.6 });
  for (const E of S.faces(main)) for (const [a, b] of [[-0.12, 0.7], [E.L - 0.7, E.L + 0.12]]) E.box(a, b, -0.4, 0.15, 0, 1 + 5 * H, 0xb5714f, { flood: 0.6 });
  S.prism(grow(main, 0.5), 1 + 5 * H, 5 + 5 * H, 0x6d4a3a, { shape: 2, rh: 3.8, roof: TILES });
  S.prism(low, 0, 11.4, W, { pat: [PUNCHED, 3, H], from: 0.4, flood: 0.5, lit: 0.4 }), S.prism(grow(low, 0.4), 11.4, 14.4, 0x6d4a3a, { shape: 2, rh: 2.8, roof: TILES });
  const E = S.faces(main).reduce((a, f) => (f.n[1] > a.n[1] ? f : a));
  E.sign('ΜΥΛΟΣ ΤΟΥ ΠΑΠΠΑ', E.L / 2, 0.15, 1 + 4 * H + 0.2, 1.3, 0x5a3426, { glow: 0.8, serif: 1 }), doorway(E, E.L / 2, { w: 3.6, h: 4, trim: 0xe6d8bb, steps: 2, door: 0x4a2f22 });
  // the chimney of the steam engine
  const [x, z] = Q.at(21, -44);
  S.prism(circle(x, z, 1.9, 8), 0, 4, BRICK, { pat: [SLABS, 0.5, 0.25] }), S.prism(circle(x, z, 1.35, 16), 4, 15, BRICK, { flood: 0.7 }), S.prism(circle(x, z, 1.1, 16), 15, 26, BRICK, { flood: 0.7 }), S.prism(circle(x, z, 1.4, 16), 25.4, 26.4, 0x8a4f3a, { flood: 0.7 });
}
/** The other end of the yard, the cafés and the puppets. */
const shed = (wall, name) => (S, own) => {
  const ring = own[0].rings[0], q = rect(ring);
  S.prism(ring, 0, 6.4, wall, { pat: [ARCHED, 3.4, 5], from: 0.5, roof: TILES, lit: 0.7, flood: 0.5 }), S.prism(grow(q, 0.4), 6.4, 9, 0x6d4a3a, { shape: 1, rh: 2.4, roof: TILES });
  if (name) { const F = S.faces(q).reduce((a, f) => (f.n[1] * f.L > a.n[1] * a.L ? f : a)); F.sign(name, F.L / 2, 0.1, 5.4, 0.8, 0x5a3426, { glow: 1 }); }
};
/** The railway station: a long low house beside the lines, its hall in the middle. */
function station(S, own) {
  const ring = own[0].rings[0], F = S.face([499.8, 1004.2], [629, 958], [560, 940]), W = 0xeadcc0, trim = 0xf5efe2;
  S.prism(ring, 0, 8.4, W, { pat: [PUNCHED, 3.6, 4], from: 0.4, roof: TILES, flood: 0.55, lit: 0.6 }), S.prism(grow(ring, 0.5), 8.2, 8.8, trim, { roof: ROOF }), S.prism(grow(ring, 0.1), 0, 0.9, RUBBLE);
  const N = S.face([529.4, 980.1], [613, 948.4], [575, 975]), m = N.L * 0.52, v = 1;
  N.box(m - 11, m + 11, -21, v + 0.6, 8.4, 12.6, W, { roof: ROOF, flood: 0.6 }), N.box(m - 9.5, m + 9.5, v, v + 0.8, 0.6, 11.4, 0x2b3942, { pat: [GLASS, 1.9, 3.4], lit: 0.95 }), N.fins(m - 9.6, m + 9.6, 5, 0.6, v, v + 1.3, 0, 12.8, trim, { flood: 0.7 }), N.box(m - 11.4, m + 11.4, -21.4, v + 1.5, 12.6, 13.3, trim, { roof: ROOF, flood: 0.7 });
  N.box(m - 12, m + 12, v, v + 5, 4, 4.4, trim), N.sign('ΛΑΡΙΣΑ', m, v + 1.55, 12.62, 1.5, 0x23508c, { glow: 1 });
  F.box(2, F.L - 6, -2, 5.5, 4.2, 4.6, 0xd9d5ca), F.columns(range(6, F.L - 10, 16), 4.6, 0.16, 0, 4.2, 0x5b6a70, 8); // over the platform
  F.sign('ΛΑΡΙΣΑ   LARISSA', F.L / 2, 5.5, 4.65, 0.7, 0x23508c, { glow: 0.8 });
}
/** The town theatre, the offices of the Region, the two museums: plain blocks of their decades. */
const block = ({ wall, h, floors, pat = PUNCHED, bay = 3.4, name, a, b, col = 0x3a3a38, trim = 0xf3eee2, more }) => (S, own) => {
  const ring = own[0].rings[0], H = (h - 0.8) / floors, F = S.face(a, b, mean(ring));
  S.prism(grow(ring, 0.1), 0, 0.8, 0xb8b1a2), S.prism(ring, 0.8, h, wall, { pat: [pat, bay, H], from: 0.8, roof: ROOF, flood: 0.5, lit: 0.45 }), S.prism(grow(ring, 0.3), h - 0.3, h + 0.8, trim, { roof: ROOF, flood: 0.5 });
  if (name) F.sign(name, F.L / 2, 0.35, h - 0.1, Math.min(1.2, (F.L * 1.3) / name.length), col, { glow: 0.8 });
  more?.(S, F, ring);
};
const hallTop = (S, F, ring) => { S.prism(grow(rect(ring), -8), 0, 19, 0xcabfa9, { pat: [SLABS, 3, 1.5], roof: ROOF }), F.box(3, F.L - 3, -0.2, 0.12, 0.8, 8.6, 0x2b3942, { pat: [GLASS, 2.1, 3.9], lit: 0.95 }), F.fins(3, F.L - 3, 7, 0.5, 0, 0.9, 0, 9, WHITE); };
/** The gallery with the paintings that a doctor of the town gave it, 2003: brick, and steel columns in red and blue. */
const columns = (S, F, ring) => { for (const E of S.around(ring)) if (E.L > 9) for (const [k, u] of range(1.2, E.L - 1.2, Math.max(2, Math.round(E.L / 5))).entries()) S.prism(circle(...E.at(u, 0.9), 0.32, 12), 0, 12.4, k % 2 ? 0x2a55a8 : 0xc2332b, { flood: 0.9 }); };

// ---------------------------------------------------------------- monuments and grounds
/** Where Hippocrates died, by tradition: white steps, and the statue of dressLarissa on top of them. */
function hippocrates(S, own) {
  const q = rect(own[0].rings[0]);
  [[0, 0.45], [-1, 0.9], [-2, 1.35], [-3.4, 1.8]].forEach(([d, h]) => S.prism(grow(q, d), 0, h, h < 1 ? 0xe6e1d6 : WHITE, { flood: 0.8 }));
}
/** To the National Resistance: a round court sunk in the grass of Alkazar. */
function resistance(S) {
  const [x, z] = [-389.4, -685.5], o = { flood: 0.7, lit: 0 };
  S.y = S.H(x, z) + 0.1;
  S.prism(circle(x, z, 20, 40), 0, 0.2, 0xd6cfbf, o), S.prism(circle(x, z, 5, 28), 0, 0.5, MARBLE, o);
  for (let k = 0; k < 9; k++) { const a = 0.35 + (k / 9) * 6.2832; S.prism(sector(x, z, 18.4, 19.4, a, a + 0.46, 5), 0, 1.4 + (k % 3) * 0.7, k % 2 ? 0xe2dac8 : 0xcfc5b1, { ...o, pat: [SLABS, 1.4, 0.7] }); }
}
/** The Victory monument below the Bezesteni, ten metres of it. */
function victory(S, own) {
  const q = rect(own[0].rings[0]), [F] = S.faces(q), D = S.faces(q)[1].L;
  S.prism(grow(q, 1.2), 0, 0.4, 0xd9d2c2), S.prism(q, 0, 1.4, MARBLE, { flood: 0.9 });
  F.box(1, 4.4, -D + 1, -1, 1.4, 10, MARBLE, { pat: [SLABS, 1.7, 1.2], flood: 1, lit: 0 }), F.box(4.4, F.L - 1, -D + 1.8, -1.8, 1.4, 5, 0xe6ddca, { pat: [SLABS, 2.2, 1.2], flood: 1, lit: 0 });
  for (const v of [-1.78, -D + 1.66]) F.box(5.2, F.L - 1.8, v, v + 0.12, 2, 4.4, 0x5a5140, { pat: [ROUGH, 0.5, 0.8], flood: 1, lit: 0 });
}
/** The garden theatre of Alkazar, open to the summer. */
function garden(S) {
  const [x, z] = [-367.8, -528.8];
  S.y = S.H(x, z) + 0.12;
  cavea(S, x, z, { r0: 11, rows: 12, run: 1.33, rise: 0.42, a: -1.12, b: 1.98, stairs: 5, col: 0xcfcac0 });
  const F = S.face([-359.5, -553.5], [-383.5, -506.5], [-350, -522]);
  F.box(8, F.L - 8, -3, 5, 0, 1.2, 0x6b5a48, { flood: 0.4 }), F.box(8, F.L - 8, 4.6, 5.4, 0, 7.5, 0xbfb8a8, { pat: [SLABS, 3, 1.5], flood: 0.4 });
}
/** The old ground by the river, where the title of 1988 was won. */
function alkazar(S, own) {
  const ring = own[0].rings[0], wine = 0x8a1f33, F = S.face([-436.2, -1179], [-376.2, -1072], mean(ring)), W = 0xdcd6c8;
  stands(S, ring, { rows: 7, run: 2.25, top: 8.6, low: 1.6, cols: [wine, 0xe8e4da, 0xc9c4b7], wall: W, pat: [SLABS, 4.4, 2.8] });
  // the covered side
  F.box(6, F.L - 6, -9, 0.2, 0, 11.4, W, { pat: [SLABS, 4.6, 3.6], flood: 0.4 }), F.box(5, F.L - 5, -14, 1.2, 15.6, 16.1, 0xf0efea, { flood: 0.5 }), F.fins(7, F.L - 7, 10, 0.4, -0.6, 0, 11.4, 15.6, 0xf0efea), F.box(6, F.L - 6, 0, 0.4, 9.6, 11.6, wine, { flood: 0.7 });
  F.sign('ΣΤΑΔΙΟ ΑΛΚΑΖΑΡ', F.L / 2, 0.45, 9.9, 1.4, 0xf6f4ee, { glow: 1 });
  const [cx, cz] = mean(ring);
  for (const [x, z] of [[-446, -1200], [-378, -1064], [-316, -1262], [-248, -1132]]) S.prism(circle(x, z, 0.5, 8), 0, 32, 0xb9bdbe), lamp(S, x, z, cx, cz, 32);
}
function lamp(S, x, z, cx, cz, y) { const l = Math.hypot(cx - x, cz - z), d = [(cz - z) / l, -(cx - x) / l], F = S.face([x - d[0] * 3, z - d[1] * 3], [x + d[0] * 3, z + d[1] * 3], [x * 2 - cx, z * 2 - cz]); F.box(0, 6, -0.2, 0.2, y - 1, y + 3, 0xdfe3e4, { pat: [GLASS, 1, 1], lit: 1, flood: 0.6 }); }
/** The arena of 2010: four steep stands close to the pitch, a white roof hung over all seventeen thousand seats. */
function arena(S, own) {
  S.block(own[0].rings[0]);
  const [ring, pitch] = [own[0].rings[0], [[-1466, 2488], [-1390, 2487], [-1388, 2611], [-1464, 2612]]], wine = 0x7d1a30, W = 0xe9e7e1;
  // seats: from the edge of the pitch outwards and up
  for (const F of S.faces(pitch)) for (let k = 0; k < 9; k++) F.box(0, F.L, k * 2.45, (k + 1) * 2.45, 0, 1.6 + k * 1.35, 0xb9b6ae, { roof: k % 3 === 1 ? 0xeceae4 : wine });
  for (const F of S.around(ring)) F.box(0, F.L, -1, 0, 0, 5.2, 0x343c42, { pat: [GLASS, 3, 5], lit: 0.6 }), F.box(-0.4, F.L + 0.4, -1, 0.4, 5.2, 6.2, W, { flood: 0.7 }), F.box(0, F.L, -1, 0, 6.2, 13.4, wine, { pat: [LOUVRE, 6, 0.6], flood: 0.7, lit: 0.2 });
  S.prism(grow(ring, 1.6), 18.2, 19.2, 0xf4f3ef, { roof: 0xf4f3ef, holes: [grow(pitch, 1.5)], flood: 0.8 });
  for (const F of S.around(ring)) if (F.L > 20) { const n = Math.round(F.L / 11); F.fins(0.5, F.L - 0.5, n, 0.5, 0, 1.3, 0, 23, W, { flood: 0.8 }); F.box(0, F.L, 0.4, 1, 22.6, 23.2, W, { flood: 0.8 }); }
  for (const [a, b] of [[[-1508, 2488], [-1507, 2613]], [[-1332.6, 2610.7], [-1334, 2485]]]) { const F = S.face(a, b, mean(pitch)); F.sign('AEL FC ARENA', F.L / 2, 0.15, 14, 3.4, 0xf6f4ee, { glow: 1 }); }
}

/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const LARISSA = [
  ["Α' Αρχαίο Θέατρο Λάρισας", ['w134388481'], theatre],
  ['Σκηνή αρχαίου θεάτρου', ['r13136745'], stage],
  ["Β' Αρχαίο Θέατρο Λάρισας", ['w134633427'], second],
  ['Μπεζεστένι', ['w396037214'], bezesteni],
  ['Παλαιοχριστιανική Βασιλική', [], basilica, [[-45, -291], [-5, -291], [-5, -331], [-45, -331]]],
  ['Άγιος Αχίλλιος', ['w135394675'], achillios],
  ['Καμπαναριό Αγίου Αχιλλίου', ['w598285001'], belfry],
  ['Γενί Τζαμί', ['w135399943'], mosque],
  ['Συναγωγή', ['w156016319'], synagogue],
  ['Άγιος Νικόλαος', ['w135401060'], parish({ a: [-120.6, 480.5], b: [-116.3, 504.3], depth: 38, wall: 0xe6cfa4 })],
  ['Άγιος Κωνσταντίνος', ['w136168232'], parish({ a: [737.6, 103.2], b: [739.6, 130.8], depth: 32, wall: 0xd9a883 })],
  ['Δικαστικό Μέγαρο', ['r13371745'], courts],
  ['Δημαρχείο', ['w420627468', 'w977356370'], cityHall],
  ['Λέσχη Αξιωματικών', ['w1157290020'], club],
  ['Divani Palace', ['w155197539'], divani],
  ['Οικία Μουσών', ['w486284686'], mouson],
  ['Μύλος του Παππά', ['w155197540'], mill],
  ['Μύλος 1927', ['w142062927'], shed(0xd3b58a, 'ΜΥΛΟΣ 1927')],
  ['Κουκλοθέατρο', ['w363875349'], shed(0xdcc49b)],
  ['Σταθμός', ['w442355147'], station],
  ['Δημοτικό Θέατρο ΟΥΗΛ', ['w384312099'], block({ wall: 0xe3dac6, h: 13, floors: 3, pat: SLABS, name: 'ΔΗΜΟΤΙΚΟ ΘΕΑΤΡΟ', a: [-228.6, 304.8], b: [-180.3, 307], more: hallTop })],
  ['Περιφέρεια Θεσσαλίας', ['w585813445'], block({ wall: 0xeae0c8, h: 15.6, floors: 4, name: 'ΠΕΡΙΦΕΡΕΙΑ ΘΕΣΣΑΛΙΑΣ', a: [-129.6, 322.2], b: [-129.7, 309.1] })],
  ['Πινακοθήκη Κατσίγρα', ['w134242667'], block({ wall: 0xb8674a, h: 11.4, floors: 3, name: 'ΔΗΜΟΤΙΚΗ ΠΙΝΑΚΟΘΗΚΗ', a: [-1423.1, 1708.8], b: [-1405.5, 1740.1], more: columns, trim: 0xd9d5cb })],
  ['Διαχρονικό Μουσείο', ['w134407079'], block({ wall: 0xe4d6b8, h: 9.6, floors: 2, pat: SLABS, bay: 2.6, name: 'ΔΙΑΧΡΟΝΙΚΟ ΜΟΥΣΕΙΟ', a: [-1877.2, 2253.2], b: [-1876.5, 2219.7] })],
  ['Μνημείο Ιπποκράτη', ['w155581145'], hippocrates],
  ['Μνημείο Εθνικής Αντίστασης', ['w396126532'], resistance],
  ['Μνημείο Νίκης', [], victory, [[-99.1, -400.6], [-99.7, -395.4], [-82, -393.3], [-81.4, -398.6]]],
  ['Κηποθέατρο Αλκαζάρ', ['w31658498'], garden],
  ['Στάδιο Αλκαζάρ', ['r12311413', 'w169304571'], alkazar],
  ['AEL FC Arena', [], arena, [[-1334.1, 2485.3], [-1332.6, 2610.7], [-1384.5, 2611.3], [-1384.2, 2636.5], [-1467.1, 2637.5], [-1467.3, 2613], [-1507.1, 2613.4], [-1508.5, 2487.8], [-1470.2, 2487.3], [-1470.5, 2461.9], [-1387.7, 2460.9], [-1387.4, 2485.9]]],
];
