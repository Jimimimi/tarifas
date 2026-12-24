// The buildings one knows Chania by. Same table and same words as in famous.mjs, which adds these for that city.
// Heights that are published: the lighthouse 21 m, the shipyards about 10 by 9 wide. The rest is from proportions, and so are most colours.
import * as G from './geo.mjs';
import { archway, balcony, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, ARCHES, GLASS, NEO, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, TILES, WHITE, circle, grow, rect, wing } from './site.mjs';

const SANDSTONE = 0xd6bd8f, GOLD = 0xdcc698, OLD = 0xc4a878, ROSE = 0xc98a78, LEAD = 0x8d9190, ROOF = 0xb8ab92, GRASS = 0x8b8a58, HOLE = 0x2b2521;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const cut = { pat: [ROUGH, 1.1, 0.45], flood: 0.7, lit: 0 };
const away = (x, z, r, a) => [x + Math.cos(a) * r, z + Math.sin(a) * r];
/** Which way a roof falls whose ridge runs along the wall, or away from it. */
const ridge = (F, along) => (F.along() + (along ? 90 : 0)) % 360;
/** A dome on a low drum. */
const dome = (S, x, z, r, y, { drum = 0.8, rise = r, col = ROSE, wall = GOLD, n = 24, sides = 8 } = {}) => { S.prism(circle(x, z, r + 0.3, sides), y, y + drum, wall, { flood: 0.6 }), S.prism(circle(x, z, r, n), y + drum, y + drum + rise, col, { shape: 5, rh: rise - 0.05, roof: col, flood: 0.6 }); };
const cross = (S, x, z, y, h = 1.6) => { S.prism(circle(x, z, 0.08, 6), y, y + h, 0xc9a640), S.prism([[x - 0.45, z - 0.06], [x + 0.45, z - 0.06], [x + 0.45, z + 0.06], [x - 0.45, z + 0.06]], y + h * 0.62, y + h * 0.72, 0xc9a640); };

// ---------------------------------------------------------------- the harbour
/** The lighthouse at the end of the mole, 21 m: on the foot of the Venetian one the Egyptians built, about 1830, an octagon, above it sixteen sides, and a round top. */
function lighthouse(S) {
  const [x, z] = [-344.2, -613.1], W = 0xd9c49c, B = 0xe6d6b4, o = { pat: [SLABS, 1.1, 0.42], flood: 1, lit: 0 };
  /** Walls that lean inwards, in steps too small to be seen. */
  const lean = (n, r0, r1, y0, y1, steps, turn = 0) => { for (let k = 0; k < steps; k++) { const r = r0 + ((r1 - r0) * k) / steps; S.prism(Array.from({ length: n }, (_, i) => away(x, z, r, turn + (i / n) * 6.2832)), y0 + ((y1 - y0) * k) / steps, y0 + ((y1 - y0) * (k + 1)) / steps + 0.02, W, { ...o, from: 0 }); } };
  const ring = (n, r, y, h, turn = 0) => S.prism(Array.from({ length: n }, (_, i) => away(x, z, r, turn + (i / n) * 6.2832)), y, y + h, B, { flood: 1 });
  lean(8, 5.2, 4.6, 0, 2.6, 4, 0.39), ring(8, 4.85, 2.6, 0.3, 0.39);
  lean(8, 3.9, 3.35, 2.9, 9.6, 9, 0.39), ring(8, 3.75, 9.4, 0.3, 0.39), ring(8, 4.1, 9.7, 0.3, 0.39);
  S.prism(Array.from({ length: 8 }, (_, i) => away(x, z, 4, 0.39 + (i / 8) * 6.2832)), 10, 10.9, B, { pat: [ARCHES, 0.45, 0.9], from: 10, lit: 0, flood: 1, holes: [circle(x, z, 3.6, 16)] });
  lean(16, 2.85, 2.45, 10, 15, 6), ring(16, 2.75, 14.8, 0.25), ring(16, 3.05, 15.05, 0.25);
  lean(24, 2.1, 1.85, 15.3, 18.2, 4), ring(24, 2.15, 18.1, 0.2), ring(24, 2.6, 18.3, 0.25);
  S.prism(circle(x, z, 2.55, 20), 18.55, 19.4, 0x3c4a4a, { pat: [SLOTS, 0.3, 0.9], from: 18.55, lit: 0, holes: [circle(x, z, 2.45, 20)] });
  S.prism(circle(x, z, 1.05, 12), 18.5, 20.3, 0xf5efd8, { pat: [GLASS, 0.55, 1.8], from: 18.5, lit: 1, flood: 1 }), S.prism(circle(x, z, 1.25, 12), 20.3, 21.2, 0xe9e7df, { shape: 5, rh: 0.8, roof: 0xe9e7df, flood: 1 }), S.prism(circle(x, z, 0.05, 6), 21.1, 22.2, 0x55544f);
  // the door towards the mole, a slit on every floor
  for (const [a, r, y, w, h] of [[-0.05, 4.05, 2.9, 0.6, 2.1], [1.57, 3.7, 6.2, 0.3, 1], [-1.57, 3.7, 6.2, 0.3, 1], [0, 2.72, 11.6, 0.32, 1.1], [3.14, 2.72, 12.4, 0.32, 1.1], [1.57, 2.02, 16.2, 0.28, 0.9]]) {
    const F = S.face(away(x, z, r, a - w / r), away(x, z, r, a + w / r), [x, z]), m = F.L / 2;
    F.box(m - w - 0.15, m + w + 0.15, -0.6, 0.05, y, y + h + 0.25, B, { flood: 1 }), F.box(m - w, m + w, -0.6, 0.09, y, y + h, HOLE);
  }
}

