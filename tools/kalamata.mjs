// The buildings one knows Kalamata by. Same table and same words as in famous.mjs, which adds these for that city.
// Shapes and sizes are from published descriptions and the outlines on the map; what those leave open, such as the metal of the cathedral's dome, is a guess.
import { archway, balcony, crown, flag, gable, hoods, pane } from './centre.mjs';
import { ARCADE, ARCHED, GLASS, MARBLE, NEO, PLAIN, PUNCHED, ROUGH, SHUTTERS, SLABS, TILES, WHITE, circle, grow, range, rect } from './site.mjs';

const LEAD = 0x9aa3a8, ROOF = 0xb4aca0, ASHLAR = 0xcdbb98, RUBBLE = 0xc2ae8c, BRICK = 0xa0503a, GOLD = 0xc9a640;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const cross = (S, x, z, y, h = 2) => { S.prism(circle(x, z, 0.09, 6), y, y + h, GOLD); S.prism(rect([[x - 0.45, z - 0.07], [x + 0.45, z - 0.07], [x + 0.45, z + 0.07], [x - 0.45, z + 0.07]]), y + h * 0.62, y + h * 0.72, GOLD); };

/** Ypapanti, the cathedral, 1873: bright yellow with white trimmings, two bell towers on the west front, a big dome. */
function ypapanti(S) {
  const c = [457, -678], W = S.face([440.1, -671.6], [444.4, -690.5], c), D = 28.6, m = W.L / 2, wall = 0xf2c545, o = { flood: 0.7, lit: 0.3 };
  const bands = (q, ys) => ys.forEach((y) => S.prism(grow(q, 0.22), y, y + 0.4, WHITE, { flood: 0.7 }));
  // the nave, and the arms of a cross over it
  const body = W.quad(1, W.L - 1, -D, -2.6);
  S.prism(grow(body, 0.2), 0, 1.2, 0xd6cfbf), S.prism(body, 1.2, 10.4, wall, { pat: [ARCHED, 3.3, 8], from: 1.8, roof: TILES, ...o }), bands(body, [6, 10.1]);
  for (const [u0, u1, v0, v1, turn] of [[m - 4.9, m + 4.9, -D + 1.5, -2.4, 0], [0.4, W.L - 0.4, -20.4, -11, 90]]) {
    const q = W.quad(u0, u1, v0, v1);
    S.prism(q, 1.2, 15.4, wall, { pat: [ARCHED, 3.1, 5.4], from: 9.6, ...o }), bands(q, [15]);
    S.prism(grow(q, 0.45), 15.4, 17.9, WHITE, { shape: 1, rh: 2.4, dir: (W.along() + turn) % 360, roof: TILES });
  }
  // the dome on its drum of sixteen windows
  const [x, z] = W.at(m, -15.7);
  S.prism(circle(x, z, 6.2, 16), 14, 17.6, wall, o), S.prism(circle(x, z, 5.5, 32), 17.6, 22.6, wall, { pat: [ARCHED, 2.16, 4.4], from: 17.9, ...o });
  for (let k = 0; k < 16; k++) S.prism(circle(x + Math.cos(k * 0.3927) * 5.6, z + Math.sin(k * 0.3927) * 5.6, 0.24, 6), 17.6, 22.4, WHITE, { flood: 0.8 });
  S.prism(circle(x, z, 6, 32), 22.4, 23, WHITE, { flood: 0.8, roof: LEAD }), S.prism(circle(x, z, 5.7, 32), 23, 28.9, LEAD, { shape: 5, rh: 5.8, roof: LEAD, flood: 0.8 });
  S.prism(circle(x, z, 0.75, 10), 28.6, 30.1, WHITE, { shape: 5, rh: 0.5, roof: LEAD }), cross(S, x, z, 30, 2.4);
  // the sanctuary
  const [ax, az] = W.at(m, -D + 0.6);
  S.prism(circle(ax, az, 3.6, 20), 0, 9, wall, { pat: [ARCHED, 2.3, 6], from: 2.6, ...o }), S.prism(circle(ax, az, 3.9, 20), 9, 11.2, WHITE, { shape: 6, rh: 2, roof: TILES });
  // the front: a porch of three arches and a gable between the towers
  const F0 = W.quad(5, W.L - 5, -3.4, 0);
  S.prism(F0, 6.6, 14.4, wall, { roof: TILES, ...o }), W.box(5, W.L - 5, -3.4, -2.4, 0, 6.6, wall, o);
  for (const k of [-1, 0, 1]) W.box(m + k * 2.9 - 0.95, m + k * 2.9 + 0.95, -2.4, -2.3, 0.6, k ? 4 : 4.8, 0x5a3b24), archway(W, m + k * 2.9, 1.15, -0.9, 0, 4.3, 6.6, wall, { n: 8, ring: 0.3, o });
  W.columns([-1.5, -0.5, 0.5, 1.5].map((k) => m + k * 2.9), -0.45, 0.24, 0.3, 4.4, MARBLE);
  W.box(5, W.L - 5, -0.3, 0.25, 6.6, 7.1, WHITE), W.box(5, W.L - 5, -0.3, 0.35, 14, 14.5, WHITE);
  for (const k of [-1, 0, 1]) pane(W, m + k * 2.6, 1.7, 8.2, 12.6 + (k ? 0 : 0.6), ARCHED, wall, { v: 0.02, ...o });
  gable(W, 5, W.L - 5, -3.4, 0.4, 14.5, 2.6, WHITE), W.steps(4.4, W.L - 4.4, 0, 4, MARBLE);
  for (const s of [0, 1]) {
    const u = s ? W.L - 2.5 : 2.5, t = W.quad(u - 2.4, u + 2.4, -4.4, 0.4), [tx, tz] = W.at(u, -2);
    S.prism(grow(t, 0.2), 0, 1.2, 0xd6cfbf), S.prism(t, 1.2, 13.6, wall, { pat: [ARCHED, 4.8, 5.6], from: 7.4, ...o });
    S.prism(grow(t, -0.25), 13.6, 19, wall, { pat: [ARCADE, 2.1, 4.4], from: 14, flood: 0.9, lit: 0 }), S.prism(grow(t, -0.6), 19, 23, wall, { pat: [ARCADE, 1.9, 3.5], from: 19.2, flood: 0.9, lit: 0 });
    for (const [y, r] of [[6.8, 0.2], [13.2, 0.35], [18.7, 0.15], [22.7, -0.2]]) S.prism(grow(t, r), y, y + 0.5, WHITE, { flood: 0.8 });
    for (const F of S.faces(t)) F.box(-0.05, 0.6, -0.4, 0.1, 1.2, 13.3, WHITE), F.box(F.L - 0.6, F.L + 0.05, -0.4, 0.1, 1.2, 13.3, WHITE);
    S.prism(circle(tx, tz, 1.95, 16), 23.2, 26, LEAD, { shape: 5, rh: 2.7, roof: LEAD, flood: 0.8 }), cross(S, tx, tz, 25.9, 1.6);
  }
}

