// The buildings one knows Kavala by. Same table and same words as in famous.mjs, which adds these for that city.
import * as G from './geo.mjs';
import { balcony, crown, flag, gable, pane } from './centre.mjs';
import { ARCHED, NEO, ROUGH, SHUTTERS, TILES, WHITE, circle, doorway, grow, palace, range, rect } from './site.mjs';

const GRANITE = 0xc3b49a, BRICK = 0xa9735a, LEAD = 0x8b9092, SLATE = 0x59626a, ROOF = 0xb4aca0, WOOD = 0x5f4230;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const longest = (S, ring) => S.around(ring).reduce((a, f) => (f.L > a.L ? f : a));
const far = (x, z, r, a) => [x + Math.cos(a) * r, z + Math.sin(a) * r];
/** The wall that looks most towards (dx, dz), of those longer than `least`. */
const towards = (S, ring, dx, dz, least = 5) => S.around(ring).filter((F) => F.L > least).reduce((a, f) => (f.n[0] * dx + f.n[1] * dz > a.n[0] * dx + a.n[1] * dz ? f : a));
const ball = (S, x, z, r, y, rise, col, n = 20) => S.prism(circle(x, z, r, n), y, y + rise, col, { shape: 5, rh: rise - 0.05, roof: col });

// ---------------------------------------------------------------- Kamares
/** Where the middle of each pier stands, from the castle hill in the south to the slope across the valley. */
const PIERS = [[349, 33.6], [341.6, 20.4], [338, 8], [336.55, -4.2], [336.25, -18], [336.1, -30.3], [335.95, -42.8], [335.8, -55], [335.85, -66.75], [335.95, -78.9], [336.05, -91.35], [337.2, -104], [341.6, -116], [348, -126.5], [354.9, -136.1], [362.1, -145.4], [369.9, -155.1], [377.2, -164.5], [382.5, -174.5], [387.5, -184.5], [392.7, -195], [397.3, -206.7], [397.7, -218.4]];
/**
 * The aqueduct, about 1530, on older foundations: 270 m long and 25 m high at its deepest, of granite from the hill with thin courses of brick.
 * Eighteen piers, sixty arches of four sizes: a tall one between two piers, a smaller one over it, and slits in the piers themselves.
 */
function kamares(S) {
  const half = 2.8, D = [-1.65, 1.65], TOP = 25, DECK = 17.2, o = { pat: [ROUGH, 0.9, 0.42], flood: 0.95, lit: 0 }, red = { flood: 0.9 };
  S.y = 18; // the ground under the lowest of them; the water ran level, so everything is measured from there
  const ground = ([x, z]) => S.H(x, z) - S.y;
  /** An opening r to each side of u: a ring of brick, a little proud of the wall, and granite above it up to `top`. */
  const arch = (F, u, r, spring, top, n, ring) => {
    const at = (k) => [-r * Math.cos((Math.PI * k) / n), r * Math.sin((Math.PI * k) / n)];
    for (let k = 0; k < n; k++) {
      const [[a, p], [b, q]] = [at(k), at(k + 1)];
      F.beam(u + a, spring + p, u + b, spring + q, Math.abs(q - p) + ring, D[0] - 0.05, D[1] + 0.05, BRICK, red);
      F.box(u + a, u + b, ...D, spring + Math.max(p, q) + 0.02, top, GRANITE, o);
    }
  };
  for (let i = 0; i + 1 < PIERS.length; i++) {
    const p = PIERS[i], q = PIERS[i + 1], c = [(p[0] + q[0]) / 2 - 20, (p[1] + q[1]) / 2], F = S.face(p, q, c), L = F.L, m = L / 2, g = Math.min(ground(p), ground(q)), low = g - 1.5, open = m - half;
    const deep = Math.max(ground(p), ground(q), ground(F.at(m, 0))) < 10;
    // half a pier at both ends, with the slits between the two halves
    for (const [a, b, s] of [[0, half, 0], [L - half, L, 1]]) {
      const slit = 0.55, [u0, u1] = s ? [a, b - slit] : [a + slit, b], [v0, v1] = s ? [L - slit, L + 0.3] : [-0.3, slit];
      F.box(u0, u1, ...D, low, TOP, GRANITE, o);
      F.box(v0, v1, ...D, low, deep ? 11.4 : DECK, GRANITE, o);
      if (deep) F.box(v0, v1, ...D, 15.4, DECK, GRANITE, o), F.box(v0, v1, D[0] - 0.04, D[1] + 0.04, 15.15, 15.5, BRICK, red);
      F.box(v0, v1, ...D, DECK, DECK + 1.5, GRANITE, o), F.box(v0, v1, ...D, 22.4, TOP, GRANITE, o), F.box(v0, v1, D[0] - 0.04, D[1] + 0.04, 22.2, 22.5, BRICK, red);
      // courses of brick, and the ledges where the scaffolds stood
      for (let y = Math.ceil((g + 2) / 2.6) * 2.6; y < DECK - 1; y += 2.6) F.box(s ? a : a - 0.2, s ? b + 0.2 : b, D[0] - 0.03, D[1] + 0.03, y, y + 0.2, 0xb08468, red);
      if (deep) F.box(s ? a - 0.02 : a - 0.2, s ? b + 0.2 : b + 0.02, D[0] - 0.22, D[1] + 0.22, low, g + 1.6, 0xb5a78e, o);
    }
    if (deep) arch(F, m, open, DECK - 0.9 - open, DECK, 12, 0.5);
    else F.box(half - 0.1, L - half + 0.1, ...D, low, DECK, GRANITE, o);
    F.box(-0.2, L + 0.2, D[0] - 0.12, D[1] + 0.12, DECK - 0.15, DECK + 0.2, 0xcfc2a9, o);
    F.box(half - 0.1, L - half + 0.1, ...D, DECK, DECK + 0.9, GRANITE, o);
    arch(F, m, open - 0.35, 23.4 - open, TOP, 10, 0.42);
    for (const [a, b] of [[half - 0.1, half + 0.36], [L - half - 0.36, L - half + 0.1]]) F.box(a, b, ...D, DECK, TOP, GRANITE, o);
    F.box(-0.2, L + 0.2, D[0] - 0.14, D[1] + 0.14, TOP - 0.1, TOP + 0.22, 0xcfc2a9, o), F.box(-0.2, L + 0.2, D[0] + 0.3, D[1] - 0.3, TOP + 0.2, TOP + 0.75, GRANITE, o);
  }
}