/** The mosque of Küçük Hasan, 1645: a great bald dome on four stone arches, small ones over the porch on two sides. The minaret went in the thirties. */
function mosque(S) {
  const c = [-245, -375], N = S.face([-255.7, -380.2], [-241.1, -386.9], c), D = 17.4, P = 4.3, wall = 0xefdccb, trim = 0xd9c6a4, o = { flood: 0.75 };
  S.prism(N.quad(0, N.L, -D, 0), 0, 5, wall, { pat: [ARCADE, 3.8, 4.6], from: 0.1, lit: 0.45, roof: 0xd9b9a8, ...o }), S.prism(N.quad(-0.2, N.L + 0.2, -D - 0.2, 0.2), 4.8, 5.3, trim, { roof: 0xd9b9a8, ...o });
  // the hall itself, a cube
  const [u0, u1, v0, v1] = [P, N.L, -D, -P], [u, v] = [(u0 + u1) / 2, (v0 + v1) / 2], q = N.quad(u0, u1, v0, v1), [x, z] = N.at(u, v);
  S.prism(q, 0, 8, wall, { pat: [ARCHED, 3.6, 4.4], from: 2.8, lit: 0.3, roof: 0xd9b9a8, ...o }), S.prism(grow(q, 0.2), 7.7, 8.2, trim, o);
  for (const F of S.faces(q)) {
    const m = F.L / 2, r = 4.4;
    // an arch of cut stone on every side, and a small buttress to the left and the right of it
    F.box(m - r - 0.9, m + r + 0.9, -1.5, -0.2, 8, 12.1, trim, { shape: 4, rh: 3.9, dir: ridge(F, false), roof: 0xd9b9a8, ...o }), F.box(m - r, m + r, -1.5, -0.12, 8, 11.4, wall, { shape: 4, rh: 3.3, dir: ridge(F, false), roof: 0xd9b9a8, ...o });
    for (const w of [m - 1.6, m, m + 1.6]) pane(F, w, 0.9, 8.6, 10.4, ARCHED, wall, { v: -0.1, lit: 0.4 });
    S.prism(circle(...F.at(0.5, -0.5), 0.9, 8), 8, 10.4, trim, { shape: 6, rh: 0.9, roof: ROSE, ...o });
  }
  S.prism(circle(x, z, 6, 32), 8.2, 10, wall, o), S.prism(circle(x, z, 5.85, 40), 9.6, 15.6, ROSE, { shape: 5, rh: 5.9, roof: ROSE, ...o }), S.prism(circle(x, z, 0.09, 6), 15.5, 16.9, 0xb9a45a);
  for (const w of [0.16, 0.38, 0.62, 0.85]) dome(S, ...N.at(N.L * w, -P / 2), 1.75, 5.2, { rise: 1.7, drum: 0.5, wall, n: 18 });
  for (const w of [0.4, 0.62, 0.86]) dome(S, ...N.at(P / 2, -D * w), 1.75, 5.2, { rise: 1.7, drum: 0.5, wall, n: 18 });
  S.block(N.quad(0, N.L, -D, 0));
}