/** Agioi Apostoloi, 11th to 12th century, lengthened to the west in the 18th: hardly bigger than a room. Here the rising began on 23 March 1821. */
function apostoloi(S) {
  const c = [198, -577.7], N = S.face([204, -579.1], [195.3, -583.1], c), W = 7.2, o = { flood: 0.9, lit: 0.2 }, stone = { pat: [ROUGH, 0.6, 0.35], ...o }; // N looks north, from the east end to the west
  const east = N.quad(0, 4.3, -W + 0.9, -0.9), west = N.quad(4.3, N.L + 1.6, -W, 0);
  // the old part: rubble with brick, a cross under tiles
  S.prism(east, 0, 3.6, 0xb58f6c, { ...stone, roof: TILES });
  for (const y of [1.2, 2.2, 3.2]) S.prism(grow(east, 0.04), y, y + 0.12, BRICK);
  N.box(0.1, 4.3, -W / 2 - 1.25, -W / 2 + 1.25, 3.4, 5.3, 0xb58f6c, { ...stone, shape: 1, rh: 0.9, dir: (N.along() + 90) % 360, roof: TILES });
  N.box(1, 3.4, -W + 0.8, -0.8, 3.4, 5.3, 0xb58f6c, { ...stone, shape: 1, rh: 0.9, dir: N.along(), roof: TILES });
  const [x, z] = N.at(2.2, -W / 2);
  S.prism(circle(x, z, 1.25, 8), 4.8, 6.8, 0xb27a5c, { pat: [ARCHED, 0.96, 1.5], from: 5.1, ...o }), S.prism(circle(x, z, 1.5, 8), 6.8, 7.9, TILES, { shape: 5, rh: 1, roof: TILES, ...o }), cross(S, x, z, 7.8, 0.9);
  for (const v of [-W / 2, -1.9, -W + 1.9]) S.prism(circle(...N.at(0, v), v === -W / 2 ? 1.05 : 0.7, 8), 0, v === -W / 2 ? 3.4 : 2.9, 0xb58f6c, { ...stone, shape: 6, rh: 0.6, roof: TILES });
  // the later part, of dressed stone, with its own dome
  S.prism(west, 0, 5, ASHLAR, { pat: [SLABS, 0.8, 0.4], ...o, roof: TILES }), S.prism(grow(west, 0.2), 4.8, 5.1, 0xddcfb0, { roof: TILES });
  S.prism(grow(west, 0.25), 5.1, 6.7, TILES, { shape: 2, rh: 1.5, roof: TILES });
  const [wx, wz] = N.at(7.7, -W / 2);
  S.prism(circle(wx, wz, 1.7, 8), 5.4, 8, ASHLAR, { pat: [ARCHED, 1.3, 2], from: 5.8, ...o }), S.prism(circle(wx, wz, 1.95, 8), 8, 9.5, TILES, { shape: 5, rh: 1.4, roof: TILES, ...o }), cross(S, wx, wz, 9.4, 1);
  const E = S.face(N.at(N.L + 1.6, 0), N.at(N.L + 1.6, -W), c);
  pane(E, E.L / 2, 1.5, 0.3, 2.9, ARCHED, 0xddcfb0, { v: 0.05 }), E.steps(E.L / 2 - 1.2, E.L / 2 + 1.2, 0, 2, MARBLE);
  // the bell tower in the corner between the two parts, on the north
  const t = N.quad(2.5, 4.5, -0.9, 1.1);
  S.prism(t, 0, 8.4, ASHLAR, { pat: [SLABS, 0.8, 0.4], ...o });
  for (const [y, h] of [[8.4, 2.7], [11.3, 2.5]]) S.prism(grow(t, -0.1), y, y + h, ASHLAR, { pat: [ARCADE, 1.8, h - 0.4], from: y, lit: 0, flood: 0.9 }), S.prism(grow(t, 0.2), y + h - 0.1, y + h + 0.2, 0xe2d6ba);
  S.prism(grow(t, 0.1), 14, 15.4, TILES, { shape: 6, rh: 1.3, roof: TILES }), cross(S, ...mean(t), 15.2, 0.9);
}