// ---------------------------------------------------------------- the castle
/** Merlons round the top of a tower. */
function merlons(S, x, z, r, y, n, col, o) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.2832, b = ((k + 0.58) / n) * 6.2832;
    S.prism([far(x, z, r, a), far(x, z, r, (a + b) / 2), far(x, z, r, b), far(x, z, r - 0.7, b), far(x, z, r - 0.7, a)], y, y + 1.4, col, o);
  }
}
/** The keep of 1425, round, in the wall between the two yards of the castle. */
function keep(S) {
  const [x, z] = [329.4, 198.9], o = { pat: [ROUGH, 0.9, 0.42], flood: 1, lit: 0 }, W = 0xc9b99d, h = 14.5;
  S.prism(circle(x, z, 5.9, 32), -2, 2.4, 0xb9aa90, o), S.prism(circle(x, z, 5.35, 32), 2.4, h, W, { ...o, roof: 0xb7a98d });
  for (const y of [4.6, 8.2, 11.8]) S.prism(circle(x, z, 5.4, 32), y, y + 0.35, 0xae8167, o);
  S.prism(circle(x, z, 5.8, 32), h - 0.5, h + 0.9, W, { ...o, roof: 0xb7a98d, holes: [circle(x, z, 5, 32)] }), merlons(S, x, z, 5.8, h + 0.9, 18, W, o);
  for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.2, F = S.face(far(x, z, 5.35, a - 0.07), far(x, z, 5.35, a + 0.07), [x, z]); F.box(F.L / 2 - 0.2, F.L / 2 + 0.2, -0.3, 0.05, 6 + (k % 3) * 2.4, 7.3 + (k % 3) * 2.4, 0x2a2622, { flood: 0.1 }); }
  flag(S.face([x - 1, z], [x + 1, z], [x, z + 3]), 1, 0, h, 'gr', 7);
}
/** The square tower at the corner of the walls. */
function corner(S, own) {
  const ring = own[0].rings[0], o = { pat: [ROUGH, 0.9, 0.42], flood: 0.9, lit: 0 }, W = 0xc6b698;
  S.prism(ring, -2, 11, W, { ...o, roof: 0xb7a98d }), S.prism(grow(ring, 0.3), 11, 11.9, W, { ...o, roof: 0xb7a98d, holes: [grow(ring, -0.5)] });
  for (const F of S.around(ring)) F.fins(0.3, F.L - 0.3, 3, 0.95, -0.45, 0.28, 11.9, 13.2, W, o);
}