/** A row of ship sheds: long vaults side by side, each with a gable and one arch as wide as a galley. q: their outline, the front from q[0] to q[1], the other front from q[3] to q[2]. */
function sheds(S, q, n, { eaves = 6.4, top = 10.2, wall = SANDSTONE, back = true, open = 3 } = {}) {
  const c = mean(q), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const A = S.face(q[0], q[1], c), B = S.face(q[3], q[2], c), o = { ...cut, flood: 0.8 };
  for (let k = 0; k < n; k++) {
    const [a, b, d, e] = [mix(q[0], q[1], k / n), mix(q[0], q[1], (k + 1) / n), mix(q[3], q[2], (k + 1) / n), mix(q[3], q[2], k / n)], w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const V = S.face(a, b, c), t = 1.4 / Math.hypot(e[0] - a[0], e[1] - a[1]), side = (p, q) => [mix(p, q, t), mix(p, q, 1 - t)]; // the ends need not be square to the sides
    const [a1, e1] = side(a, e), [b1, d1] = side(b, d);
    S.prism([a1, b1, d1, e1], 0, top - 0.3, HOLE, { shape: 1, rh: top - eaves - 0.2, dir: (Math.atan2(a[1] - e[1], a[0] - e[0]) * 180 / Math.PI + 360) % 360, roof: 0xb39a72, pat: [SLABS, 2.4, 1], lit: 0 });
    for (const [on, p, q, r, s] of [[!k, a, e, b, d], [k === n - 1, b, d, a, e]]) if (on) S.prism([p, mix(p, r, 1.2 / w), mix(q, s, 1.2 / w), q], 0, eaves, wall, o);
    for (const [F, on] of [[V, true], [S.face(e, d, c), back]]) {
      const m = F.L / 2, r = Math.min(m - 1.7, eaves - 2), spring = Math.max(1.8, eaves - r + 0.5);
      F.box(0, F.L, -1.5, 0, eaves, top, wall, { shape: 1, rh: top - eaves, dir: ridge(F, false), roof: OLD, ...o });
      if (!on) { F.box(0, F.L, -1.5, 0, 0, eaves, wall, o); continue; }
      for (const [s, t] of [[0, m - r], [m + r, F.L]]) F.box(s, t, -1.5, 0, 0, eaves, wall, o);
      archway(F, m, r, -1.5, 0, spring, Math.max(eaves, spring + r + 0.35), wall, { n: 12, ring: 0.6, trim: GOLD, o });
      // most of them are walled up behind the arch, with a door
      if (k % open) F.box(m - r, m + r, -1.45, -0.9, 0, spring + r * 0.55, 0xcdb68c, { ...o, pat: [ROUGH, 0.7, 0.35] }), F.box(m - 1.3, m + 1.3, -1, -0.84, 0, 3, 0x5c4632);
      // the gable is edged with cut stone
      F.beam(-0.1, eaves - 0.15, m, top - 0.15, 0.4, -1.6, 0.16, GOLD, o), F.beam(m, top - 0.15, F.L + 0.1, eaves - 0.15, 0.4, -1.6, 0.16, GOLD, o);
    }
  }
}
const neoria = (S) => sheds(S, [[38, -484.5], [118.8, -482.7], [111.1, -435.8], [29.8, -434]], 7);
const moro = (S) => sheds(S, [[247.4, -606.5], [254.8, -572.4], [309.1, -588.9], [303.8, -621.6]], 2, { eaves: 7.8, top: 11.8, open: 2 });
/** The Grand Arsenal, about 1600: the last of seventeen, with a second floor that made it a school, a hospital, the town hall, and a centre for architects. */
function arsenal(S) {
  const q = [[-69.9, -512.9], [-53.8, -509.8], [-61.9, -466.6], [-77.4, -469.6]], wall = 0xe3cfa6, c = mean(q), F = S.face(q[0], q[1], c), B = S.face(q[3], q[2], c), o = { flood: 0.8, lit: 0.45 };
  S.prism(q, 0, 7.2, wall, { ...cut, flood: 0.8 }), S.prism(q, 7.2, 12.6, wall, { pat: [ARCHED, 4.2, 5], from: 7.4, ...o }), S.prism(grow(q, 0.18), 7, 7.35, GOLD), S.prism(grow(q, 0.45), 12.4, 12.9, GOLD), S.prism(grow(q, 0.4), 12.9, 16.2, wall, { shape: 1, rh: 3.1, dir: ridge(F, false), roof: TILES });
  for (const E of [F, B]) {
    const m = E.L / 2;
    archway(E, m, 4.4, -0.3, 0.4, 1.9, 6.9, GOLD, { n: 12, ring: 0.5, o: { flood: 0.9 } });
    E.box(m - 4.3, m + 4.3, -0.2, 0.06, 0, 4.4, 0x2b3a42, { pat: [GLASS, 1.7, 4.4], lit: 0.95 }), E.box(m - 3, m + 3, -0.2, 0.06, 4.4, 5.8, 0x2b3a42, { pat: [GLASS, 1.7, 1.4], lit: 0.95 });
    for (const u of [m - 4.6, m, m + 4.6]) pane(E, u, 2, 8.2, 11.8, ARCHED, wall, { lit: 0.6 });
  }
}

/** The fort of Firkas, 1629: a wall straight out of the water, a round tower with the flag of the union with Greece, and the red house of the Naval Museum by the gate. */
function firkas(S, own) {
  const outer = [[-414.9, -487.8], [-433, -518.6], [-441.1, -532.3], [-441.3, -541.8], [-440.4, -553.1], [-464.5, -563.5], [-478.2, -569.4], [-491.8, -553.9], [-496, -546.9]];
  const c = [-458, -525], wall = 0xcfb184, o = { ...cut, flood: 0.85 };
  S.settle([[-460, -545], [-440, -500]], 0.5);
  const yard = [[-487, -542.6], [-484.1, -534.7], [-475.8, -540.7], [-464.1, -533.9], [-447.3, -531], [-441.6, -520]];
  S.prism([...outer.slice(2), ...yard], 0, 7.4, wall, { ...o, roof: 0xb9a37c });
  for (let k = 1; k < outer.length; k++) {
    const F = S.face(outer[k - 1], outer[k], c);
    F.box(0, F.L, -1.6, 0.35, -4, 6.4, wall, o), F.box(0, F.L, -1.6, 0.6, 6.4, 6.9, GOLD, { flood: 0.9 });
    // the parapet with its gun ports
    for (let u = 0; u < F.L - 1; u += 5.2) F.box(u, Math.min(F.L, u + 3.8), -1.6, 0.3, 6.9, 8.6, wall, o);
    S.block([outer[k - 1], outer[k]], false);
  }
  // vaulted rooms open to the yard
  const Y = S.face([-484.1, -534.7], [-447.3, -531], [-470, -550]);
  for (let k = 0; k < 6; k++) pane(Y, 3.4 + k * 5.9, 4.4, 0.2, 5.4, ARCADE, wall, { v: 0.4, lit: 0.6 });
  const [x, z] = [-444.4, -548.2];
  S.prism(circle(x, z, 4.4, 8), 0, 10.6, wall, o), S.prism(circle(x, z, 4.8, 8), 10.4, 10.9, GOLD), S.prism(circle(x, z, 4.6, 8), 10.9, 11.9, wall, { ...o, holes: [circle(x, z, 3.9, 8)] });
  flag(S.face([x - 1, z], [x + 1, z], [x, z + 3]), 1, 0, 10.8, 'gr', 9);
  // the museum: plaster the red of dried blood, white corners, tiles
  const M = S.face([-430.4, -468.2], [-415.2, -487.6], [-436, -492]), red = 0xb04a35, K = S.face([-451, -518.9], [-430.4, -468.2], [-425, -500]);
  const hall = [[-451, -518.9], [-430.4, -468.2], [-419, -473.2], [-415.5, -487], [-433, -518.6]];
  S.prism(hall, 0, 9.4, red, { pat: [SHUTTERS, 3.1, 4.2], from: 0.8, lit: 0.4, roof: ROOF, flood: 0.6 }), S.prism(grow(hall, 0.4), 9.2, 9.7, 0xe9dcc4), S.prism(grow(rect(hall), -0.4), 9.6, 12.4, 0x5d4a3c, { shape: 2, rh: 2.7, roof: TILES });
  for (const F of [M, K]) for (const u of [0.4, F.L - 0.4]) F.box(u - 0.4, u + 0.4, -0.4, 0.14, 0, 9.2, 0xe6d3b0);
}