/** A public building of the 1890s on two floors: tall windows with hoods, a marble balcony over the door, a tiled roof. */
function civic(front, { wall, trim = WHITE, h = 11, text, tiles = TILES, flags = true, door = 0x3b4a3a, ends = 0 }) {
  return (S, own) => {
    const q = rect(own[0].rings[0]), F = S.face(...front, mean(q)), m = F.L / 2, H = (h - 1) / 2, bay = 3.1;
    S.settle(range(1, F.L - 1, 5).map((u) => F.at(u, 1)), 0.5);
    S.prism(grow(q, 0.15), 0, 1, ASHLAR), S.prism(q, 1, h, wall, { pat: [NEO, bay, H], from: 1, flood: 0.5 });
    S.prism(grow(q, 0.16), 1 + H - 0.2, 1 + H + 0.15, trim), crown(S, q, h, { col: trim, out: 0.7, rail: null });
    S.prism(grow(q, 0.6), h, h + 3, trim, { shape: 2, rh: 2.9, roof: tiles });
    for (const K of S.faces(q)) { for (const [a, b] of [[-0.12, 0.7], [K.L - 0.7, K.L + 0.12]]) K.box(a, b, -0.4, 0.16, 1, h - 0.5, trim); hoods(K, bay, 1 + H, H, { peak: 'turns', col: trim }), hoods(K, bay, 1, H, { col: trim }); }
    // the middle stands forward under a gable
    F.box(m - 4.4, m + 4.4, -0.2, 0.35, 1, h, wall, { pat: [NEO, 2.93, H], from: 1, flood: 0.6 });
    for (const u of [-4.4, -1.5, 1.5, 4.4]) F.box(m + u - 0.3, m + u + 0.3, 0.3, 0.55, 1, h - 0.6, trim);
    F.pediment(m - 4.8, m + 4.8, -3, 0.9, h, 2.5, trim, wall), F.box(m - 1.1, m + 1.1, 0.3, 0.45, 0.8, 4.6, door), F.steps(m - 2, m + 2, 0.35, 5, MARBLE);
    balcony(F, m - 3, m + 3, 1 + H + 0.1, { out: 1.6, stone: true });
    for (let k = 0; k < ends; k++) for (const u of [m - 7.4 - k * 3.1, m + 7.4 + k * 3.1]) balcony(F, u - 0.9, u + 0.9, 1 + H + 0.1, { out: 0.8 });
    if (text) F.sign(text, m, 0.6, h - 0.55, 0.55, 0x4a4238, { serif: 1 });
    if (flags) flag(F, m, 0.8, h + 2.2, 'gr');
  };
}