// ---------------------------------------------------------------- Mehmet Ali
/** The Imaret that he gave to the town of his birth, 1817-21: kitchens, a school and rooms for three hundred, under rows of domes covered with lead, round three yards. */
function imaret(S, own) {
  const [ring, ...yards] = own[0].rings, wall = 0xeaddc2, trim = 0xf7f0df, base = Math.max(...ring.map((p) => S.H(...p))) - S.y, h = base + 5.4, o = { flood: 0.7, lit: 0.3 };
  // built on a terrace: what looks at the port stands high on its foundations
  S.prism(ring, -6, base + 0.4, 0xb9ab92, { pat: [ROUGH, 0.9, 0.45], holes: yards, flood: 0.6, lit: 0 });
  S.prism(ring, base + 0.4, h, wall, { roof: LEAD, holes: yards, ...o });
  S.prism(grow(ring, 0.4), h - 0.35, h, trim, { roof: LEAD, holes: yards, ...o }), S.prism(grow(ring, 0.65), h, h + 0.22, trim, { roof: LEAD, holes: yards, ...o });
  const street = [];
  for (const F of S.around(ring)) {
    if (F.L < 7) continue;
    const n = Math.round(F.L / 4.5), w = F.L / n, out = F.n[0] > 0.6; // the street is on the east
    if (out) street.push(F);
    for (let k = 0; k <= n; k++) F.box(Math.max(0, w * k - 0.3), Math.min(F.L, w * k + 0.3), 0, 0.2, base + 0.4 - (out ? 3 : 0), h - 0.35, trim, o);
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5);
      pane(F, u, 1.3, base + (out ? 2.9 : 1.5), base + (out ? 4.2 : 3.9), ARCHED, wall, { v: 0.02, flood: 0.7, lit: 0.55 });
      if (!out) pane(F, u, 1.2, base - 3.4, base - 1.2, ARCHED, 0xb9ab92, { v: 0.02, flood: 0.5, lit: 0.3 });
    }
  }
  // rooms: one dome each, along the outside and round every yard
  const put = [], room = (x, z, r) => {
    if (!G.pointInRing(x, z, ring) || yards.some((y) => G.pointInRing(x, z, y)) || [ring, ...yards].some((q) => q.some((a, i) => { const b = q[(i + 1) % q.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < r + 0.25; })) || put.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + r + 0.35)) return false;
    return put.push([x, z, r]), true;
  };
  // the two halls: where he had the boys taught, and where one prayed
  const halls = [];
  for (const [x, z, r] of [[204.6, 333, 4.5], [168, 279, 4.2]]) if (room(x, z, r)) halls.push([x, z, r]);
  for (const r of [1.85, 1.6]) for (const q of [ring, ...yards]) for (const F of S.around(q)) for (const v of [-(r + 0.5), r + 0.5]) { const n = Math.max(1, Math.floor(F.L / (2 * r + 0.55))); for (let k = 0; k < n; k++) room(...F.at((F.L * (k + 0.5)) / n, v), r); }
  for (let x = 155; x < 218; x += 1.3) for (let z = 262; z < 374; z += 1.3) room(x, z, 1.85);
  for (const [x, z, r] of put) {
    const big = r > 3;
    S.prism(circle(x, z, r + 0.12, big ? 8 : 12), h, h + (big ? 3 : 0.7), wall, { ...o, ...(big && { pat: [ARCHED, 2.1, 2.6], from: h + 0.2 }) });
    ball(S, x, z, r, h + (big ? 3 : 0.7), r * (big ? 0.8 : 0.82), LEAD, big ? 24 : 14);
    S.prism(circle(x, z, 0.09, 5), h + (big ? 3 : 0.7) + r * 0.78, h + (big ? 3 : 0.7) + r * 0.8 + (big ? 1.8 : 0.7), 0xb89a4a);
  }
  // chimneys of the kitchens and the rooms: tall, with a small hat of stone
  put.filter((p) => p[2] < 3).forEach(([x, z, r], k) => {
    if (k % 4) return;
    const [cx, cz] = [x + r + 0.3, z + r * 0.6];
    if (!G.pointInRing(cx, cz, ring) || yards.some((y) => G.pointInRing(cx, cz, y))) return;
    S.prism(circle(cx, cz, 0.36, 8), h, h + 3, trim, o), S.prism(circle(cx, cz, 0.5, 8), h + 3, h + 3.7, LEAD, { shape: 6, rh: 0.6, roof: LEAD });
  });
  // the gates on the street: a curved hood on marble, in the manner of Constantinople
  for (const F of street) for (const u of F.L > 30 ? [F.L * 0.3, F.L * 0.72] : [F.L / 2]) {
    const g = S.H(...F.at(u, 1.5)) - S.y;
    F.box(u - 2.1, u + 2.1, 0, 0.5, g - 0.5, h + 0.5, 0xf2ecde, { flood: 1 }), F.box(u - 1.15, u + 1.15, 0.45, 0.56, g, g + 2.9, 0x4b3322), F.box(u - 1.3, u + 1.3, 0.45, 0.62, g + 3.05, g + 3.75, 0x2f5a46, { flood: 1 });
    F.box(u - 2.6, u + 2.6, 0, 1.3, h + 0.5, h + 1.7, LEAD, { shape: 4, rh: 1.1, dir: (F.along() + 90) % 360, roof: LEAD });
  }
}
/** Where he was born, about 1769: two floors of an Ottoman mansion, the upper one out over the square on wooden struts. */
function konak(S, own) {
  const ring = own[0].rings[0], wall = 0xefe4cd;
  S.prism(ring, -1.5, 3.5, 0xd3c4a6, { pat: [ROUGH, 0.8, 0.4], flood: 0.5, lit: 0 });
  const up = grow(ring, 0.85);
  S.prism(up, 3.5, 7.2, wall, { pat: [SHUTTERS, 1.75, 3.6], from: 3.5, roof: TILES, flood: 0.6, lit: 0.6 }), S.prism(grow(ring, 0.95), 3.3, 3.6, WOOD), S.prism(grow(ring, 0.95), 6.95, 7.2, WOOD);
  S.prism(grow(ring, 1.7), 7.2, 9.6, WOOD, { shape: 2, rh: 2.2, roof: TILES });
  for (const F of S.around(ring)) {
    if (F.L < 4) continue;
    for (const u of range(0.4, F.L - 0.4, Math.max(2, Math.round(F.L / 2.4)))) F.box(u - 0.09, u + 0.09, 0, 0.8, 2.5, 3.35, WOOD, { shape: 3, rh: 0.8, dir: (F.along() + 270) % 360, roof: WOOD });
    for (const u of [F.L * 0.3, F.L * 0.7]) if (F.L > 7) F.box(u - 0.6, u + 0.6, 0, 0.06, 1, 2.35, 0xe6dcc6), F.box(u - 0.42, u + 0.42, 0, 0.09, 1.12, 2.23, 0x2a2f33), F.fins(u - 0.3, u + 0.3, 3, 0.03, 0.08, 0.12, 1.12, 2.23, 0x15181a);
  }
  const F = longest(S, ring);
  F.box(F.L / 2 - 1, F.L / 2 + 1, 0, 0.08, 0, 2.6, 0x4b3322);
}