/** Akti Enoseos: the fort half way along the mole, once with the chapel of Saint Nicholas. */
function mole(S) {
  const q = [[-133.3, -669.3], [-114.3, -675.1], [-104.7, -679.3], [-96.7, -654], [-131.5, -653]], F = S.around(q);
  S.prism(q, 0, 4.4, OLD, { ...cut, roof: 0xb39a72 });
  for (const f of F) for (let u = 0.3; u < f.L - 1; u += 4.2) f.box(u, Math.min(f.L, u + 2.8), -1.1, 0, 4.4, 5.6, OLD, cut);
  const [x, z] = [-112, -661];
  S.prism([[x - 4, z - 2.6], [x + 4, z - 2.6], [x + 4, z + 2.6], [x - 4, z + 2.6]], 4.4, 8, GOLD, { ...cut, shape: 1, rh: 1.4, roof: ROOF });
}

// ---------------------------------------------------------------- the town
/** The covered market, 1913, after the one of Marseille: a cross of 4000 square metres, a gate at the end of every arm, daylight from above. */
function market(S) {
  const ring = [[-42.8, -98.8], [-36.8, -63.9], [-64.8, -59.2], [-61.1, -37.3], [-33.6, -42], [-28, -9.3], [2.4, -14.4], [-3, -46.4], [24.9, -51.1], [20.9, -74.4], [-6.8, -69.7], [-12.7, -103.9]];
  const wall = 0xeedcb4, trim = 0xf8f0dc, stone = 0xcbb68e, c = [-20, -55], o = { flood: 0.6, lit: 0.55 };
  S.prism(grow(ring, 0.15), 0, 1.1, stone), S.prism(ring, 1.1, 8, wall, { pat: [ARCHED, 4.3, 6.4], from: 1.2, roof: TILES, ...o });
  S.prism(grow(ring, 0.12), 6.9, 7.15, trim), S.prism(grow(ring, 0.6), 7.8, 8.3, trim, { roof: TILES });
  for (const F of S.around(ring)) for (let u = 0; u <= F.L + 0.1; u += F.L / Math.max(1, Math.round(F.L / 4.3))) F.box(Math.max(-0.1, u - 0.3), Math.min(F.L + 0.1, u + 0.3), 0, 0.24, 1.1, 7.8, trim);
  const arms = [S.face(ring[5], ring[6], c), S.face(ring[8], ring[9], c), S.face(ring[11], ring[0], c), S.face(ring[2], ring[3], c)], deep = [90, 86, 90, 86];
  arms.forEach((F, k) => {
    const m = F.L / 2, w = k % 2 ? 6 : 7.4;
    // low roofs on both sides, and between them the nave with its row of windows
    for (const [a, b, turn] of [[0.2, m - w, 180], [m + w, F.L - 0.2, 0]]) F.box(a, b, -30, -0.4, 8.2, 10.2, wall, { shape: 3, rh: 1.8, dir: (F.along() + turn) % 360, roof: TILES });
    if (k < 2) F.box(m - w, m + w, -deep[k] + 0.6, -0.6, 8, 11.6, wall, { pat: [ARCHED, 2.4, 2.2], from: 9.2, ...o }), F.box(m - w - 0.5, m + w + 0.5, -deep[k] + 0.3, -0.3, 11.6, 14.4, 0x6a5844, { shape: 1, rh: 2.6, dir: ridge(F, false), roof: TILES });
    // the gate: a tall arch between pilasters, a gable over it
    const g = 5.6;
    F.box(m - g, m + g, -1, 1, 0, 11.4, wall, { ...o, lit: 0 }), F.box(m - g - 0.3, m + g + 0.3, -1, 1.35, 11, 11.7, trim), F.pediment(m - g - 0.3, m + g + 0.3, -1, 1.35, 11.7, 2.6, trim, wall);
    F.box(m - 2.6, m + 2.6, 0, 1.04, 0, 4.2, 0x2a221c, { lit: 0 }), pane(F, m, 5.2, 0.1, 9.2, ARCADE, wall, { v: 1.06, lit: 0.8 });
    for (const u of [-g + 0.5, -3.3, 3.3, g - 0.5]) F.box(m + u - 0.45, m + u + 0.45, 0.9, 1.3, 0, 11, trim), F.box(m + u - 0.6, m + u + 0.6, 0.9, 1.45, 0, 1.2, stone);
    F.box(m - 3.4, m + 3.4, 0, 1.2, 9.6, 9.9, trim), F.steps(m - 3.4, m + 3.4, 1, 3, 0xd9d2c2);
    if (!k) F.sign('ΔΗΜΟΤΙΚΗ ΑΓΟΡΑ', m, 1.1, 10.4, 0.62, 0x5a4326, { glow: 0.8, serif: 1 });
  });
  const X = arms[0], y = 14, [x, z] = [-20, -56];
  S.prism(X.quad(X.L / 2 - 7.8, X.L / 2 + 7.8, -53, -37), 11.6, y + 1, wall, { pat: [ARCHED, 2.5, 2.4], from: 12, ...o }), S.prism(X.quad(X.L / 2 - 8.3, X.L / 2 + 8.3, -53.5, -36.5), y + 1, y + 4, 0x6a5844, { shape: 2, rh: 2.8, roof: TILES }), S.prism(circle(x, z, 0.08, 6), y + 3.6, y + 6, 0x55544f);
  S.block(ring);
}