/** The Cultural Centre, 1911: a small classical house with a porch of three arches on marble columns, and the glass wing of five floors that was put behind it. */
function cultural(S) {
  const c = [86, -132], F = S.face([66.5, -150.9], [63.5, -127.6], c), m = F.L / 2, wall = 0xefd9a8, D = 14, h = 11.4, H = 5.2, q = F.quad(0.5, F.L - 0.5, -D, 0);
  S.settle([F.at(3, 1), F.at(m, 1), F.at(F.L - 3, 1)], 0.5);
  F.box(1, F.L - 1, -D - 25, -D, 0, 19, 0x2c4450, { pat: [GLASS, 1.8, 3.7], from: 0.2, lit: 0.7, roof: ROOF }), F.slabs(0.8, F.L - 0.8, [3.7, 7.4, 11.1, 14.8, 18.5], 0.35, -D - 25.2, -D + 0.2, 0xd9d9d4);
  S.prism(grow(q, 0.15), 0, 1, ASHLAR), S.prism(q, 1, h, wall, { pat: [NEO, 3.1, H], from: 1, flood: 0.6 }), S.prism(grow(q, 0.16), 1 + H - 0.2, 1 + H + 0.15, WHITE), crown(S, q, h, { col: WHITE, out: 0.7 });
  for (const K of S.faces(q)) { hoods(K, 3.1, 1 + H, H, { peak: true }), hoods(K, 3.1, 1, H); for (const [a, b] of [[-0.12, 0.7], [K.L - 0.7, K.L + 0.12]]) K.box(a, b, -0.4, 0.16, 1, h - 0.5, WHITE); }
  F.box(m - 5, m + 5, 0, 3.2, 0, 1, MARBLE), F.steps(m - 5, m + 5, 3.2, 5, MARBLE, 0.2);
  for (const k of [-1, 0, 1]) archway(F, m + k * 3.1, 1.3, 2.2, 3, 4.3, 6.2, WHITE, { n: 8, ring: 0.3 });
  F.columns([-1.5, -0.5, 0.5, 1.5].map((k) => m + k * 3.1), 2.6, 0.27, 1, 4.6, MARBLE), F.box(m - 5, m + 5, -0.1, 3, 6, 6.4, WHITE);
  balcony(F, m - 5, m + 5, 6.4, { out: 3, stone: true }), F.pediment(m - 5, m + 5, -3, 0.5, h + 0.2, 2.6, WHITE, wall), F.box(m - 1.1, m + 1.1, 0, 0.12, 1, 4.2, 0x4a3322);
  F.sign('ΠΝΕΥΜΑΤΙΚΟ ΚΕΝΤΡΟ', m, 0.6, h - 0.45, 0.6, 0x4a4238, { serif: 1 });
}

/** The Rex, 1899: the grand hotel of the town, four storeys next to the old Town Hall. */
function rex(S) {
  const c = [64, -288], F = S.face([75.4, -295.6], [72.4, -281], c), q = F.quad(0, F.L, -21, 0), h = 16.6, H = 3.9, wall = 0xf3e6c4;
  S.settle([F.at(2, 1), F.at(F.L - 2, 1)], 0.5);
  S.prism(q, 0, h, wall, { pat: [NEO, 2.9, H], from: 1, flood: 0.6, lit: 0.6 }), S.prism(grow(q, 0.14), 0, 4.6, 0xd8ccb0, { pat: [SLABS, 1.5, 0.55] });
  for (const K of S.faces(q)) { for (const f of [1, 2, 3]) hoods(K, 2.9, 1 + H * f, H, { peak: f === 1 }); for (const [a, b] of [[-0.12, 0.7], [K.L - 0.7, K.L + 0.12]]) K.box(a, b, -0.4, 0.18, 4.6, h - 0.5, WHITE); }
  for (const y of [4.6, 8.6, 12.5]) S.prism(grow(q, 0.2), y, y + 0.35, WHITE);
  crown(S, q, h, { col: WHITE, out: 0.9 });
  const n = 5, w = F.L / n;
  for (let k = 0; k < n; k++) F.box(w * (k + 0.2), w * (k + 0.8), 0, 0.2, 0.4, 3.7, k === 2 ? 0x4a3322 : 0x20252a, { pat: [GLASS, 1.2, 3.3], lit: 0.9 }), balcony(F, w * (k + 0.12), w * (k + 0.88), 8.9, { out: 0.9 }), k % 2 && balcony(F, w * (k + 0.12), w * (k + 0.88), 12.8, { out: 0.8 });
  balcony(F, 0.5, F.L - 0.5, 4.9, { out: 1.3, stone: true }), F.sign('REX', F.L / 2, 1.35, 5.3, 0.9, 0x6b4a22, { glow: 0.8, serif: 1 });
}