// ---------------------------------------------------------------- mosques and churches
/** The mosque of Halil Bey, called the Old Music since the band of the town practised there: a cube of stone in stripes of brick, a dome, and glass in the floor over an older church. */
function halil(S, own) {
  const ring = rect(own[0].rings[0]), [x, z] = mean(ring), o = { pat: [ROUGH, 0.8, 0.4], flood: 0.6, lit: 0.1 }, wall = 0xd9b9a0;
  S.prism(ring, -1.5, 7.2, wall, { ...o, roof: LEAD });
  for (let y = 1; y < 7; y += 1.25) S.prism(grow(ring, 0.04), y, y + 0.3, BRICK, { flood: 0.5 });
  for (const F of S.around(ring)) if (F.L > 5) for (const u of [F.L * 0.28, F.L * 0.72]) pane(F, u, 1.3, 1.5, 3.8, ARCHED, wall, { v: 0.06, lit: 0.4 }), pane(F, u, 1.1, 4.7, 6.4, ARCHED, wall, { v: 0.06, lit: 0.4 });
  S.prism(grow(ring, 0.35), 7, 7.35, 0xe7d8bd, { roof: LEAD }), S.prism(circle(x, z, 5.1, 8), 7.3, 8.6, wall, o), ball(S, x, z, 4.9, 8.6, 3.7, TILES, 24);
}
/** Agios Nikolaos: the mosque of Ibrahim Pasha, about 1530, by the old harbour, a church since 1926. */
function nikolaos(S, own) {
  const ring = own[0].rings[0], F = towards(S, ring, -0.83, 0.55), D = S.around(ring).find((f) => Math.abs(f.n[0] * F.n[0] + f.n[1] * F.n[1]) < 0.3).L, m = F.L / 2, o = { pat: [ROUGH, 1, 0.45], flood: 0.7, lit: 0.1 }, wall = 0xd5c5a7;
  S.prism(ring, -1, 7.4, wall, { ...o, roof: TILES });
  for (const E of S.around(ring)) for (let k = 0, n = Math.round(E.L / 4.4); k < n; k++) pane(E, (E.L * (k + 0.5)) / n, 2, 1.4, 5.2, ARCHED, wall, { v: 0.05, lit: 0.5, flood: 0.8 });
  S.prism(grow(ring, 0.4), 7.1, 7.6, 0xe3d6bc, { roof: TILES });
  const [x, z] = F.at(m, -D / 2);
  F.box(m - 8.4, m + 8.4, -D / 2 - 8.4, -D / 2 + 8.4, 7.4, 11.4, wall, { ...o, roof: TILES });
  for (const s of [-1, 1]) for (const t of [-1, 1]) ball(S, ...F.at(m + s * 6.9, -D / 2 + t * 6.9), 1.9, 11.4, 1.7, 0x9a5c46, 14);
  S.prism(circle(x, z, 8.1, 28), 11.4, 13.6, wall, { pat: [ARCHED, 2.5, 2], from: 11.5, flood: 0.8, lit: 0.6 }), S.prism(circle(x, z, 8.4, 28), 13.4, 13.8, 0xe3d6bc), ball(S, x, z, 8.2, 13.8, 5.4, 0x9a5c46, 32);
  S.prism(circle(x, z, 0.1, 6), 19, 21.2, 0xc9a640), F.S.prism(F.quad(m - 0.7, m + 0.7, -D / 2 - 0.08, -D / 2 + 0.08), 20.2, 20.4, 0xc9a640);
  // the bell tower, on the foot of the minaret
  const t = F.quad(-0.5, 3.8, -3.8, 0.5);
  S.prism(t, 0, 19, wall, { ...o }), S.prism(grow(t, 0.02), 14.6, 18.6, wall, { pat: [ARCHED, 2.15, 3.9], from: 14.6, flood: 0.9, lit: 0.2 });
  for (const y of [7.4, 13.9, 18.8]) S.prism(grow(t, 0.3), y, y + 0.45, 0xe3d6bc);
  S.prism(grow(t, 0.15), 19.2, 22.6, TILES, { shape: 6, rh: 3.3, roof: TILES });
}
/** A church of 1860 to 1930: plaster, arched windows, a dome over the middle, two bell towers. west: which way its front looks. */
const church = ({ wall, trim = WHITE, h = 9.6, r = 4.6, west = [-1, 0], towers = 17, tiles = TILES, dome = true, apse = 0 }) => (S, own) => {
  const ring = own[0].rings[0], q = rect(ring), F = towards(S, q, ...west), D = S.faces(q).find((f) => Math.abs(f.n[0] * F.n[0] + f.n[1] * F.n[1]) < 0.3).L - apse, m = F.L / 2, o = { flood: 0.65, lit: 0.35 };
  S.prism(ring, -1.5, 1.1, 0xb8ab95), S.prism(ring, 1.1, h, wall, { pat: [ARCHED, 3.2, h - 3], from: 2, roof: tiles, ...o }), S.prism(grow(ring, 0.35), h - 0.35, h + 0.1, trim, { roof: tiles });
  F.box(m - F.L * 0.24, m + F.L * 0.24, -D, 0.1, h, h + 5.2, wall, { pat: [ARCHED, 2.8, 2.6], from: h + 0.2, shape: 1, rh: 2.4, dir: (F.along() + 90) % 360, roof: tiles, ...o });
  if (dome) {
    const v = -D * 0.6, [x, z] = F.at(m, v);
    F.box(0.2, F.L - 0.2, v - r, v + r, h, h + 5, wall, { pat: [ARCHED, 2.8, 2.6], from: h + 0.2, shape: 1, rh: 2.2, dir: F.along(), roof: tiles, ...o });
    S.prism(circle(x, z, r, 20), h + 3, h + 8, wall, { pat: [ARCHED, (r * 6.2832) / 12, 3.3], from: h + 4.6, flood: 0.8, lit: 0.6 }), S.prism(circle(x, z, r + 0.35, 20), h + 7.9, h + 8.3, trim), ball(S, x, z, r + 0.15, h + 8.3, r * 0.92, tiles === TILES ? TILES : LEAD, 28);
    S.prism(circle(x, z, 0.09, 6), h + 8 + r * 0.9, h + 10.6 + r * 0.9, 0xc9a640), F.box(m - 0.6, m + 0.6, v - 0.07, v + 0.07, h + 9.7 + r * 0.9, h + 9.9 + r * 0.9, 0xc9a640);
  }
  if (towers) for (const u of [2, F.L - 2]) {
    const t = F.quad(u - 2.1, u + 2.1, -3.9, 0.3);
    S.prism(t, 0, towers, wall, { flood: 0.7 }), S.prism(grow(t, 0.02), towers - 5, towers - 0.6, wall, { pat: [ARCHED, 2.1, 4.2], from: towers - 5, flood: 0.8, lit: 0.1 });
    for (const y of [h, towers - 5.3, towers - 0.3]) S.prism(grow(t, 0.28), y, y + 0.4, trim);
    const [x, z] = F.at(u, -1.8);
    S.prism(circle(x, z, 1.7, 10), towers, towers + 1.3, wall), ball(S, x, z, 1.85, towers + 1.3, 1.9, tiles === TILES ? TILES : LEAD, 14);
  }
  doorway(F, m, { w: 4.4, h: 5.6, door: 0x5a3a26, trim, steps: 4 });
};