/** A church with a nave, a porch at its west end and a bell tower; and a dome if it has one. q: its corners, the west front first. */
function church(S, q, { wall, trim = GOLD, low = 7, high = 10.5, side = 4, up = 2.6, roof = TILES, bell, domes, arched = ARCHED } = {}) {
  const [W] = S.faces(q), D = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), m = W.L / 2, o = { flood: 0.65, lit: 0.35 };
  S.prism(grow(q, 0.12), 0, 0.9, OLD), S.prism(q, 0.9, low, wall, { pat: [arched, 3.4, low - 2], from: 1.8, roof, ...o }), S.prism(grow(q, 0.35), low - 0.3, low + 0.1, trim, { roof });
  if (side) for (const [a, b, t] of [[0, side, 180], [W.L - side, W.L, 0]]) W.box(a, b, -D, 0, low + 0.1, low + 1.5, wall, { shape: 3, rh: 1.3, dir: (W.along() + t) % 360, roof });
  W.box(side, W.L - side, -D, 0.1, low, high, wall, { pat: [arched, 2.8, 2.2], from: high - 2.6, ...o }), W.box(side - 0.4, W.L - side + 0.4, -D - 0.3, 0.4, high, high + up, trim, { shape: 1, rh: up - 0.2, dir: ridge(W, false), roof });
  S.prism(circle(...W.at(m, -D), Math.min(3.6, m * 0.45), 16), 0, low - 0.6, wall, { pat: [arched, 2.2, 4], from: 1.6, ...o }), S.prism(circle(...W.at(m, -D), Math.min(3.9, m * 0.45 + 0.3), 16), low - 0.6, low + 1.6, roof, { shape: 6, rh: 1.9, roof });
  W.box(m - 1.3, m + 1.3, 0, 0.3, 0, 4.2, trim), W.box(m - 0.9, m + 0.9, 0, 0.36, 0.3, 3.6, 0x4a3324), pane(W, m, 2, high - 3.4, high - 0.8, arched, wall, { v: 0.14, lit: 0.5 });
  for (const u of [0.35, W.L - 0.35]) W.box(u - 0.45, u + 0.45, -0.5, 0.18, 0.9, low, trim);
  if (domes) for (const [t, r, y, col, rise] of domes) dome(S, ...W.at(m, -D * t), r, y, { drum: r * 0.85, rise, col, wall, sides: 12 }), cross(S, ...W.at(m, -D * t), y + r * 0.85 + rise);
  if (bell) for (const [u, v, w, h, cap = roof] of bell) {
    const t = W.quad(u - w, u + w, v - w, v + w), [x, z] = W.at(u, v), floors = Math.round(h / 4.4), H = h / floors;
    for (let k = 0; k < floors; k++) { const s = grow(t, -0.14 * k); S.prism(s, k * H, (k + 1) * H, wall, { pat: k ? [arched, w * 1.6, H] : [SLABS, 1.2, 0.5], from: k * H, flood: 0.75, lit: 0.1 }), S.prism(grow(s, 0.25), (k + 1) * H - 0.25, (k + 1) * H + 0.1, trim); }
    S.prism(grow(t, -0.14 * floors), h, h + w * 1.4, cap, { shape: 6, rh: w * 1.4 - 0.05, roof: cap }), cross(S, x, z, h + w * 1.35);
  }
}
/** Three aisles, 1860: the cathedral, with the bell tower at its north-west corner. */
const cathedral = (S) => church(S, [[-201, -128.4], [-203.9, -147], [-182, -148.8], [-179.7, -131.8]], { wall: 0xe8c98e, trim: 0xf7eedb, low: 7.4, high: 11.2, side: 5, bell: [[17.6, -3.2, 2.5, 19]] });
/** Saint Nicholas of Splantzia, 1320: the monastery of the Dominicans, then the mosque of Sultan Ibrahim. It kept both its bell tower and its minaret. */
function nicholas(S) {
  church(S, [[136.6, -258.9], [136.4, -278], [186.1, -279.6], [186.9, -259.8]], { wall: 0xe6cf9f, trim: 0xf0e3c6, low: 7.6, high: 12.4, side: 5, up: 3.2, bell: [[16.6, -3.6, 2.4, 17.6]] });
  minaret(S, 139.4, -256.8, { h: 27, balconies: [16.4, 21.4], r: 1.7 });
}
/** A slender tower of stone with a balcony or two. */
function minaret(S, x, z, { h, balconies, r = 1.5, wall = 0xdcc79c, base = 4.6, cap = LEAD }) {
  const o = { ...cut, flood: 0.9 }, n = 16;
  S.prism(circle(x, z, r + 0.9, 8), 0, base, wall, o), S.prism(circle(x, z, r + 0.6, 8), base, base + 1.4, wall, { shape: 6, rh: 1.3 });
  let y = base, w = r;
  for (const b of balconies) {
    S.prism(circle(x, z, w, n), y, b, wall, o);
    for (const [k, d] of [[0.9, 0.2], [0.6, 0.45], [0.3, 0.7]]) S.prism(circle(x, z, w + d, n), b - k, b - k + 0.32, 0xeadbb8, o);
    S.prism(circle(x, z, w + 0.95, n), b, b + 0.2, 0xeadbb8, o), S.prism(circle(x, z, w + 0.9, n), b + 0.2, b + 1.2, 0xeadbb8, { pat: [SLOTS, 0.32, 1], from: b + 0.2, lit: 0, flood: 0.9, holes: [circle(x, z, w + 0.75, n)] });
    (y = b), (w *= 0.86);
  }
  S.prism(circle(x, z, w, n), y, h - 3.4, wall, o), S.prism(circle(x, z, w + 0.2, n), h - 3.6, h, cap, { shape: 6, rh: 3.5, roof: cap });
  S.block(circle(x, z, r + 0.9, 8));
}
const ahmet = (S) => minaret(S, 36, -146, { h: 21, balconies: [14.6], r: 1.35, cap: 0xc9b48a });
/** A Turkish bath: a dozen low domes with glass in them. */
function bath(S, own) {
  const ring = own[0].rings[0], q = rect(ring), F = S.face(q[0], q[1], mean(q)), W = S.face(q[1], q[2], mean(q)).L, wall = 0xdcc096;
  S.prism(ring, 0, 4.6, wall, { ...cut, roof: 0xcbb394 }), S.prism(grow(ring, 0.15), 4.4, 4.8, GOLD, { roof: 0xcbb394 });
  dome(S, ...F.at(F.L * 0.28, -W / 2), Math.min(3.6, W * 0.38), 4.7, { rise: 3, col: 0xd9b9a0 });
  for (const [u, v] of [[0.62, 0.28], [0.62, 0.74], [0.86, 0.28], [0.86, 0.74]]) dome(S, ...F.at(F.L * u, -W * v), 1.5, 4.7, { rise: 1.3, drum: 0.4, col: 0xd9b9a0, n: 16 });
}
/** The old barracks on the hill of Kastelli, over the harbour: long, plain and red. */
function barracks(S, own) {
  const q = rect(own[0].rings[0]);
  wing(S, q, { h: 10.6, floors: 2, wall: 0xc4694a, trim: 0xead6b2, bay: 3.2, roof: 2.6, settle: 1 });
}
function customs(S) {
  const q = [[-13.4, -492], [16.7, -488.8], [11.8, -443.2], [-18.4, -446.4]], wall = 0xe2c08a, [F] = S.faces(q);
  S.prism(q, 0, 8.6, wall, { pat: [ARCHED, 4.1, 4.1], from: 0.5, roof: TILES, flood: 0.6, lit: 0.5 }), S.prism(grow(q, 0.45), 8.4, 8.9, GOLD);
  for (const [a, b] of [[0, F.L / 2], [F.L / 2, F.L]]) F.box(a, b, -46, 0, 8.8, 12.2, wall, { shape: 1, rh: 3.1, dir: ridge(F, false), roof: TILES });
}
/** The clock of the garden, 1927: four floors that grow thinner, cream and white. */
function clock(S) {
  const [x, z] = [435, 189], a = 0.51, sq = (w) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x + (p * Math.cos(a) - q * Math.sin(a)) * w, z + (p * Math.sin(a) + q * Math.cos(a)) * w]), wall = 0xeed9a8, o = { flood: 0.9, lit: 0.2 };
  S.prism(sq(3.4), 0, 0.8, 0xc9bfa8);
  for (const [w, y0, y1] of [[2.9, 0.8, 6], [2.5, 6, 10.4], [2.15, 10.4, 14.6]]) {
    S.prism(sq(w), y0, y1, wall, o), S.prism(sq(w + 0.35), y1 - 0.4, y1, WHITE, o);
    for (const F of S.faces(sq(w))) { for (const u of [0.25, F.L - 0.25]) F.box(u - 0.3, u + 0.3, -0.3, 0.1, y0, y1 - 0.4, WHITE, o); if (y0 < 10) pane(F, F.L / 2, w * 0.95, y0 + 0.4, y1 - 0.9, ARCHED, wall, { v: 0.05, lit: 0.4 }); }
  }
  for (const F of S.faces(sq(2.15))) {
    const E = (r, v, col, more) => { for (let k = 0; k < 6; k++) { const t = r * Math.cos((k + 0.5) * 0.2618), h = r * Math.sin((k + 1) * 0.2618), g = r * Math.sin(k * 0.2618); for (const s of [1, -1]) F.box(F.L / 2 - t, F.L / 2 + t, 0, v, s > 0 ? 12.3 + g : 12.3 - h, s > 0 ? 12.3 + h : 12.3 - g, col, more); } };
    E(1.35, 0.1, 0x6b5a3c), E(1.2, 0.14, 0xfbf6e6, { flood: 1, lit: 1 });
    F.box(F.L / 2 - 0.05, F.L / 2 + 0.05, 0, 0.18, 12.3, 13.3, 0x1c1c1c), F.beam(F.L / 2, 12.27, F.L / 2 + 0.7, 12.6, 0.1, 0, 0.18, 0x1c1c1c);
  }
  S.prism(circle(x, z, 1.7, 8), 14.6, 16.8, wall, { pat: [ARCADE, 1.3, 2.1], from: 14.6, ...o }), S.prism(circle(x, z, 2, 8), 16.6, 17, WHITE, o), S.prism(circle(x, z, 1.75, 20), 17, 18.9, 0xb35b40, { shape: 5, rh: 1.85, roof: 0xb35b40, ...o }), S.prism(circle(x, z, 0.07, 6), 18.8, 20.2, 0x55544f);
  S.block(sq(3.4));
}