/** The railway station of the town, 1892: stone with frames of red brick, arched windows, a clock on the higher part in the middle. */
function station(S) {
  const c = [-154.8, 58.9], ends = [[[-138, 69.7], [-165.5, 41.8]], [[-171.8, 48.1], [-144.3, 76]]], F = S.face(...ends[0], c), B = S.face(...ends[1], c), W = 8.9, m = F.L / 2, wall = 0xd9c49a, o = { flood: 0.5, lit: 0.3 };
  const q = F.quad(0, F.L, -W, 0), mid = F.quad(m - 7, m + 7, -W - 0.4, 0.4);
  S.prism(grow(q, 0.15), 0, 0.9, ASHLAR), S.prism(q, 0.9, 5.4, wall, { pat: [SLABS, 0.9, 0.45], ...o }), S.prism(grow(q, 0.2), 5.2, 5.6, BRICK);
  S.prism(grow(q, 0.7), 5.5, 8, 0x5d4a3c, { shape: 2, rh: 2.4, roof: TILES });
  S.prism(mid, 0.9, 10.2, wall, { pat: [SLABS, 0.9, 0.45], ...o }), S.prism(grow(mid, 0.2), 5.2, 5.6, BRICK), S.prism(grow(mid, 0.25), 9.9, 10.3, BRICK);
  S.prism(grow(mid, 0.7), 10.2, 12.8, 0x5d4a3c, { shape: 2, rh: 2.5, roof: TILES });
  for (const K of [F, B]) {
    for (const u of [2.7, 5.9, 9.1, K.L - 9.1, K.L - 5.9, K.L - 2.7]) K.box(u - 1, u + 1, 0, 0.1, 0.9, 4.6, BRICK), pane(K, u, 1.45, 1, 4.3, ARCHED, 0xe8dcc0, { v: 0.12 });
    for (const k of [-2, -1, 0, 1, 2]) for (const [y0, y1] of [[0.9, 4.7], [6.1, 9.2]]) if (k || y0 < 2) K.box(m + k * 2.7 - 0.95, m + k * 2.7 + 0.95, 0.4, 0.5, y0, y1, BRICK), pane(K, m + k * 2.7, 1.4, y0 + 0.1, y1 - 0.3, ARCHED, 0xe8dcc0, { v: 0.52 });
    // the clock
    for (const [r, col, v] of [[1.15, BRICK, 0.55], [0.95, WHITE, 0.62]]) for (let k = 0; k < 6; k++) { const a = (k + 0.5) * (Math.PI / 12), u = Math.cos(a) * r, y = Math.sin(a) * r; K.box(m - u, m + u, 0.4, v, 7.9 - y, 7.9 + y, col, { flood: 0.9 }); }
    K.box(m - 0.05, m + 0.05, 0.6, 0.66, 7.85, 8.6, 0x1c1c1c), K.box(m - 0.05, m + 0.5, 0.6, 0.66, 7.85, 7.95, 0x1c1c1c);
    for (const [a, b] of [[-0.1, 0.6], [K.L - 0.6, K.L + 0.1]]) K.box(a, b, -0.4, 0.12, 0.9, 5.2, BRICK);
  }
  F.sign('ΚΑΛΑΜΑΤΑ', m, 0.45, 5.75, 0.6, 0x3a3028, { serif: 1 }), B.sign('ΚΑΛΑΜΑΤΑ', m, 0.45, 5.75, 0.6, 0x3a3028, { serif: 1 });
  B.box(1, B.L - 1, 0, 3.4, 4.7, 4.9, 0x7a4a36, { roof: TILES }), B.fins(1.4, B.L - 1.4, 9, 0.16, 3, 3.2, 0, 4.7, 0x3a4a3e);
}