// ---------------------------------------------------------------- the tobacco merchants
/** The town hall, 1895: Baron Pierre Herzog of Budapest dealt in tobacco and wanted a small Hungarian castle to live in. */
function townHall(S, own) {
  const ring = own[0].rings[0], wall = 0xf0e7d2, stone = 0xfaf6ea, front = S.face([-281.3, -180.6], [-304.3, -175.9], mean(ring)), back = S.face([-308.2, -194.8], [-285.2, -199.5], mean(ring)), h = 12.6;
  S.prism(grow(ring, 0.18), -1, 1.5, 0xb9b0a0), S.prism(ring, 1.5, h, wall, { pat: [NEO, 2.9, 5.5], from: 1.5, roof: SLATE, flood: 0.8, lit: 0.5 });
  for (const y of [6.8, h - 0.5]) S.prism(grow(ring, 0.2), y, y + 0.35, stone, { flood: 0.8, roof: SLATE });
  // battlements, and a steep roof of slate behind them
  for (const E of S.around(ring)) if (E.L > 3) E.box(0, E.L, -0.35, 0.22, h - 0.15, h + 0.75, stone, { flood: 0.8 }), E.fins(0.4, E.L - 0.4, Math.max(1, Math.round(E.L / 1.5)), 0.75, -0.35, 0.22, h + 0.75, h + 1.55, stone, { flood: 0.8 });
  S.prism(grow(rect(ring), -1.7), h, h + 5, SLATE, { shape: 2, rh: 4.8, roof: SLATE });
  // pointed windows over the lower ones, each under its own gable
  for (const E of [front, back]) for (const u of [E.L * 0.24, E.L * 0.5, E.L * 0.76]) {
    E.box(u - 1.15, u + 1.15, 0, 0.18, 7.4, 11, stone, { flood: 0.9 }), pane(E, u, 1.7, 7.7, 10.7, ARCHED, stone, { v: 0.2, flood: 0.9, lit: 0.7 }), gable(E, u - 1.35, u + 1.35, -0.1, 0.3, 11, 1.3, stone);
  }
  // round turrets at the corners, like pencils
  const turret = (x, z, r, y0, y1, tip) => {
    S.prism(circle(x, z, r, 14), y0, y1, wall, { pat: [ARCHED, 1.5, 3.2], from: y1 - 3.7, flood: 0.9, lit: 0.6 }), S.prism(circle(x, z, r + 0.25, 14), y1 - 4.2, y1 - 3.9, stone), S.prism(circle(x, z, r + 0.3, 14), y1 - 0.3, y1 + 0.25, stone);
    S.prism(circle(x, z, r + 0.35, 14), y1 + 0.25, y1 + 0.25 + tip, SLATE, { shape: 6, rh: tip - 0.05, roof: SLATE }), S.prism(circle(x, z, 0.06, 5), y1 + tip, y1 + tip + 1.4, 0xc9a640);
  };
  turret(...front.at(0.6, -0.4), 2, -1, 17.4, 5.6), turret(...front.at(front.L - 0.6, -0.4), 1.5, 4.6, 15.4, 4.4), turret(...back.at(0.4, -0.3), 1.4, 4.6, 15, 4.2), turret(...back.at(back.L - 0.4, -0.3), 1.4, 4.6, 15, 4.2);
  // the bay over the door, with the arms of the family
  const m = front.L * 0.5;
  front.box(m - 2.1, m + 2.1, 0, 1.5, 0, 6.6, stone, { flood: 0.9 }), pane(front, m, 2.6, 0.9, 5, ARCHED, stone, { v: 1.52, lit: 0.8 }), balcony(front, m - 2.4, m + 2.4, 6.8, { out: 1.9, stone: true, col: stone });
  gable(front, m - 3, m + 3, -1.2, 0.35, h + 0.4, 4.2, wall), front.box(m - 0.6, m + 0.6, 0.35, 0.45, h + 0.9, h + 2.3, 0xb9975a);
  front.steps(m - 2.4, m + 2.4, 1.5, 5, 0xe0d9ca), flag(front, m - 1.2, 1.7, 7, 'gr'), flag(front, m + 1.2, 1.7, 7, 'eu');
}
/** The house of Adolf Wix, 1906: smaller, with one tower, the palms before it. */
function wix(S, own) {
  const ring = own[0].rings[0], wall = 0xf0dfa9, h = 10.4, F = towards(S, ring, 0, 1, 6.5);
  S.prism(grow(ring, 0.15), -1, 1.3, 0xb9b0a0), S.prism(ring, 1.3, h, wall, { pat: [NEO, 2.7, 4.55], from: 1.3, roof: SLATE, flood: 0.7, lit: 0.5 }), S.prism(grow(ring, 0.15), 5.7, 6, WHITE), S.prism(grow(ring, 0.6), h - 0.4, h + 0.1, WHITE, { roof: SLATE });
  S.prism(grow(rect(ring), -0.4), h, h + 4.2, SLATE, { shape: 2, rh: 4, roof: SLATE });
  const t = F.quad(-0.3, 4, -4, 0.3);
  S.prism(t, 0, 15.2, wall, { pat: [ARCHED, 2.1, 4.4], from: 1.6, flood: 0.8, lit: 0.5 });
  for (const y of [5.7, 10.3, 14.9]) S.prism(grow(t, 0.25), y, y + 0.35, WHITE);
  S.prism(grow(t, 0.45), 15.2, 20.6, SLATE, { shape: 6, rh: 5.2, roof: SLATE }), balcony(F, F.L * 0.55, F.L * 0.9, 5.9, { out: 1.1 });
}
/** Urns or figures on posts along the edge of a roof. */
const finials = (F, us, y, col = WHITE) => us.forEach((u) => { F.box(u - 0.4, u + 0.4, -0.75, 0.05, y, y + 1.3, col); const [x, z] = F.at(u, -0.35); F.S.prism(circle(x, z, 0.3, 8), y + 1.3, y + 2.3, col), ball(F.S, x, z, 0.26, y + 2.2, 0.5, col, 8); });
/** The club of the merchants, "Megali Leschi", 1909: a little opera house. */
function leschi(S, own) {
  const ring = own[0].rings[0], wall = 0xf3e3bd, F = towards(S, ring, 0.42, 0.9, 20), h = 13;
  palace(S, ring, { h, floors: 2, wall, bay: 3.6, base: 1.4, cornice: 0.9, balconies: [1], flood: 0.7 });
  const m = F.L / 2;
  F.box(m - 6, m + 6, -4, 1, 0, h + 1.2, wall, { flood: 0.8, roof: ROOF });
  for (const u of [-3.8, 0, 3.8]) pane(F, m + u, 2.4, 7.6, 12, ARCHED, wall, { v: 1.03, lit: 0.9, flood: 0.8 }), pane(F, m + u, 2.4, 1.3, 5.6, ARCHED, wall, { v: 1.03, lit: 0.8, flood: 0.8 });
  F.columns([m - 5.7, m - 1.9, m + 1.9, m + 5.7], 1.5, 0.36, 7, 12.6, WHITE), F.box(m - 6.4, m + 6.4, 0, 2.2, 6.4, 7, WHITE), balcony(F, m - 6.2, m + 6.2, 7, { out: 2.2, stone: true, col: WHITE }), F.box(m - 6.6, m + 6.6, 0, 2, 12.6, 13.4, WHITE);
  F.pediment(m - 6.4, m + 6.4, -2, 1.9, 13.4, 3, WHITE, wall), finials(F, [1, 6, 11, F.L - 11, F.L - 6, F.L - 1].filter((u) => Math.abs(u - m) > 6.8), h + 1.1), F.steps(m - 5.4, m + 5.4, 1, 6, 0xe6e1d6);
}
/** The house of Dimitrios Tokos, 1879: three floors and a gable like a wave. The first Greek flag of 1913 flew here. */
function tokos(S, own) {
  const ring = own[0].rings[0], wall = 0xe9c9a4, F = towards(S, ring, 0.1, 1, 12), h = 15.4;
  palace(S, ring, { h, floors: 3, wall, bay: 2.9, base: 1.2, cornice: 0.8, balconies: [1, 2], flood: 0.7 });
  const m = F.L / 2;
  F.box(m - 3.6, m + 3.6, -1, 0.3, h, h + 1.6, wall, { flood: 0.8 }), F.box(m - 3.6, m + 3.6, -1, 0.45, h + 1.6, h + 3.6, WHITE, { shape: 4, rh: 1.9, dir: (F.along() + 90) % 360, roof: WHITE });
  doorway(F, m, { w: 3.6, h: 4.8, door: 0x5a3a26, steps: 4 }), finials(F, [0.8, F.L - 0.8], h + 1.1);
}
/** The Municipal Tobacco Warehouse, built for Kiazim Emin in 1910: a palace with bales in it. Suns, garlands, and a crown over each of four doors. */
function kapnapothiki(S, own) {
  const ring = own[0].rings[0], wall = 0xdf9f86, trim = 0xfaf2e2, F = S.face([-210, -238.8], [-161.2, -230.5], mean(ring)), h = 16.2, H = (h - 1) / 3;
  S.prism(grow(ring, 0.15), -1.5, 1, 0xb8b1a2), S.prism(ring, 1, h, wall, { pat: [NEO, 2.72, H], from: 1, roof: ROOF, flood: 0.7, lit: 0.35 });
  for (const f of [1, 2]) S.prism(grow(ring, 0.2), 1 + H * f - 0.2, 1 + H * f + 0.2, trim, { flood: 0.7 });
  crown(S, ring, h + 0.5, { col: trim, out: 0.9, rail: 'plain', flood: 0.7 });
  S.prism(grow(ring, -2.6), h, h + 4.6, 0x8f5a42, { shape: 2, rh: 4.4, roof: TILES });
  for (const E of S.around(ring)) if (E.L > 10) {
    const long = E.L > 30, at = long ? [0.09, 0.36, 0.64, 0.91] : [0.5];
    E.fins(0.4, E.L - 0.4, Math.round(E.L / 5.44), 0.62, 0, 0.26, 1, h - 0.3, trim, { flood: 0.7 });
    for (const t of at) {
      const u = E.L * t;
      E.box(u - 2.9, u + 2.9, 0, 0.42, 0, h + 0.6, wall, { flood: 0.8 });
      for (const s of [-2.75, 2.75]) E.box(u + s - 0.32, u + s + 0.32, 0.4, 0.62, 0, h, trim, { flood: 0.8 });
      pane(E, u, 2.7, 0.5, 5.2, ARCHED, wall, { v: 0.45, lit: 0.6, flood: 0.8 });
      for (const f of [1, 2]) pane(E, u, 3.6, 1.5 + H * f, H * (f + 1) + 0.3, ARCHED, wall, { v: 0.45, lit: 0.4, flood: 0.8 });
      // the crown: a round gable with a sun in it, on a base with a garland
      E.box(u - 3.2, u + 3.2, -0.7, 0.75, h + 0.5, h + 2, trim, { flood: 0.9 }), E.box(u - 2.7, u + 2.7, -0.6, 0.6, h + 2, h + 4.6, wall, { shape: 4, rh: 2.5, dir: (E.along() + 90) % 360, roof: trim, flood: 0.9 });
      for (let k = 0; k <= 8; k++) { const a = (Math.PI * k) / 8; E.beam(u + Math.cos(a) * 0.55, h + 2.35 + Math.sin(a) * 0.5, u + Math.cos(a) * 1.75 + 0.01, h + 2.35 + Math.sin(a) * 1.5, 0.16, 0.6, 0.72, trim, { flood: 1 }); }
      E.box(u - 0.42, u + 0.42, 0.6, 0.78, h + 2.05, h + 2.8, 0xd9a13c, { flood: 1 }), E.box(u - 2.2, u + 2.2, 0.75, 0.85, h + 0.95, h + 1.35, 0xd9a13c, { flood: 1 });
    }
  }
  F.sign('ΔΗΜΟΤΙΚΗ ΚΑΠΝΑΠΟΘΗΚΗ', F.L / 2, 0.3, 5.75, 0.7, 0x6a3a2a, { serif: 1 });
}
/** Any other tobacco warehouse: thick walls, rows of small windows with iron shutters to keep the leaves in the shade, a gable at each end. */
const store = ({ wall, floors = 4, trim = 0xe9dcc3, stone = false, tiles = TILES }) => (S, own) => {
  for (const b of own) {
    const ring = b.rings[0], H = 3.7, h = 1 + floors * H, q = rect(ring);
    S.settle(ring, 0.3);
    S.prism(grow(ring, 0.12), -1.5, 1, 0xb3a890), S.prism(ring, 1, h, wall, { pat: [stone ? ROUGH : SHUTTERS, stone ? 1 : 2.5, stone ? 0.45 : H], from: 1, roof: tiles, flood: 0.35, lit: 0.12 });
    for (const F of S.around(ring)) {
      if (F.L < 6) continue;
      const n = Math.round(F.L / 2.7);
      if (stone) for (let f = 0; f < floors; f++) for (let k = 0; k < n; k++) { const u = (F.L * (k + 0.5)) / n, y = 1 + f * H; F.box(u - 0.75, u + 0.75, 0, 0.08, y + 0.8, y + 2.9, 0xb98a6c), F.box(u - 0.5, u + 0.5, 0, 0.12, y + 1, y + 2.6, (k * 7 + f * 3) % 5 ? 0x4d5a55 : 0x23282b); }
      for (let f = 1; f < floors; f++) F.box(0, F.L, 0, 0.12, 1 + f * H - 0.12, 1 + f * H + 0.12, trim);
      for (const [a, c] of [[-0.12, 0.7], [F.L - 0.7, F.L + 0.12]]) F.box(a, c, -0.4, 0.15, 1, h, trim);
      F.box(F.L / 2 - 1.5, F.L / 2 + 1.5, 0, 0.14, 0, 3.6, 0x4a5b4f);
    }
    S.prism(grow(ring, 0.5), h - 0.3, h + 0.1, trim, { roof: tiles }), S.prism(grow(q, 0.1), h + 0.1, h + 4.4, wall, { shape: 1, rh: 4.1, roof: tiles, flood: 0.3 });
  }
};
/** Sheds and halls on the quays: one high floor, big sliding doors, a roof that hardly slopes. */
const shed = ({ wall, h = 6.2, door = 0x3f6f8c, bay = 6 }) => (S, own) => {
  for (const b of own) {
    const ring = b.rings[0], q = rect(ring);
    S.settle(ring, 0.5), S.prism(ring, -1, h, wall, { roof: 0xc9c4b8, flood: 0.3 }), S.prism(grow(ring, 0.35), h - 0.1, h + 0.3, 0xe9e4d8, { roof: 0xc9c4b8 }), S.prism(grow(q, -0.8), h + 0.3, h + 1.7, 0xd9d4c8, { shape: 1, rh: 1.3, roof: 0xb9805f });
    for (const F of S.around(ring)) if (F.L > bay) for (let k = 0, n = Math.round(F.L / bay), w = F.L / n; k < n; k++) {
      const u = w * (k + 0.5);
      F.box(w * k - 0.2, w * k + 0.2, 0, 0.18, 0, h - 0.1, 0xe9e4d8), k % 2 ? F.box(u - 1.7, u + 1.7, 0, 0.1, 0, 3.9, door) : F.box(u - 1.6, u + 1.6, 0, 0.08, 1.2, 3.4, 0x27323a), F.box(u - 1.7, u + 1.7, 0, 0.08, h - 1.5, h - 0.8, 0x27323a);
    }
  }
};
/** The old law courts and the like: a town palace of two floors. */
const mansion = (o) => (S, own) => palace(S, own[0].rings[0], o);