// ---------------------------------------------------------------- Halepa
/** A town house of 1900: two floors, tiles, a door with a balcony over it. */
const villa = ({ wall, trim = WHITE, h = 9.4, floors = 2, pat = NEO, peak = 2.6, front, name }) => (S, own) => {
  const ring = own[0].rings[0], H = (h - 0.9) / floors, q = rect(ring), F = front ? S.face(...front, mean(ring)) : S.around(ring).reduce((a, f) => (f.L > a.L ? f : a)), m = F.L / 2;
  S.prism(grow(ring, 0.15), 0, 0.9, OLD), S.prism(ring, 0.9, h, wall, { pat: [pat, 2.9, H], from: 0.9, flood: 0.55, roof: ROOF });
  for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.14), 0.9 + f * H - 0.15, 0.9 + f * H + 0.12, trim);
  S.prism(grow(ring, 0.55), h - 0.35, h + 0.1, trim, { roof: ROOF }), S.prism(grow(q, 0.2), h + 0.1, h + 0.1 + peak, 0x5d4a3c, { shape: 2, rh: peak - 0.1, roof: TILES });
  for (const E of S.around(ring)) if (E.L > 4) for (const u of [0.25, E.L - 0.25]) E.box(u - 0.35, u + 0.35, -0.3, 0.14, 0.9, h - 0.35, trim);
  F.box(m - 1.5, m + 1.5, 0, 0.3, 0, 4, trim), F.box(m - 0.9, m + 0.9, 0, 0.36, 0.4, 3.4, 0x3f5140), F.steps(m - 1.5, m + 1.5, 0.3, 4, 0xd9d2c2), balcony(F, m - 2.2, m + 2.2, 0.9 + H, { out: 1.2, col: trim });
  if (name) F.sign(name, m, 0.15, h - 0.95, 0.42, 0x5a4326, { glow: 0.5, serif: 1 });
};
/** Saint Mary Magdalene, 1903: built for a grand duchess, in the Russian way, with onions on its towers. */
function magdalene(S) {
  const q = [[1589.9, -390.8], [1604.7, -392], [1605.9, -378], [1591.1, -376.8]], wall = 0xf2e2ba, c = mean(q), o = { flood: 0.7, lit: 0.35 }, blue = 0x5f7f92, [N, , , W] = S.faces(q);
  S.prism(grow(q, 0.15), 0, 1, OLD), S.prism(q, 1, 6.6, wall, { pat: [ARCHED, 3.2, 4.6], from: 1.4, roof: blue, ...o }), S.prism(grow(q, 0.4), 6.4, 6.9, WHITE, { roof: blue });
  const mu = N.L / 2, D = 14;
  for (const [a, b, d, e] of [[mu - 3, mu + 3, -D, 0.6], [-0.6, N.L + 0.6, -D / 2 - 3, -D / 2 + 3]]) N.box(a, b, d, e, 0, 9.6, wall, { pat: [ARCHED, 3, 5], from: 3, shape: 1, rh: 2.2, dir: ridge(N, b - a > 10), roof: blue, ...o });
  /** Drum, onion, cross. */
  const onion = (x, z, r, y, d) => { S.prism(circle(x, z, r, 16), y, y + d, wall, { pat: [ARCHED, r * 0.9, d], from: y, ...o }), S.prism(circle(x, z, r + 0.25, 16), y + d - 0.2, y + d + 0.15, WHITE); for (const [w, a, b] of [[1.02, 0, 0.3], [1.2, 0.3, 0.75], [1.22, 0.75, 1.15], [1.05, 1.15, 1.5], [0.76, 1.5, 1.85], [0.42, 1.85, 2.2], [0.18, 2.2, 2.6]]) S.prism(circle(x, z, r * w, 18), y + d + 0.15 + a * r, y + d + 0.15 + b * r, blue, { flood: 0.8 }); cross(S, x, z, y + d + 2.6 * r, 1.8); };
  onion(...c, 2.6, 9.2, 3.6);
  const [bx, bz] = W.at(W.L / 2, 1.6);
  S.prism(circle(bx, bz, 2.9, 8), 0, 10.4, wall, { pat: [ARCHED, 2.2, 4.6], from: 1, ...o }), onion(bx, bz, 1.9, 10.4, 3);
}
/** The Archaeological Museum, 2020: two blocks of sand-coloured concrete that come out of the slope, open to the sea at their ends. */
function museum(S, own) {
  const ring = own[0].rings[0], C = 0xcfc3ad, sides = S.around(ring);
  S.prism(ring, 0, 9.6, C, { pat: [SLABS, 3.4, 1.6], roof: 0xb9ad95, flood: 0.45 }), S.prism(grow(ring, -1.4), 9.6, 11, C, { roof: 0x9aa07a });
  for (const F of sides) if (F.L > 16) F.box(F.L * 0.12, F.L * 0.5, -0.2, 0.08, 1, 4, 0x26343f, { pat: [GLASS, 2.6, 3], lit: 0.8 });
  for (const F of sides) if (F.L > 40) F.sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ ΧΑΝΙΩΝ', F.L * 0.3, 0.05, 7.4, 0.7, 0x4a4338, { glow: 0.6 });
}
const school = (S, own) => wing(S, rect(own[0].rings[0]), { h: 10.4, floors: 2, wall: 0xe6c57c, bay: 3.3, roof: 2.6, settle: 1 });
const evangelistria = (S) => church(S, [[1985.6, -593.1], [1984.2, -615], [1997.2, -615.9], [1998.7, -593.9]].map((_, i, a) => a[(i + 3) % 4]), { wall: 0xf0dfb8, trim: WHITE, low: 7.6, high: 11.4, side: 3, domes: [[0.62, 3.2, 12, TILES, 2.8]], bell: [[1.6, -1.6, 1.7, 16], [11.4, -1.6, 1.7, 16]] });
const peterPaul = (S) => church(S, [[882.2, 672.3], [882.8, 644.4], [916.2, 645], [915.6, 672.9]], { wall: 0xecdcb8, trim: WHITE, low: 9, high: 13, side: 7, up: 3, domes: [[0.52, 5.2, 14.4, TILES, 4.4]], bell: [[3, -2.4, 2.2, 21], [24.9, -2.4, 2.2, 21]] });