/** The house of the station master in the Railway Park, where the line ended: two floors under tiles. */
function master(S) {
  const q = [[-71.2, 1065.4], [-63, 1065.7], [-63.5, 1079.5], [-71.7, 1079.2]], c = mean(q);
  S.prism(grow(q, 0.12), 0, 0.8, ASHLAR), S.prism(q, 0.8, 8, 0xecd38a, { pat: [SHUTTERS, 2.9, 3.6], from: 0.8, flood: 0.5 }), S.prism(grow(q, 0.14), 4.3, 4.6, BRICK), S.prism(grow(q, 0.6), 8, 10.2, 0x5d4a3c, { shape: 2, rh: 2.1, roof: TILES });
  for (const F of S.faces(q)) for (const [a, b] of [[-0.1, 0.5], [F.L - 0.5, F.L + 0.1]]) F.box(a, b, -0.3, 0.12, 0.8, 7.8, BRICK);
  const P = S.face(q[3], q[0], c);
  P.box(0.4, P.L - 0.4, 0, 2.8, 3.9, 4.1, 0x7a4a36, { roof: TILES }), P.fins(0.8, P.L - 0.8, 4, 0.14, 2.4, 2.55, 0, 3.9, 0x3a4a3e), P.sign('ΚΑΛΑΜΑΤΑ - ΛΙΜΗΝ', P.L / 2, 0.1, 4.75, 0.5, 0x3a3028, { serif: 1 });
}

/** The Central Market, two hundred metres of stalls between the KTEL and the old town: a long hall under a row of tiled roofs. */
function market(S, own) {
  const ring = own[0].rings[0], A = [508.8, -974.8], B = [304.1, -824.2], F = S.face(A, B, [385, -910]), W = 23, n = 14, w = F.L / n, wall = 0xe9dcc0;
  S.settle([F.at(w, 2), F.at(F.L - w, 2), F.at(F.L / 2, 2)], 0.3);
  S.prism(ring, -2, 0.5, 0xb8b1a2);
  for (let k = 0; k < n; k++) {
    const q = F.quad(w * k, w * (k + 1), -W, -1);
    S.prism(q, 0.4, 6.2, wall, { pat: [ARCADE, w / 3, 5], from: 0.4, lit: 0.8, flood: 0.4 }), S.prism(grow(q, 0.3), 6.2, 9.2, 0xd8ccb0, { shape: 1, rh: 2.8, dir: F.along(), roof: TILES });
    for (const v of [-1, -W]) F.box(w * k - 0.3, w * k + 0.3, v - 0.35, v + 0.35, 0, 6.6, 0xc9a888);
  }
  F.sign('ΚΕΝΤΡΙΚΗ ΑΓΟΡΑ', F.L * 0.5, -0.9, 6.35, 1.1, 0x7a3a28, { serif: 0 });
}

/** The old cigarette factory of Karelias: sheds of stone on two floors, one saw-toothed roof after the other. */
function karelia(S, own) {
  const ring = own[0].rings[0], c = mean(ring), F = S.face([506.6, -421.5], [598.3, -401], c), n = 6, w = F.L / n, o = { pat: [PUNCHED, 3.6, 4], from: 0.8, flood: 0.4 };
  S.prism(ring, 0, 8.2, 0xe3cfa6, { ...o, roof: ROOF }), S.prism(grow(ring, 0.15), 0, 0.9, RUBBLE), S.prism(grow(ring, 0.2), 4.5, 4.8, 0xcfa98a), S.prism(grow(ring, 0.3), 7.9, 8.3, 0xcfa98a, { roof: ROOF });
  for (let k = 0; k < n; k++) F.box(w * k + 0.2, w * (k + 1) - 0.2, -39.5, 0.1, 8.2, 11.4, 0xe3cfa6, { shape: 1, rh: 3.1, dir: F.along(), roof: TILES });
  const [x, z] = F.at(F.L * 0.72, -20);
  S.prism(circle(x, z, 1.5, 8), 8, 13, BRICK), S.prism(circle(x, z, 1.15, 12), 13, 26, BRICK), S.prism(circle(x, z, 1.4, 12), 25.4, 26, 0x8a4633);
}