/** Name, footprints it replaces, recipe, its outline if the map has it but not as a building, and what the map's own model of it is called. */
export const KAVALA = [
  ['Καμάρες Καβάλας', ['w1443779345', 'w1443779346', 'w1443779359', 'w1443779366', 'w1443779373', 'w1443779380', 'w1443779387', 'w1443779394', 'w1443779401', 'w1443779408', 'w1443779413', 'w1443779418', 'w1443779425', 'w1443779432', 'w1443779433', 'w1443779434', 'w1443779435'], kamares, undefined, ''],
  ['Φρούριο Καβάλας', ['w231433750'], keep],
  ['Πύργος του φρουρίου', ['w1442403529'], corner],
  ['Ιμαρέτ', ['r9570091', 'r18312603'], imaret],
  ['Σπίτι του Μεχμέτ Αλή', ['w369795154'], konak],
  ['Τζαμί Χαλίλ Μπέη', ['w231433536'], halil],
  ['Άγιος Νικόλαος', ['w231433445'], nikolaos],
  ['Κοίμηση της Θεοτόκου', ['w231433753'], church({ wall: 0xf4efe2, west: [-0.87, 0.48], towers: 0, h: 8.4, dome: false })],
  ['Άγιος Παύλος', ['w322276771'], church({ wall: 0xefdfb8, west: [-1, 0], towers: 19, h: 10.6, r: 5.2, apse: 4 })],
  ['Άγιος Ιωάννης', ['w204685369'], church({ wall: 0xf2e3c4, west: [-1, 0], towers: 16, h: 9, r: 4, apse: 3 })],
  ['Δημαρχείο Καβάλας', ['w231599828'], townHall],
  ['Μέγαρο Wix', ['w320167080'], wix],
  ['Μονή Λαζαριστών', ['w320796590'], mansion({ h: 10.6, floors: 2, wall: 0xf2ebdb, bay: 3, cornice: 0.6 })],
  ['Μεγάλη Λέσχη', ['w320159744'], leschi],
  ['Μέγαρο Τόκου', ['w320796821'], tokos],
  ['Δημοτική Καπναποθήκη', ['w320195356'], kapnapothiki],
  ['Παλιά Δικαστήρια', ['w320304999'], mansion({ h: 10.4, floors: 2, wall: 0xe6c79a, bay: 3.1, balconies: [1] })],
  ['Καπναποθήκες βόρεια', ['w323999753', 'w323999754', 'w323999755'], store({ wall: 0xcabb9d, floors: 4, stone: true })],
  ['Καπναποθήκες νότια', ['w321290975', 'w320825183'], store({ wall: 0xe8d6ae, floors: 4 })],
  ['Καπναποθήκη οδού Κύπρου', ['w321290979'], store({ wall: 0xd9a98a, floors: 3 })],
  ['Αποθήκες του λιμανιού', ['w320795846', 'w320795744'], shed({ wall: 0xe9ddc0, h: 7.4 })],
  ['Τελωνείο', ['w682202883'], mansion({ h: 8.6, floors: 2, wall: 0xf0e4c4, bay: 3.2, cornice: 0.5 })],
  ['Στέγαστρα της παραλίας', ['w9000010110', 'w9000010120', 'w9000010140', 'w9000014950'], shed({ wall: 0xf1ece0, h: 4.2, bay: 5 })],
];