// ---------------------------------------------------------------- the walls
/** What stands behind a Venetian wall: earth, as high as the wall, with grass on it. One piece for every stretch of ground of about the same height. */
const mound = (h) => (S, own) => {
  const ring = own[0].rings[0];
  S.prism(ring, -1, h, SANDSTONE, { ...cut, flood: 0.35, roof: GRASS });
  S.block(ring);
};
const EARTH = [
  ['Προμαχώνας Αγίου Δημητρίου', [[-543.5, -506], [-560, -503.8], [-587, -488.5], [-619, -471.2], [-603, -447.5], [-584.5, -423.5], [-556, -433.6], [-544.5, -439.5]], 6.6],
  ['Δυτικό τείχος', [[-555, -431], [-540, -394], [-503, -394], [-514, -437], [-529, -449], [-544, -439]], 7], ['Δυτικό τείχος', [[-540, -394], [-525.5, -359], [-498, -359], [-505, -390]], 7],
  ['Δυτικό τείχος', [[-525.5, -359], [-509.5, -322], [-483, -322], [-498, -359]], 7], ['Δυτικό τείχος', [[-509.5, -322], [-493.8, -285], [-466, -290], [-483, -322]], 7], ['Δυτικό τείχος', [[-493.8, -285], [-468.6, -222.5], [-435.6, -232], [-440, -262], [-450, -279], [-464, -288]], 7],
  ['Δυτικό τείχος', [[-468.6, -222.5], [-448, -171], [-412, -173], [-431, -220]], 7], ['Δυτικό τείχος', [[-448, -171], [-428, -122], [-404, -152], [-412, -173]], 7],
  ['Προμαχώνας Σκιάβο', circle(-350.5, -94, 32, 40), 11],
  ['Ανατολικό τείχος', [[303.5, -424], [321.5, -419], [325.2, -374], [305, -374]], 6.6], ['Ανατολικό τείχος', [[305, -374], [325.2, -374], [330, -314.7], [307, -314.7]], 6.6],
  ['Ανατολικό τείχος', [[307, -314.7], [330, -314.7], [335, -252.3], [311, -252.3]], 6.6], ['Ανατολικό τείχος', [[311, -252.3], [335, -252.3], [338, -213.2], [340.6, -184], [336, -181], [316, -190]], 6.6],
];