/** The Archaeological Museum in the hall of the old market: plastered walls between stone corners, under tiles. */
function museum(S, own) {
  const ring = own[0].rings[0], F = S.face(ring[0], ring[1], mean(ring));
  S.settle([F.at(4, 1), F.at(F.L - 4, 1)], 0.4);
  S.prism(grow(ring, 0.15), 0, 0.9, ASHLAR), S.prism(ring, 0.9, 7.6, 0xeed8a6, { pat: [ARCHED, 3.6, 6.2], from: 1, flood: 0.6, roof: TILES }), S.prism(grow(ring, 0.2), 7.4, 7.8, WHITE, { roof: TILES }), S.prism(grow(ring, 0.6), 7.7, 10, 0x5d4a3c, { shape: 2, rh: 2.1, roof: TILES });
  for (const K of S.around(ring)) if (K.L > 6) for (const [a, b] of [[0, 0.8], [K.L - 0.8, K.L]]) K.box(a, b, -0.4, 0.14, 0.9, 7.4, ASHLAR, { pat: [SLABS, 0.8, 0.45] });
  F.sign('ΑΡΧΑΙΟΛΟΓΙΚΟ ΜΟΥΣΕΙΟ ΜΕΣΣΗΝΙΑΣ', F.L / 2, 0.1, 6.7, 0.5, 0x4a3a28, { serif: 1 });
}

/** The house of the Dance Festival: plain blocks of pale plaster, the stage tower above them, glass at the door. */
function dance(S, own) {
  const ring = own[0].rings[0], W = 0xe9e5dc, F = S.face([-338.2, -142.9], [-315, -122.6], mean(ring));
  S.prism(ring, 0, 9.4, W, { pat: [SLABS, 3, 1.5], roof: ROOF, flood: 0.4 }), S.prism(grow(ring, 0.15), 9.3, 10, WHITE, { roof: ROOF });
  F.box(6, 27, -32, -8, 9.4, 18.5, 0xd8d2c5, { pat: [SLABS, 3, 1.5], roof: ROOF, flood: 0.5 }), F.box(3, F.L - 3, -0.2, 0.1, 0.4, 7.8, 0x2a3a43, { pat: [GLASS, 1.8, 3.7], lit: 0.9 }), F.box(1, F.L - 1, 0, 3, 7.8, 8.3, 0xb5452f);
  F.sign('ΜΕΓΑΡΟ ΧΟΡΟΥ ΚΑΛΑΜΑΤΑΣ', F.L / 2, 0.2, 8.6, 0.75, 0x33302c, { glow: 0.6 });
}

/** A church of one nave: stone or plaster, a tiled roof, an apse in the east and a bell gable over the door. q: its corners, the west wall first. */
function parish(q, { wall, stone = false, h = 7.5, tower = 0 }) {
  return (S) => {
    const c = mean(q), W = S.face(q[0], q[1], c), D = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]), m = W.L / 2, o = { flood: 0.6, lit: 0.3 };
    S.prism(q, 0, h, wall, { pat: stone ? [ROUGH, 0.7, 0.4] : [ARCHED, 3.4, h - 2], from: 1.6, ...o }), S.prism(grow(q, 0.3), h - 0.3, h + W.L * 0.2, 0xd9cdb4, { shape: 1, rh: W.L * 0.2, dir: W.along(), roof: TILES });
    S.prism(circle(...W.at(m, -D), W.L * 0.24, 14), 0, h - 1, wall, { pat: stone ? [ROUGH, 0.7, 0.4] : [PLAIN], ...o }), S.prism(circle(...W.at(m, -D), W.L * 0.26, 14), h - 1, h + 0.6, TILES, { shape: 6, rh: 1.4, roof: TILES });
    pane(W, m, 2.2, 0.2, 4, ARCHED, WHITE, { v: 0.08 });
    const top = h + W.L * 0.2;
    if (tower) { const t = W.quad(0, 3, -3, 0.2); S.prism(t, 0, tower, wall, { pat: [ARCADE, 1.5, 3], from: tower - 3.4, ...o }), S.prism(grow(t, 0.3), tower - 0.1, tower + 1.8, TILES, { shape: 6, rh: 1.6, roof: TILES }); } else archway(W, m, 0.6, -0.5, 0.1, top + 0.7, top + 1.8, wall, { n: 6, ring: 0.3 }), W.box(m - 1.3, m - 0.6, -0.5, 0.1, top - 1, top + 1.8, wall), W.box(m + 0.6, m + 1.3, -0.5, 0.1, top - 1, top + 1.8, wall);
  };
}