/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const CANEA = [
  ['Φάρος', [], lighthouse, circle(-344.2, -613.1, 5, 16)],
  ['Γυαλί Τζαμί', ['w370088261'], mosque],
  ['Νεώρια', ['w23586199'], neoria],
  ['Νεώριο Μόρο', ['w23586245'], moro],
  ['Μεγάλο Αρσενάλι', ['w207594948'], arsenal],
  ['Παλιό Τελωνείο', ['w207594947'], customs],
  ['Φιρκάς', ['w1069616183'], firkas],
  ['Άγιος Νικόλαος του Μόλου', ['w724415633'], mole],
  ['Δημοτική Αγορά', [], market, [[-42.8, -98.8], [-64.8, -59.2], [-61.1, -37.3], [-28, -9.3], [2.4, -14.4], [24.9, -51.1], [20.9, -74.4], [-12.7, -103.9]]],
  ['Τριμάρτυρη', ['w189468684', 'w1069171092', 'w1069171093', 'w1069171094'], cathedral],
  ['Άγιος Νικόλαος Σπλάντζιας', ['w125938393'], nicholas],
  ['Μιναρές Αχμέτ Αγά', [], ahmet, circle(36, -146, 2.2, 12)],
  ['Χαμάμ', ['w1069616421'], bath],
  ['Στρατώνες Καστελλίου', ['r3322953'], barracks],
  ['Ρολόι', [], clock, circle(435, 189, 3.6, 8)],
  ['Σπίτι του Βενιζέλου', ['w1572108696'], villa({ wall: 0xf0dfb6, h: 9.8 })],
  ['Γαλλική Σχολή', ['w217513640'], school],
  ['Βίλα Κούνδουρου', ['w631627327'], villa({ wall: 0xefe0bd, h: 9.8, peak: 3 })],
  ['Αγία Μαγδαληνή', ['w1225868656'], magdalene],
  ['Ευαγγελίστρια', ['w59180477'], evangelistria],
  ['Άγιοι Πέτρος και Παύλος', ['w123795163'], peterPaul],
  ['Αρχαιολογικό Μουσείο', ['w626404935'], museum],
  ...EARTH.map(([name, ring, h]) => [name, [], mound(h), ring]),
];