/** The gate of the castle, on the side of the town: a square tower with a vaulted passage, and the lion of Saint Mark over it. */
function gate(S) {
  const F = S.face([558.9, -801.5], [550.2, -806.5], [558, -812]), m = F.L / 2, o = { pat: [ROUGH, 0.7, 0.4], flood: 0.9, lit: 0 }, D = 8.4;
  S.y = S.H(556, -806) + 0.1;
  for (const [a, b] of [[-0.6, m - 1.6], [m + 1.6, F.L + 0.6]]) F.box(a, b, -D, 0, -3, 7.4, RUBBLE, o), S.block(F.quad(a, b, -D, 0));
  archway(F, m, 1.6, -D, 0, 2.6, 7.4, RUBBLE, { n: 10, ring: 0.45, trim: 0xd9c9a6, o });
  F.box(m - 0.8, m + 0.8, 0, 0.12, 5, 6.2, 0xe6dfcd, { flood: 1 }), F.box(m - 0.55, m + 0.35, 0.1, 0.2, 5.3, 5.75, 0xcabfa6, { flood: 1 }), F.box(m + 0.2, m + 0.55, 0.1, 0.22, 5.55, 6, 0xcabfa6, { flood: 1 });
}
/** What stands of the keep on the top of the rock, over a cistern. */
function keep(S) {
  const q = [[508, -868], [520, -874], [525, -864], [513, -858]], o = { pat: [ROUGH, 0.7, 0.4], flood: 0.9, lit: 0 };
  S.y = S.H(516, -866);
  S.prism(q, -3, 4.6, RUBBLE, { ...o, roof: 0xa89670 });
  const F = S.face(q[0], q[1], mean(q));
  F.slope(0, F.L * 0.6, -3, 0, 4.4, 8.2, 5.6, RUBBLE, o), F.slope(0, 2.6, -F.L * 0.8, 0, 4.4, 8.2, 6, RUBBLE, o), S.block(q);
}
/** Evangelistria: the white chapel among the pines of the castle. */
const chapel = parish([[534.5, -872.7], [537.3, -879.8], [545.8, -876.6], [543, -869.4]], { wall: 0xf4f0e4, h: 4 });

/** Name, footprints it replaces, recipe, and its outline if the map has it but not as a building. */
export const KALAMATA = [
  ['Υπαπαντή', ['w122898038'], ypapanti],
  ['Άγιοι Απόστολοι', ['w122898628'], apostoloi],
  ['Παλιό Δημαρχείο', ['w651905630'], civic([[79.4, -314.8], [75.7, -297.1]], { wall: 0xe9c98a, text: 'ΔΗΜΑΡΧΕΙΟΝ' })],
  ['Ξενοδοχείο Ρεξ', [], rex, [[75.4, -295.6], [72.4, -281], [51.8, -285.2], [54.8, -299.8]]],
  ['Πνευματικό Κέντρο', ['w655419054'], cultural],
  ['Σιδηροδρομικός Σταθμός', ['w122991715'], station],
  ['Σταθμός Λιμένος', ['w299466795'], master],
  ['Κεντρική Αγορά', ['w122899985'], market],
  ['Εργοστάσιο Καρέλια', ['w771470995'], karelia],
  ['Αρχαιολογικό Μουσείο', ['w122898627'], museum],
  ['Στρατιωτικό Μουσείο', ['w122898631'], civic([[430.4, -535.6], [414.6, -540.4]], { wall: 0xe8d6b0, h: 9.6 })],
  ['Μέγαρο Χορού', ['w298237822'], dance],
  ['Άγιος Νικόλαος Φλαρίου', ['w122899966'], parish([[222.5, -304.9], [231.3, -320.5], [254.3, -307.7], [245.6, -292.1]], { wall: 0xd8c6a2, stone: true, h: 7.6, tower: 13 })],
  ['Ευαγγελίστρια', ['w543135640'], chapel],
  ['Πύλη του Κάστρου', [], gate, [[558.9, -801.5], [550.2, -806.5], [554.4, -813.7], [563, -808.8]]],
  ['Κάστρο', [], keep, [[508, -868], [520, -874], [525, -864], [513, -858]]],
];
