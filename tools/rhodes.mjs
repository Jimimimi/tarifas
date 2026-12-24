// The buildings one knows Rhodes by: the knights' walled town of sandstone, and what the Italians built outside it between 1912 and 1940.
// Same table and same words as in famous.mjs, which adds these for that city.
import * as G from './geo.mjs';
import { archway, balcony, flag, pane } from './centre.mjs';
import { ARCADE, ARCHED, GLASS, LOUVRE, NEO, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, TILES, WHITE, circle, grow, range, rect } from './site.mjs';

const SAND = 0xd5bd94, PALE = 0xe5d2ae, DEEP = 0xbda078, CREAM = 0xefe0c2, LEAD = 0x8f9391, ROOF = 0xb9a888, GRASS = 0x8f8a5a, OPENING = 0x2b241d, WOOD = 0x5a3f2a;
const ASHLAR = { pat: [ROUGH, 0.9, 0.45], flood: 0.8, lit: 0 };
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
const longest = (S, ring) => S.around(ring).reduce((a, f) => (f.L > a.L ? f : a));
/** The wall of a ring that looks most towards (x, z). */
const towards = (S, ring, x, z, least = 5) => S.around(ring).filter((F) => F.L > least).reduce((a, F) => {
  const m = F.at(F.L / 2, 0), d = Math.hypot(x - m[0], z - m[1]), k = ((x - m[0]) * F.n[0] + (z - m[1]) * F.n[1]) / d - d / 900;
  return k > a[0] ? [k, F] : a;
}, [-9, null])[1];

/** Merlons along the edge of a flat roof. */
function merlons(S, ring, y, { h = 1.2, w = 0.95, gap = 0.75, t = 0.5, col = SAND } = {}) {
  for (const F of S.around(ring)) {
    const n = Math.floor((F.L + gap) / (w + gap));
    if (n < 1) continue;
    const step = F.L / n;
    for (let k = 0; k < n; k++) F.box(step * k + (step - w) / 2, step * k + (step + w) / 2, -t, 0, y, y + h, col, ASHLAR);
  }
}
/** A round tower: a sloping foot, a rope of stone, merlons. */
function drum(S, x, z, r, h, { col = SAND, n = 28, foot = 0.9, teeth = true, from = 0 } = {}) {
  S.prism(circle(x, z, r + foot, n), from, from + 1.6, DEEP, ASHLAR), S.prism(circle(x, z, r + foot * 0.45, n), from + 1.6, from + 3.4, col, ASHLAR);
  S.prism(circle(x, z, r, n), from, h, col, { ...ASHLAR, roof: ROOF }), S.prism(circle(x, z, r + 0.22, n), h - 1.5, h - 1.15, PALE, ASHLAR);
  if (!teeth) return;
  for (let k = 0, m = Math.round((r * 6.2832) / 1.75); k < m; k++) {
    const a = (k / m) * 6.2832, b = a + 0.95 / r, at = (q, d) => [x + Math.cos(q) * d, z + Math.sin(q) * d];
    S.prism([at(a, r), at((a + b) / 2, r), at(b, r), at(b, r - 0.55), at(a, r - 0.55)], h, h + 1.2, col, ASHLAR);
  }
}
/** The knights' window: a stone cross in it, a moulding over it. */
function cross(F, u, y, w = 1.5, h = 2.1) {
  F.box(u - w / 2 - 0.22, u + w / 2 + 0.22, -0.1, 0.07, y - 0.2, y + h + 0.22, PALE, { flood: 0.8 }), F.box(u - w / 2, u + w / 2, -0.1, 0.09, y, y + h, OPENING, { flood: 0.1 });
  F.box(u - 0.08, u + 0.08, -0.1, 0.14, y, y + h, PALE), F.box(u - w / 2, u + w / 2, -0.1, 0.14, y + h * 0.62, y + h * 0.62 + 0.15, PALE), F.box(u - w / 2 - 0.35, u + w / 2 + 0.35, 0, 0.2, y + h + 0.22, y + h + 0.38, PALE);
}
/** A round-headed doorway into the dark. */
function portal(F, u, r, spring, { v = 0, col = PALE, dark = OPENING } = {}) {
  const n = 8, at = (q, k) => [u - q * Math.cos((Math.PI * k) / n), spring + q * Math.sin((Math.PI * k) / n)];
  F.box(u - r - 0.4, u + r + 0.4, v - 0.1, v + 0.1, 0, spring, col), F.box(u - r, u + r, v - 0.1, v + 0.14, 0, spring, dark, { flood: 0.1, lit: 0 });
  for (let k = 0; k < n; k++) for (const [q, o, c] of [[r + 0.4, 0.1, col], [r, 0.14, dark]]) { const [a, y] = at(q, k), [b, z] = at(q, k + 1); F.box(a, b, v - 0.1, v + o, spring - 0.02, Math.max(spring, (y + z) / 2), c, { flood: c === dark ? 0.1 : 0.8, lit: 0 }); }
}
/** An old wall, or the earth heaped up behind it. */
const wall = (h, { teeth, stop, roof = ROOF, col = SAND, foot = 0.35 } = {}) => (S, own) => {
  const [ring, ...holes] = own[0].rings;
  if (foot) S.prism(grow(ring, foot), 0, 1.5, DEEP, { ...ASHLAR, holes });
  S.prism(ring, 0, h, col, { ...ASHLAR, roof, holes }), S.prism(grow(ring, 0.18), h - 1.3, h - 1, PALE, { ...ASHLAR, holes });
  if (teeth) merlons(S, ring, h, { col });
  if (stop) S.block(ring); // the map has no house here for the cars to run into
};
const tower = (h, r, at) => (S, own) => { const [x, z] = at ?? mean(own[0].rings[0]); drum(S, x, z, r, h); };

/** A gate for the traffic: an arch in the wall between a and b, and what stands beside it. */
const gate = (a, b, { r = 4.4, spring = 3.2, top = 10.4, deep = 2.6, arms = true, wing = [0, 0], shield = true } = {}) => (S) => {
  const F = S.face(a, b, [a[0] + (b[1] - a[1]), a[1] - (b[0] - a[0])]), m = F.L / 2;
  S.settle([F.at(m, 0)], 0.5);
  archway(F, m, r, -deep, deep, spring, top, SAND, { n: 12, ring: 0.7, o: ASHLAR });
  for (const [p, q] of [[-wing[0], m - r], [m + r, F.L + wing[1]]]) F.box(p, q, -deep, deep, 0, top, SAND, ASHLAR), F.box(p, q, -deep - 0.2, deep + 0.2, 0, 1, DEEP, ASHLAR), S.block(F.quad(p, q, -deep, deep));
  const all = F.quad(-wing[0], F.L + wing[1], -deep, deep);
  S.prism(grow(all, 0.2), top - 1.2, top - 0.85, PALE, ASHLAR);
  if (arms) merlons(S, all, top);
  if (shield) for (const v of [-deep - 0.12, deep]) F.box(m - 0.7, m + 0.7, v, v + 0.12, spring + r + 0.9, spring + r + 2.3, WHITE, { flood: 0.9 });
};

// ---------------------------------------------------------------- the knights' town
/** The castle of the Grand Masters, 14th century, put up again by the Italians in 1937-40: one block round a yard, two horseshoe towers at the gate, a square one over the west side. */
function grandMaster(S, own) {
  const rings = own[0].rings.map((r) => r), ring = rings.reduce((a, r) => (Math.abs(G.ringArea(r)) > Math.abs(G.ringArea(a)) ? r : a)), holes = rings.filter((r) => r !== ring);
  const H = 15.5;
  S.prism(grow(ring, 0.5), 0, 2, DEEP, { ...ASHLAR, holes }), S.prism(ring, 0, H, SAND, { ...ASHLAR, roof: ROOF, holes }), S.prism(grow(ring, 0.2), H - 1.5, H - 1.15, PALE, { ...ASHLAR, holes });
  merlons(S, ring, H);
  for (const h of holes) merlons(S, h, H, { h: 0.9 });
  // great windows upstairs, small ones below; an arcade round the yard
  for (const F of S.around(ring)) if (F.L > 9) for (let k = 0, n = Math.floor(F.L / 5.4); k < n; k++) { const u = (F.L * (k + 0.5)) / n; cross(F, u, 8.6, 1.7, 2.6); if (k % 2) F.box(u - 0.4, u + 0.4, -0.1, 0.06, 4, 5.2, OPENING, { flood: 0.1 }); }
  for (const h of holes) for (const F of S.around(h)) if (F.L > 9) F.box(1, F.L - 1, -0.12, 0.12, 0.2, 5.6, PALE, { pat: [ARCADE, 4.2, 5.4], from: 0.2, lit: 0.3 }), F.box(1, F.L - 1, -0.12, 0.1, 8, 11.4, SAND, { pat: [ARCHED, 4.2, 3.4], from: 8, lit: 0.3 });
  drum(S, -189, 359.6, 4.6, 23, { teeth: true }), drum(S, -178.5, 360.2, 4.2, 23, { teeth: true }), drum(S, -161.5, 361.8, 3.9, 18.5);
  const gateway = S.face([-184.6, 361.4], [-182.6, 361.5], [-183.6, 340]);
  gateway.box(-0.6, gateway.L + 0.6, -3, 0.1, 0, 17.5, SAND, ASHLAR), portal(gateway, gateway.L / 2, 1.2, 3.4, { v: 0.12 });
  // the keep on the west, and a square tower at each end of the north side
  for (const [q, h] of [[[[-231.2, 301.8], [-229.6, 279.6], [-207, 281.2], [-208.6, 303.4]], 25], [[[-161.6, 303], [-161, 288.4], [-147.8, 289.2], [-148.4, 303.8]], 20.5], [[[-236, 354.2], [-234.6, 340], [-221.4, 341], [-222.8, 355.2]], 20]]) {
    S.prism(q, H - 1, h, SAND, { ...ASHLAR, roof: ROOF }), S.prism(grow(q, 0.35), h - 1.5, h - 0.9, PALE, ASHLAR), merlons(S, grow(q, 0.3), h, { h: 1.4 });
    for (const F of S.faces(q)) for (const t of [0.3, 0.7]) cross(F, F.L * t, H + 1.4, 1.2, 1.8);
  }
  const [x, z] = [-218.5, 292]; S.prism(circle(x, z, 2.4, 12), 25, 28.4, SAND, { ...ASHLAR, roof: ROOF }), flag(S.face([x - 1, z], [x + 1, z], [x, z - 3]), 1, 0, 28.4, 'gr', 5);
}
/** 1512, by the Grand Master Emery d'Amboise: a gate between two thick round towers. */
function amboise(S) {
  S.settle([[-318, 303.5]], 0.5);
  drum(S, -314.6, 295.2, 5.6, 11.5, { foot: 1.1 }), drum(S, -316.4, 311.4, 5.6, 11.5, { foot: 1.1 });
  const F = S.face([-318.6, 298.6], [-319.6, 308.2], [-300, 304]), m = F.L / 2;
  archway(F, m, 1.9, -15, 0, 2.6, 11, SAND, { n: 10, ring: 0.5, o: ASHLAR });
  for (const [a, b] of [[-1, m - 1.9], [m + 1.9, F.L + 1]]) F.box(a, b, -15, 0, 0, 11, SAND, ASHLAR);
  merlons(S, F.quad(-1, F.L + 1, -15, 0), 11);
  F.box(m - 1.5, m + 1.5, 0, 0.15, 6, 8.8, WHITE, { flood: 1 }), F.box(m - 1, m + 1, 0.1, 0.24, 6.4, 8.3, 0xcbb890, { flood: 1 }); // the angel with the arms, in marble
}
/** 1478: the way in from the harbour, two bow-fronted towers with a deep row of brackets under the merlons. */
function marine(S, own) {
  S.settle([[190, 511]], 0.5);
  const at = [[179.6, 510.2, 4.9], [186, 523.4, 4.9]];
  for (const [x, z, r] of at) {
    drum(S, x, z, r, 14.4, { foot: 0.6 }), S.prism(circle(x, z, r + 0.7, 28), 12.6, 14.4, SAND, { ...ASHLAR, roof: ROOF });
    for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.2832, F = S.face([x + Math.cos(a - 0.05) * r, z + Math.sin(a - 0.05) * r], [x + Math.cos(a + 0.05) * r, z + Math.sin(a + 0.05) * r], [x, z]); F.box(0, F.L, -0.2, 0.65, 11.7, 12.7, PALE, ASHLAR); }
  }
  const F = S.face([184.6, 513.6], [187.6, 519.6], [178, 520]), m = F.L / 2;
  F.box(-1.5, F.L + 1.5, -6, -0.4, 5.8, 14.2, SAND, ASHLAR), archway(F, m, 1.8, -6, -0.2, 3, 6, SAND, { n: 10, ring: 0.45, o: ASHLAR }), F.box(m - 1.3, m + 1.3, -0.4, -0.15, 8, 10.4, WHITE, { flood: 1 }), merlons(S, F.quad(-1.5, F.L + 1.5, -6, -0.4), 14.2);
}
/** The hospital of the knights, 1440-89, now the museum: a plain front with an arcade of shops at the foot, a rib of a chapel over the door. */
function hospital(S, own) {
  const rings = own[0].rings, big = rings.filter((r) => Math.abs(G.ringArea(r)) > 90), ring = rings[0], H = 11.5, yards = rings.slice(1).filter((h) => G.pointInRing(...mean(h), ring));
  S.prism(ring, 0, H, SAND, { ...ASHLAR, roof: ROOF, holes: yards }), S.prism(grow(ring, 0.18), H - 0.5, H + 0.1, PALE, { ...ASHLAR, roof: ROOF, holes: yards }), S.prism(grow(ring, 0.12), 5.4, 5.75, PALE, { ...ASHLAR, holes: yards });
  for (const b of big.slice(1)) if (!yards.includes(b)) S.prism(b, 0, 7.6, SAND, { ...ASHLAR, roof: ROOF });
  const E = S.face([91.2, 411], [89.7, 463.4], [60, 440]);
  for (let k = 0; k < 8; k++) portal(E, 3.4 + k * 6.4, 1.9, 2.2);
  for (let k = 0; k < 8; k++) if (k !== 4) cross(E, 3.4 + k * 6.4, 6.8);
  E.box(26.4, 31.6, 0, 2.4, 3.8, H + 0.6, SAND, ASHLAR), pane(E, 29, 1.5, 6.8, 10.2, ARCHED, PALE, { v: 2.42 }), merlons(S, E.quad(26.4, 31.6, 0, 2.4), H + 0.6, { h: 0.8, w: 0.7, gap: 0.6 });
  for (const h of yards) for (const F of S.around(h)) F.box(0.4, F.L - 0.4, -0.1, 0.1, 0, H - 1, PALE, { pat: [ARCADE, 3.6, 5.2], from: 0, lit: 0.2 });
}
/** The inns, where the knights of each tongue met: cut stone, bands along the whole front, cross windows, now and then small towers over the door. */
const inn = ({ at, h = 10.4, towers = 0, teeth, arms = 1, door } = {}) => (S, own) => {
  const ring = own[0].rings[0], fronts = S.around(ring).filter((F) => F.L > 6);
  S.settle([mean(ring), at], 0.5);
  S.prism(ring, 0, h, SAND, { ...ASHLAR, roof: ROOF });
  for (const y of [h * 0.44, h - 0.6]) S.prism(grow(ring, 0.16), y, y + 0.32, PALE, ASHLAR);
  if (teeth) merlons(S, ring, h, { h: 0.9, w: 0.7, gap: 0.6 }); else S.prism(ring, h, h + 0.8, SAND, { ...ASHLAR, roof: ROOF, holes: [grow(ring, -0.45)] });
  const M = towards(S, ring, ...at);
  for (const F of fronts) { const n = Math.floor(F.L / 4); for (let k = 0; k < n; k++) { const u = (F.L * (k + 0.5)) / n; cross(F, u, h * 0.44 + 1.3, 1.3, 1.9); if (F !== M && k % 2) F.box(u - 0.35, u + 0.35, -0.1, 0.05, 1.8, 2.8, OPENING, { flood: 0.1 }); } }
  for (let k = 0, n = Math.max(1, Math.floor(M.L / 5)); k < n; k++) portal(M, (M.L * (k + 0.5)) / n, door ?? 1.25, 1.9);
  for (let k = 0; k < arms; k++) { const u = (M.L * (k + 1)) / (arms + 1); M.box(u - 0.5, u + 0.5, 0, 0.12, h * 0.44 + 0.6, h * 0.44 + 2, WHITE, { flood: 1 }), M.box(u - 0.35, u + 0.35, 0.1, 0.16, h * 0.44 + 0.75, h * 0.44 + 1.8, k % 2 ? 0x8f3a30 : 0xb9a27a); }
  for (let k = 0; k < towers; k++) { const [x, z] = M.at((M.L * (k + 0.5)) / towers, -0.2); S.prism(circle(x, z, 0.95, 10), h - 2.6, h + 2, SAND, ASHLAR), S.prism(circle(x, z, 0.25, 8), h - 3.4, h - 2.5, PALE), S.prism(circle(x, z, 1.1, 10), h + 1.5, h + 2.1, PALE, { roof: ROOF }); }
};
/** The inn of Auvergne stands with one end over the street. */
function auvergne(S, own) {
  const ring = own[0].rings[0];
  inn({ at: [118, 350], h: 9.4 })(S, own), S.block(ring);
  const F = S.face([82.6, 374], [91.7, 373.2], [87, 360]);
  archway(F, 5.6, 3.1, -8.4, 0, 2.4, 9.4, SAND, { n: 10, ring: 0.5, o: ASHLAR }), F.box(-0.2, 2.5, -8.4, 0, 0, 9.4, SAND, ASHLAR), F.box(8.7, F.L, -8.4, 0, 0, 9.4, SAND, ASHLAR);
  S.prism(F.quad(-0.2, F.L, -8.4, 0), 9.3, 9.7, PALE, { ...ASHLAR, roof: ROOF }), S.block(F.quad(-0.2, 2.5, -8.4, 0));
}
/** The knights' courthouse of 1507: an open hall below, stairs along the front. */
function kastellania(S, own) {
  const ring = own[0].rings[0];
  S.prism(ring, 0, 9.6, SAND, { ...ASHLAR, roof: ROOF }), S.prism(grow(ring, 0.2), 9.2, 9.8, PALE, { ...ASHLAR, roof: ROOF }), S.prism(grow(ring, 0.15), 4.7, 5.05, PALE, ASHLAR);
  for (const F of S.around(ring)) if (F.L > 6) { const n = Math.max(1, Math.floor(F.L / 4.4)); for (let k = 0; k < n; k++) portal(F, (F.L * (k + 0.5)) / n, 1.4, 2), cross(F, (F.L * (k + 0.5)) / n, 6, 1.3, 1.9); }
}
/** Our Lady of the Castle, 11th to 14th century: a plain high church with narrow pointed windows. */
function castleChurch(S, own) {
  const ring = own[0].rings[0], q = [[101.6, 392.4], [101.2, 412], [124.6, 412.6], [124.9, 392.6]], F = S.faces(q);
  S.prism(ring, 0, 8, SAND, { ...ASHLAR, roof: ROOF }), S.prism(F[1].quad(0, F[1].L, -14, -5.6), 0, 14.4, SAND, { ...ASHLAR, shape: 1, rh: 1.4, roof: ROOF });
  for (const f of F) for (let k = 0, n = Math.floor(f.L / 5); k < n; k++) f.box((f.L * (k + 0.5)) / n - 0.4, (f.L * (k + 0.5)) / n + 0.4, -0.1, 0.06, 3.6, 6.6, OPENING, { flood: 0.1 });
}
/** Our Lady of the Town: three apses and the walls of a Gothic church, open to the sky since the last war. */
function bourgou(S, own) {
  const ring = own[0].rings[0];
  S.prism(ring, 0, 1.1, DEEP, { ...ASHLAR, roof: 0xb5a176 });
  for (const F of S.around(ring)) if (F.L > 1) F.box(-0.05, F.L + 0.05, -0.9, 0, 0, F.L > 8 ? 4.2 : 8.4, SAND, ASHLAR);
  for (const [x, z] of [[420.8, 641.3], [423.4, 646.6], [423.6, 652]]) for (const s of [-0.5, 0.5]) S.prism(circle(x, z + s * 2, 0.45, 8), 0, 9, PALE, ASHLAR);
}

/** The mosques of the old town: a cube with a lead dome, a porch of arches before it, a slim minaret. */
const mosque = ({ col, h = 8.6, r, minaret, porch = 1, top = 24, pale = PALE }) => (S, own) => {
  const ring = own[0].rings[0], q = rect(ring), c = mean(q), [x, z] = c, F = porch ? towards(S, ring, ...minaret) : null, o = { flood: 0.7, lit: 0.2 };
  const low = h * 0.62;
  S.prism(ring, 0, low, col, { pat: [ARCHED, 3.6, low - 0.8], from: 0.6, roof: LEAD, ...o }), S.prism(grow(ring, 0.18), low - 0.3, low + 0.1, pale, { roof: LEAD });
  const E = S.face(q[0], q[1], c), W = S.face(q[1], q[2], c), a = Math.min(E.L, W.L) / 2 - 0.6, b = E.quad(E.L / 2 - a, E.L / 2 + a, -W.L / 2 - a, -W.L / 2 + a);
  S.prism(b, 0, h, col, { pat: [ARCHED, 3, 3], from: low + 0.2, roof: LEAD, ...o }), S.prism(grow(b, 0.2), h - 0.3, h + 0.1, pale, { roof: LEAD });
  S.prism(circle(x, z, r + 0.5, 12), h, h + 1.9, col, { pat: [ARCHED, 2, 1.8], from: h + 0.1, ...o }), S.prism(circle(x, z, r + 0.2, 28), h + 1.9, h + 1.9 + r * 0.72, LEAD, { shape: 5, rh: r * 0.72 - 0.05, roof: LEAD });
  S.prism(circle(x, z, 0.08, 6), h + 1.8 + r * 0.72, h + 3.4 + r * 0.72, 0xc9a640);
  if (F) for (let k = 0, n = Math.max(2, Math.round(F.L / 3.6)); k < n; k++) portal(F, (F.L * (k + 0.5)) / n, 1.2, 2.2, { col: pale });
  const [mx, mz] = minaret, M = 0xe6d8bc;
  S.prism(circle(mx, mz, 1.7, 8), 0, h, col, o), S.prism(circle(mx, mz, 1.05, 14), h, top - 6, M, o);
  for (const y of top > 30 ? [top - 14, top - 7] : [top - 7]) S.prism(circle(mx, mz, 1.35, 14), y - 0.5, y, M, o), S.prism(circle(mx, mz, 1.8, 14), y, y + 1.1, M, { pat: [SLOTS, 0.4, 1], from: y, lit: 0 });
  S.prism(circle(mx, mz, 0.85, 14), top - 6, top - 3, M, o), S.prism(circle(mx, mz, 1.05, 14), top - 3, top + 0.6, 0x74797b, { shape: 6, rh: 3.5, roof: 0x74797b });
};
/** The clock tower at the highest point of the old town, 1852: a square foot, a slim shaft, a bell-shaped top. */
function roloi(S, own) {
  const [x, z] = mean(own[0].rings[0]), box = (r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], C = 0xe3cda3;
  S.prism(own[0].rings[0], 0, 6.5, SAND, { ...ASHLAR, roof: ROOF });
  S.prism(box(2.5), 6.5, 13.5, C, { ...ASHLAR, roof: PALE }), S.prism(box(2.1), 13.5, 19, C, ASHLAR);
  for (const y of [6.5, 13.3, 18.8]) S.prism(box(y > 14 ? 2.5 : 2.9), y, y + 0.4, PALE, { flood: 0.9 });
  for (const F of S.faces(box(2.1))) F.box(F.L / 2 - 0.95, F.L / 2 + 0.95, 0, 0.1, 15.4, 17.3, WHITE, { flood: 1.4 }), F.box(F.L / 2 - 0.05, F.L / 2 + 0.05, 0.1, 0.14, 16.3, 17.1, OPENING), F.box(F.L / 2 - 0.05, F.L / 2 + 0.55, 0.1, 0.14, 16.3, 16.4, OPENING);
  for (const F of S.faces(box(1.6))) pane(F, F.L / 2, 1.5, 19.3, 22.4, ARCHED, C, { lit: 0.7 });
  S.prism(box(1.6), 19.2, 22.8, C, ASHLAR), S.prism(circle(x, z, 1.9, 12), 22.8, 23.1, PALE), S.prism(circle(x, z, 1.7, 14), 23.1, 25.4, LEAD, { shape: 5, rh: 2.2, roof: LEAD }), S.prism(circle(x, z, 0.08, 6), 25.3, 27.4, 0x6a6a66);
}

// ---------------------------------------------------------------- Mandraki
/** The fort on the mole, 1464-67: a low bastion round a thick round tower, with the lighthouse of 1863 on top. */
function nicholas(S) {
  const ring = [[157.3, -243.6], [168.5, -250.3], [173.7, -253.4], [180.3, -259.7], [186.2, -275.5], [184.2, -290.1], [173, -301.3], [162.1, -305.5], [148.2, -304.1], [135.9, -295.3], [132.5, -289], [131.7, -278], [133.5, -266], [138, -259.3], [151.7, -246.1]], [x, z] = [167, -277];
  S.prism(grow(ring, 0.9), 0, 2.2, DEEP, ASHLAR), S.prism(ring, 0, 8.2, SAND, { ...ASHLAR, roof: 0xb7a27a }), S.prism(grow(ring, 0.25), 6.6, 7, PALE, ASHLAR);
  for (const F of S.around(ring)) for (let k = 0, n = Math.floor(F.L / 5); k < n; k++) F.box((F.L * (k + 0.5)) / n - 0.7, (F.L * (k + 0.5)) / n + 0.7, -0.1, 0.05, 4.2, 5.2, OPENING, { flood: 0.1 });
  S.prism(ring, 8.2, 9.4, SAND, { ...ASHLAR, holes: [grow(ring, -1.6)] });
  S.block(ring);
  drum(S, x, z, 9, 16.4, { from: 7.6, foot: 0.4 }), S.prism(circle(x, z, 3.4, 16), 16.4, 18.4, SAND, { ...ASHLAR, roof: ROOF });
  S.prism(circle(x, z, 1.55, 16), 18.4, 23.6, 0xeee7d6, { flood: 1 }), S.prism(circle(x, z, 2.1, 16), 23.6, 23.9, WHITE), S.prism(circle(x, z, 2, 16), 23.9, 24.9, WHITE, { pat: [SLOTS, 0.3, 1], from: 23.9, lit: 0 });
  S.prism(circle(x, z, 1.15, 12), 23.9, 26, 0x33454d, { pat: [GLASS, 0.6, 2], lit: 1 }), S.prism(circle(x, z, 1.35, 12), 26, 27.2, 0x4f6b57, { shape: 5, rh: 1.1, roof: 0x4f6b57 });
}
/** A mill for the grain that the ships brought; its sails are in src/world/rhodes.js. */
const mill = ({ h = 9.8, col = 0xcdb58c, bare } = {}) => (S, own) => {
  const ring = own[0].rings[0], [x, z] = mean(ring), r = Math.sqrt(Math.abs(G.ringArea(ring)) / 3.05);
  S.prism(circle(x, z, r + 0.3, 24), 0, 1, DEEP, ASHLAR), S.prism(circle(x, z, r, 24), 0, h * 0.55, col, ASHLAR), S.prism(circle(x, z, r - 0.18, 24), h * 0.55, h, col, { ...ASHLAR, roof: ROOF });
  if (!bare) S.prism(circle(x, z, r + 0.35, 24), h, h + 3.5, 0x6f5c45, { shape: 6, rh: 3.4, roof: 0x7a664d });
  const F = S.face([x - 1, z + r], [x + 1, z + r], [x, z]);
  portal(F, 1, 0.6, 1.8, { v: -0.05, dark: WOOD }), F.box(0.6, 1.4, -0.6, 0.02, 5, 6, OPENING);
};
/** The New Market, 1925, by Florestano Di Fausto: a white ring of seven sides with arcades round a yard, and a domed gate on the harbour. */
function market(S, own) {
  const ring = own[0].rings[0], W = 0xf3ecda, T = 0xfaf6ec, H = 6.8;
  const yard = [[-25.9, 128.2], [-51.8, 100.8], [-79.1, 71.7], [-109.1, 76.8], [-117.6, 91.7], [-103.5, 137.6], [-95.5, 144.8], [-85.3, 152.1], [-39.8, 144.5]], holes = [yard];
  S.prism(ring, 0, H, W, { pat: [ARCHED, 4.4, 5.6], from: 0.2, roof: 0xcfc3aa, holes, flood: 0.8, lit: 0.8 }), S.prism(grow(ring, 0.45), H - 0.35, H + 0.05, T, { roof: 0xcfc3aa, holes, flood: 0.8 });
  // arches with the shops behind them, awnings in some, small merlons all along
  for (const F of S.around(ring)) if (F.L > 9) {
    const n = Math.round(F.L / 4.4), w = F.L / n;
    for (let k = 0; k < n; k++) {
      F.box(w * (k + 0.14), w * (k + 0.86), -0.1, 0.05, 0.1, 4, 0x2a2a28, { pat: [GLASS, 1.4, 3.6], lit: 0.95 });
      if (k % 3) F.slope(w * (k + 0.08), w * (k + 0.92), 0, 1.7, 3.4, 3.6, 3.6, [0xe8dcc0, 0x2f5d8a, 0xb9523f][Math.floor(G.rnd(k, F.L | 0) * 3)]);
      F.box(w * k - 0.28, w * k + 0.28, -0.1, 0.22, 0, H - 0.3, T, { flood: 0.8 });
    }
  }
  merlons(S, ring, H, { h: 0.8, w: 0.6, gap: 0.8, t: 0.35, col: T });
  for (const p of ring) if (S.around(ring).filter((F) => Math.min(Math.hypot(p[0] - F.a[0], p[1] - F.a[1]), Math.hypot(p[0] - F.at(F.L, 0)[0], p[1] - F.at(F.L, 0)[1])) < 0.1).every((F) => F.L > 11)) S.prism(circle(...p, 3.1, 8), 0, 9, W, { pat: [ARCHED, 2.3, 3.4], from: 5.2, flood: 0.8 }), S.prism(circle(...p, 3.4, 8), 8.8, 9.3, T), S.prism(circle(...p, 2.8, 16), 9.3, 11.4, T, { shape: 5, rh: 2, roof: 0xe9e2d2 });
  // the gate to the harbour
  const F = S.face([-15.7, 127.5], [-74.7, 61.3], [-80, 110]), m = F.L / 2, d = -9.5;
  for (const v of [[d, d + 1.2], [-0.6, 1.4]]) archway(F, m, 3, ...v, 4.6, 11.4, W, { n: 12, ring: 0.6, trim: T, o: { flood: 0.9 } });
  for (const [a, b] of [[m - 6.4, m - 3], [m + 3, m + 6.4]]) F.box(a, b, d, 1.4, 0, 11.4, W, { pat: [ARCHED, 2.6, 4.6], from: 1, flood: 0.9 });
  const q = F.quad(m - 6.4, m + 6.4, d, 1.4);
  S.prism(q, 11.2, 12, T, { roof: 0xe9e2d2, flood: 0.9 }), merlons(S, q, 12, { h: 1, w: 0.7, gap: 0.7, col: T });
  for (const [u, v] of [[m - 5.6, 0.6], [m + 5.6, 0.6], [m - 5.6, d + 0.8], [m + 5.6, d + 0.8]]) S.prism(circle(...F.at(u, v), 1.15, 8), 11.4, 15, T, { pat: [ARCHED, 0.85, 2.6], from: 12.1 }), S.prism(circle(...F.at(u, v), 1.25, 12), 15, 16.3, T, { shape: 5, rh: 1.2, roof: T });
  const [x, z] = F.at(m, d / 2 + 0.6);
  S.prism(circle(x, z, 4.4, 8), 12, 15.4, W, { pat: [ARCHED, 1.8, 3], from: 12.2, flood: 0.9 }), S.prism(circle(x, z, 4.6, 8), 15.2, 15.7, T), S.prism(circle(x, z, 4.2, 28), 15.7, 19.7, T, { shape: 5, rh: 3.9, roof: 0xeee8da, flood: 0.9 }), S.prism(circle(x, z, 0.1, 6), 19.6, 21.6, 0xc9a640);
  F.sign('ΝΕΑ ΑΓΟΡΑ', m, 1.4, 9.4, 0.95, 0x6d5c40, { glow: 0.7, serif: 1 });
}
/** The halls in the yard. */
const hall = (S, own) => { const ring = own[0].rings[0]; S.prism(ring, 0, 4.6, 0xf0e8d4, { pat: [ARCHED, 3.4, 3.8], from: 0.2, roof: ROOF, lit: 0.7 }), S.prism(grow(ring, 0.5), 4.6, 6.4, TILES, { shape: 2, rh: 1.6, roof: TILES }); };
/** The fish market in the yard: a round roof on columns. */
function rotundaOfFish(S, own) {
  const [x, z] = mean(own[0].rings[0]);
  S.prism(circle(x, z, 5.6, 8), 0, 0.7, 0xd9cfb8);
  for (let k = 0; k < 8; k++) S.prism(circle(x + Math.cos(k * 0.785) * 5, z + Math.sin(k * 0.785) * 5, 0.28, 8), 0.7, 4.6, WHITE);
  S.prism(circle(x, z, 5.8, 8), 4.6, 5.3, 0xf3ecda, { holes: [circle(x, z, 4.4, 8)] }), S.prism(circle(x, z, 6, 8), 5.3, 7.2, TILES, { shape: 6, rh: 1.8, roof: TILES }), S.prism(circle(x, z, 2.2, 8), 6.2, 8.4, 0xf3ecda, { pat: [ARCHED, 1.5, 2], from: 6.3 }), S.prism(circle(x, z, 2.5, 8), 8.4, 10, TILES, { shape: 6, rh: 1.5, roof: TILES });
}
/** The church of the Annunciation, 1925, after the knights' lost church of Saint John: a tiled nave of three aisles, and a bell tower over the water. */
function annunciation(S) {
  const F = S.face([-116.2, -211.4], [-99.6, -214.6], [-108, -240]), L = 50, m = F.L / 2, o = { ...ASHLAR, pat: [ROUGH, 1.1, 0.5] }, C = 0xddc294;
  F.box(0, F.L, -L, 0, 0, 7.6, C, { ...o, roof: TILES });
  for (const [u, dir] of [[0, 0], [F.L - 4.4, 180]]) F.box(u - 0.3, u + 4.7, -L, 0.15, 7.6, 9.2, C, { shape: 3, rh: 1.5, dir: (F.along() + (u ? 0 : 180)) % 360, roof: TILES });
  F.box(m - 4.2, m + 4.2, -L, 0.3, 0, 13, C, { ...o }), F.box(m - 4.7, m + 4.7, -L - 0.3, 0.5, 13, 16.4, C, { shape: 1, rh: 3.2, dir: (F.along() + 90) % 360, roof: TILES, flood: 0.8 });
  // the front: a pointed door under a gable, a round window, and buttresses
  portal(F, m, 1.5, 3.4, { v: 0.32, dark: WOOD }), F.pediment(m - 2.6, m + 2.6, 0.2, 1, 5.4, 2.2, PALE, C);
  const at = (r, n) => Array.from({ length: n }, (_, k) => (k / n) * 6.2832).map((a) => [m + Math.cos(a) * r, 10.6 + Math.sin(a) * r]);
  F.box(m - 1.5, m + 1.5, 0.2, 0.38, 9.3, 11.9, PALE), F.box(m - 1.1, m + 1.1, 0.3, 0.44, 9.7, 11.5, 0x4a5a78, { flood: 0.9, lit: 0.8 });
  for (const [u, y] of at(1.05, 8)) F.box(m - 0.05, m + 0.05, 0.4, 0.48, 9.6, 11.6, PALE), F.box(u - 0.09, u + 0.09, 0.4, 0.48, y - 0.09, y + 0.09, PALE);
  for (const u of [0, 4.3, F.L - 4.3, F.L]) F.box(u - 0.4, u + 0.4, -0.4, 0.7, 0, u && u < F.L ? 13.6 : 8.4, PALE, ASHLAR);
  for (const s of [S.face(F.at(0, 0), F.at(0, -L), F.at(m, -20)), S.face(F.at(F.L, 0), F.at(F.L, -L), F.at(m, -20))]) for (let k = 0; k < 9; k++) { const u = 3 + k * 5.5; s.box(u + 2.4, u + 3.1, 0, 0.7, 0, 6.8, PALE, ASHLAR), s.box(u - 0.45, u + 0.45, -0.1, 0.06, 2.6, 6, OPENING, { lit: 0.6, flood: 0.2 }), s.box(u - 0.45, u + 0.45, -4.3, -4.05, 9.8, 12, OPENING, { lit: 0.6, flood: 0.2 }); }
  // the tower
  const c = [-88.6, -243], q = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map(([a, b]) => [c[0] + a * 0.99 - b * 0.13, c[1] + a * 0.13 + b * 0.99]), T = grow(q, -0.4);
  S.prism(q, 0, 4, DEEP, ASHLAR), S.prism(T, 4, 27, C, o);
  for (const y of [9.6, 15.6, 21.4, 26.8]) S.prism(grow(T, 0.25), y, y + 0.4, PALE, { flood: 0.9 });
  for (const f of S.faces(T)) for (const [y, h, us] of [[11, 2.6, [0.5]], [16.8, 3.2, [0.36, 0.64]], [22.4, 3.8, [0.26, 0.5, 0.74]]]) for (const t of us) pane(f, f.L * t, 1.4, y, y + h, ARCHED, C, { lit: 0.1, flood: 0.8 });
  merlons(S, grow(T, 0.25), 27.2, { h: 0.9, w: 0.6, gap: 0.6, t: 0.4, col: PALE }), S.prism(grow(T, -0.7), 27.2, 35.4, 0xc7a574, { shape: 6, rh: 8.1, roof: 0xc7a574, flood: 0.8 }), S.prism(circle(...c, 0.1, 6), 35.2, 37.4, 0xc9a640);
  // the wing between the church and the governor's palace, with a passage through it
  F.box(-1, F.L + 1, -L - 23, -L, 0, 9.6, C, { pat: [ARCHED, 3.6, 4.8], from: 0, roof: TILES });
}
/** The governor's palace, 1926-27, by Di Fausto after the Doge's in Venice: pointed arches along the ground, a high wall in a pattern of white and rose over them. */
function governor(S, own) {
  const ring = own[0].rings[0], C = 0xecd9b4, T = 0xf6ecd6, ROSE = 0xd9a78c, top = 17.4;
  S.prism(ring, 0, 5.6, C, { pat: [ARCADE, 4, 5.6], from: 0, lit: 0.5, flood: 0.7 }), S.prism(ring, 5.6, top, C, { pat: [PUNCHED, 4, 4.4], from: 6.4, roof: ROOF, flood: 0.8, lit: 0.4 });
  S.prism(grow(ring, 0.25), 5.4, 5.8, T, { flood: 0.9 }), S.prism(grow(ring, 0.4), top - 0.7, top, T, { roof: ROOF, flood: 0.9 }), merlons(S, grow(ring, 0.3), top, { h: 1.5, w: 0.8, gap: 0.8, t: 0.4, col: T });
  for (const F of S.around(ring)) if (F.L > 30) {
    const n = Math.round(F.L / 4), w = F.L / n;
    for (let k = 0; k < n; k++) {
      const u = w * (k + 0.5);
      F.box(u - w / 2, u + w / 2, 0, 0.1, 0, 5.4, T, { pat: [ARCADE, w, 5.4], from: 0, lit: 0.6, flood: 0.8 }), F.columns([w * k + 0.02], 0.25, 0.3, 0, 3.4, T, 8);
      // lozenges, and between them pointed windows in pairs with a small balcony at every fourth
      for (let j = 0; j < 4; j++) for (const s of [0, 0.5]) { const y = 6.6 + j * 2.5 + s * 2.5, x = u + (s ? w / 2 : 0); if (x < F.L - 0.6 && y < top - 1.4) F.box(x - 0.42, x + 0.42, 0, 0.05, y - 0.42, y + 0.42, ROSE, { flood: 0.8 }); }
      if (k % 2) for (const [y, h] of [[7, 3], [12, 2.8]]) F.box(u - 1.25, u + 1.25, 0, 0.12, y - 0.3, y + h + 0.5, T, { flood: 0.9 }), pane(F, u, 2, y, y + h, ARCHED, T, { v: 0.13, lit: 0.5 });
      if (k % 4 === 1) balcony(F, u - 1.4, u + 1.4, 6.9, { stone: true, out: 1, col: T });
    }
  }
  // the corner towers and the loggia in the middle, to the sea
  for (const [k, q] of Object.entries([[[-107.3, -297.8], [-121.4, -295.6], [-123.2, -307.4], [-109.1, -309.6]], [[-138.4, -389], [-121.5, -390.8], [-119.8, -379.4], [-136.8, -377.6]]])) S.prism(q, top - 1, 22, C, { pat: [ARCHED, 3, 3.6], from: top + 0.4, flood: 0.8, roof: ROOF }), S.prism(grow(q, 0.4), 21.4, 22, T, { roof: ROOF }), merlons(S, grow(q, 0.3), 22, { h: 1.5, w: 0.8, gap: 0.8, col: T }), k === '1' && flag(S.face(q[0], q[1], mean(q)), 8, -6, 22, 'gr', 5);
}
/** What else the Italians left along Mandraki: blocks of plaster and stone, some with a tower or a pillared porch. */
const italian = ({ h = 12, floors = 2, wall = CREAM, trim = PALE, at, arcade, pillars = 0, tiled, turret, pat = PUNCHED, name, foot = SAND, bay = 3.6 } = {}) => (S, own) => {
  const [ring, ...holes] = own[0].rings, y0 = arcade ? 5 : 1.6, H = (h - y0) / floors, F = towards(S, ring, ...at);
  S.settle([F.at(F.L / 2, 1), mean(ring)], 0.5);
  if (arcade) S.prism(ring, 0, y0, foot, { pat: [ARCADE, 4.2, 5], from: 0, lit: 0.6, holes }); else S.prism(grow(ring, 0.15), 0, y0, foot, { ...ASHLAR, holes });
  S.prism(ring, y0, h, wall, { pat: [pat, bay, H], from: y0, roof: ROOF, flood: 0.6, holes });
  for (let f = 0; f < floors; f++) S.prism(grow(ring, 0.14), y0 + f * H - 0.15, y0 + f * H + 0.2, trim, { holes });
  S.prism(grow(ring, tiled ? 0.8 : 0.45), h - 0.5, h + 0.15, trim, { roof: ROOF, flood: 0.7, holes });
  if (tiled) S.prism(rect(grow(ring, -0.8)), h, h + 3, TILES, { shape: 2, rh: 2.8, roof: TILES }); else S.prism(grow(ring, 0.1), h, h + 0.95, wall, { roof: ROOF, flood: 0.6, holes: [grow(ring, -0.4)] });
  const m = F.L / 2;
  if (pillars) { const w = Math.min(F.L * 0.62, pillars * 3.6) / 2; F.box(m - w - 0.8, m + w + 0.8, 0, 2.6, 0, 1, trim), F.columns(range(m - w, m + w, pillars), 1.7, 0.5, 1, h - 1.8, trim), F.box(m - w - 0.9, m + w + 0.9, 0, 2.6, h - 1.8, h + 0.4, trim, { flood: 0.7 }); }
  else portal(F, m, 1.6, 3.2, { v: 0.05, col: trim }), balcony(F, m - 2, m + 2, y0 + H * (arcade ? 0 : 1) + 0.1, { stone: true, col: trim });
  if (turret) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [turret[0] + a * turret[2], turret[1] + b * turret[2]]), t = turret[3]; S.prism(q, h - 1, t, wall, { pat: [ARCHED, 2.4, 3.6], from: h + 0.6, flood: 0.7 }), S.prism(grow(q, 0.35), t - 0.4, t + 0.2, trim, { roof: ROOF }), merlons(S, q, t + 0.2, { h: 0.8, w: 0.6, gap: 0.6, t: 0.35, col: trim }); }
  if (name) F.sign(name, m, 0.25, h - 1.25, 0.8, 0x54452f, { glow: 0.6, serif: 1 });
};
/** The Puccini theatre, 1937: bare walls of stone in steps, the stage tower behind. */
function puccini(S, own) {
  const ring = own[0].rings[0], C = 0xdcc49a, o = { pat: [SLABS, 1.6, 0.8], flood: 0.6, lit: 0 }, F = S.face([-166.7, -360.3], [-167.4, -339.6], mean(ring)), m = F.L / 2;
  S.prism(ring, 0, 11, C, { ...o, roof: ROOF }), S.prism(grow(ring, 0.3), 10.6, 11.4, PALE, { roof: ROOF });
  F.box(1.5, F.L - 1.5, -17, 0.6, 0, 14.4, C, { ...o, roof: ROOF }), F.box(0, F.L, -55, -32, 11, 21, C, { ...o, roof: ROOF }), F.box(-0.3, F.L + 0.3, -55.3, -31.7, 20.6, 21.4, PALE, { roof: ROOF });
  for (const u of range(4.2, F.L - 4.2, 5)) F.box(u - 1, u + 1, 0.5, 0.72, 0.6, 10.6, 0x2d363a, { pat: [GLASS, 2, 3.3], lit: 0.9 }), F.box(u - 1.5, u - 1, 0.5, 1.2, 0, 11.4, PALE), F.box(u + 1, u + 1.5, 0.5, 1.2, 0, 11.4, PALE);
  F.sign('ΕΘΝΙΚΟ ΘΕΑΤΡΟ', m, 0.62, 12.4, 1, 0x54452f, { glow: 0.7, serif: 1 });
}
/** The Grand Hotel of the Roses, 1927, the casino since 2002: five floors on arches in the shape of a bow, a dome in the middle. */
function roses(S, own) {
  const ring = own[0].rings[0], C = 0xecd3a4, T = 0xf7ecd4, h = 19.6, H = 3.55, y0 = 5.4;
  S.prism(ring, 0, y0, 0xe2c08c, { pat: [ARCADE, 4.4, 5.2], from: 0, lit: 0.8, flood: 0.7 }), S.prism(ring, y0, h, C, { pat: [ARCHED, 3.4, H], from: y0, roof: ROOF, flood: 0.7, lit: 0.5 });
  for (const y of [y0, y0 + H * 2, h - 0.5]) S.prism(grow(ring, 0.3), y - 0.15, y + 0.25, T, { flood: 0.8, roof: ROOF });
  S.prism(grow(ring, 0.1), h, h + 1.1, T, { roof: ROOF, holes: [grow(ring, -0.35)], flood: 0.8 });
  for (const F of S.around(ring)) if (F.L > 20) for (let f = 1; f < 4; f++) for (let k = 0, n = Math.round(F.L / 6.8); k < n; k++) balcony(F, (F.L * (k + 0.24)) / n, (F.L * (k + 0.76)) / n, y0 + f * H + 0.1, { stone: f === 1, col: T });
  for (const [x, z] of [[-364, -584], [-299, -533]]) { const q = circle(x, z, 6.2, 8); S.prism(q, h, h + 3.6, C, { pat: [ARCHED, 2.4, 3.4], from: h + 0.1, flood: 0.8 }), S.prism(grow(q, 0.4), h + 3.4, h + 3.9, T, { roof: ROOF }); }
  const [x, z] = [-331, -558];
  S.prism(circle(x, z, 8, 12), h - 1, h + 4.8, C, { pat: [ARCHED, 2.8, 4], from: h + 0.4, flood: 0.9, lit: 0.8 }), S.prism(circle(x, z, 8.5, 12), h + 4.6, h + 5.2, T), S.prism(circle(x, z, 7.6, 32), h + 5.2, h + 12, 0xd8b98a, { shape: 5, rh: 6.7, roof: 0xcf9f72, flood: 0.9 }), S.prism(circle(x, z, 0.9, 8), h + 11.8, h + 13.6, T, { shape: 6, rh: 0.8 });
  S.face([-286.5, -536.5], [-293.9, -527.1], [-330, -560]).sign('CASINO RODOS', 6, 0.2, 7.6, 1.1, 0xf0c866, { glow: 1.6 });
}
/** The hydrobiological station on the cape, 1935: white and rounded like a ship's bridge, shells and sea horses round its door. */
function aquarium(S, own) {
  const ring = own[0].rings[0], W = 0xf4efe2, R = 0xb5674a;
  S.prism(ring, 0, 4.6, R, { pat: [SLABS, 0.6, 0.3], flood: 0.6 }), S.prism(ring, 4.6, 8.6, W, { pat: [PUNCHED, 3.4, 3.8], from: 4.6, roof: ROOF, flood: 0.7 });
  for (const y of [4.5, 8.4]) S.prism(grow(ring, 0.35), y, y + 0.4, W, { roof: ROOF, flood: 0.8 });
  S.prism(circle(-492, -929, 5.2, 24), 8.6, 12.4, W, { pat: [GLASS, 1.6, 2.8], from: 9.1, flood: 0.8, lit: 0.9 }), S.prism(circle(-492, -929, 5.9, 24), 12.2, 12.8, W, { roof: ROOF });
  const F = S.face([-501.3, -912.3], [-485.5, -911.6], mean(ring)), m = F.L / 2;
  F.box(m - 3, m + 3, 0, 0.6, 0, 7.4, 0xe6d2ab, { flood: 0.9 }), portal(F, m, 1.5, 2.8, { v: 0.6 });
  F.sign('ΕΝΥΔΡΕΙΟ', m, 0.62, 6.2, 0.75, 0x54452f, { glow: 0.8 });
}
/** Two boards of concrete in the sea off the Elli beach, 1938. */
function diving(S) {
  const F = S.face([-130.6, -594.9], [-119.7, -599.4], [-125, -590]), C = 0xeee9dc, m = F.L / 2;
  for (const u of [m - 1.4, m + 1.4]) F.box(u - 0.35, u + 0.35, -2, 2, -5, 7, C);
  for (const [y, a, b] of [[3, -3, 5.4], [7, -2.6, 6.8]]) F.box(m - 1.8, m + 1.8, a, b, y, y + 0.3, C, { flood: 0.8 });
}

// ---------------------------------------------------------------- outside the walls
/** Saint Francis, 1939, by Armando Bernabiti: a broad plain front, a bell tower beside it. */
function francis(S, own) {
  const ring = own[0].rings[0], C = 0xe4cfa6, F = S.face([-127.4, 1055], [-128.2, 1034.6], [-100, 1043]), m = F.L / 2;
  S.prism(ring, 0, 9, C, { pat: [ARCHED, 4, 6], from: 2, roof: TILES, flood: 0.6 }), F.box(3.4, F.L - 3.4, -34, 0.2, 0, 14, C, { ...ASHLAR, shape: 1, rh: 2.6, dir: (F.along() + 90) % 360, roof: TILES });
  portal(F, m, 1.7, 3.6, { v: 0.25 }), F.box(m - 1.2, m + 1.2, 0.1, 0.3, 8, 10.4, 0x3f4d66, { lit: 0.8 });
  const q = F.quad(F.L - 1.5, F.L + 4.5, -9, -3);
  S.prism(q, 0, 25, C, { pat: [ARCHED, 3, 5], from: 19.6, flood: 0.7, lit: 0 }), S.prism(grow(q, 0.3), 24.6, 25.2, PALE), S.prism(q, 25.2, 27.6, TILES, { shape: 6, rh: 2.3, roof: TILES });
}
/** The temple of Pythian Apollo on Monte Smith: four columns and a piece of the beam, put up again in 1938. */
function apollo(S, own) {
  const q = own[0].rings[0], c = mean(q), E = S.face(q[1], q[2], c), T = 0xd4c09a, r = 0.8;
  S.settle([[-1391, 962], [-1391, 975]], 0.5);
  for (let k = 0; k < 3; k++) S.prism(E.quad(-0.4 + k * 0.4, 19 - k * 0.4, -9 + k * 0.4, 0.4 - k * 0.4), k * 0.42 - 0.3, (k + 1) * 0.42, k === 2 ? 0xdccaa6 : 0xc4ae86, ASHLAR);
  S.block(E.quad(0, 19, -9, 0));
  const y = 1.26, top = 10.2, at = [[2, -1.4], [5.6, -1.4], [9.2, -1.4], [2, -5]];
  for (const [u, v] of at) {
    const [x, z] = E.at(u, v);
    // drums, each a little slimmer than the one below, and the joints between them
    for (let k = 0; k < 6; k++) { const a = y + ((top - y - 0.9) * k) / 6, b = y + ((top - y - 0.9) * (k + 1)) / 6, w = r * (1 - k * 0.035); S.prism(circle(x, z, w, 20), a, b - 0.03, k % 2 ? T : 0xdecaa4, { flood: 1, pat: [SLOTS, 0.26, 20], lit: 0 }), S.prism(circle(x, z, w - 0.05, 20), b - 0.03, b, DEEP); }
    S.prism(circle(x, z, r * 0.98, 20), top - 0.9, top - 0.45, PALE, { flood: 1 }), E.box(u - 1, u + 1, v - 1, v + 1, top - 0.45, top, PALE, { flood: 1 });
  }
  E.box(1.1, 10, -2.2, -0.6, top, top + 1.1, T, { flood: 1 }), E.box(1.2, 2.8, -5.8, -2.2, top, top + 1.1, T, { flood: 1 }), E.box(1, 7.6, -2.3, -0.5, top + 1.1, top + 2.2, 0xdecaa4, { flood: 1 });
  for (let k = 0; k < 6; k++) E.box(1.3 + k * 1.1, 1.8 + k * 1.1, -0.55, -0.42, top + 1.2, top + 2.1, DEEP);
  // the rest of it lies about
  for (let k = 0; k < 26; k++) { const u = 1 + G.rnd(k, 1) * 26, v = -12 - G.rnd(k, 2) * 28, s = 0.5 + G.rnd(k, 3) * 0.6, [x, z] = E.at(u, v), h = S.H(x, z) - S.y - S.up; S.prism(k % 3 ? E.quad(u, u + s * 2.2, v, v + s * 1.5) : circle(x, z, s, 12), h - 0.4, h + s, k % 2 ? T : 0xc4ae86, ASHLAR); }
}
/** The stadium of the 2nd century before Christ, two hundred metres long: grass banks, and marble seats at the round end. */
function stadium(S) {
  // on ground that falls: in pieces, each as high as the land under it
  const [a, b] = [[-1287.4, 966], [-1297.4, 1178]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]], w = 16.6, STEP = 0xddcfb0;
  const at = (s, v) => [a[0] + d[0] * s + n[0] * (v - w), a[1] + d[1] * s + n[1] * (v - w)], up = (p) => S.H(...p) - S.y;
  for (let s = 0; s < L; s += 12) for (const side of [-1, 1]) for (let k = 0; k < (s > 150 ? 6 : 3); k++) {
    const e = Math.min(L, s + 12), v = side * (w + k * 0.8), h = up(at((s + e) / 2, side * w));
    S.prism([at(s, v), at(e, v), at(e, v + side * 0.8), at(s, v + side * 0.8)], h - 1, h + 0.42 * (k + 1), STEP, { flood: 0.7 });
  }
  for (let q = 0; q < 16; q++) for (let k = 0; k < 6; k++) {
    const p = (r, t) => { const g = Math.PI * t; return at(L + Math.sin(g) * r, Math.cos(g) * r); }, h = up(p(w, 0.5));
    S.prism([p(w + k * 0.8, q / 16), p(w + k * 0.8, (q + 1) / 16), p(w + (k + 1) * 0.8, (q + 1) / 16), p(w + (k + 1) * 0.8, q / 16)], h - 1, h + 0.42 * (k + 1), STEP, { flood: 0.7 });
  }
}
/** The small theatre by the stadium, where the orators taught: square outside, white rows inside, almost all of it from 1938. */
function odeon(S, own) {
  const q = own[0].rings[0], c = mean(q), F = S.face(q[1], q[2], c), M = 0xf1ebdc, [x, z] = F.at(F.L / 2, -1);
  S.settle([F.at(F.L / 2, 0)], 0.5);
  const away = Math.atan2(-F.n[1], -F.n[0]);
  for (let k = 0; k < 9; k++) { const r = 5 + k, p = (t, d) => [x + Math.cos(away - 1.5 + t * 3) * d, z + Math.sin(away - 1.5 + t * 3) * d]; for (let j = 0; j < 14; j++) S.prism([p(j / 14, r), p((j + 1) / 14, r), p((j + 1) / 14, r + 1), p(j / 14, r + 1)], -0.6, 0.42 * (k + 1), M, { flood: 0.9 }); }
  S.prism(circle(x, z, 4.9, 24), -0.3, 0.1, 0xd9cfb8);
}

const near = [0, -100], front = [-60, -150];
const line = (a, b) => [a, b, [b[0] + 0.5, b[1] + 0.5], [a[0] + 0.5, a[1] + 0.5]];
/** Name, footprints it replaces, recipe; and an outline for what the map does not count among the buildings. */
export const RHODES = [
  ['Παλάτι του Μεγάλου Μαγίστρου', ['r7468393'], grandMaster],
  ['Πύλη Αμπουάζ', ['w422142928'], amboise],
  ['Πύλη Ελευθερίας', [], gate([103, 249.6], [119.8, 251.6], { r: 4.6, spring: 3.4, top: 10.6, wing: [1.5, 2] }), line([103, 249.6], [119.8, 251.6])],
  ['Πύλη Ταρσανά', [], gate([156.6, 299.4], [165.4, 286.2], { r: 4.6, spring: 3.4, top: 10.4 }), line([156.6, 299.4], [165.4, 286.2])],
  ['Θαλασσινή Πύλη', ['w157524050'], marine],
  ['Πύλη Παναγιάς', [], gate([399.4, 603], [410.6, 601.2], { r: 2.9, spring: 2.8, top: 9.4, wing: [0.5, 0.5] }), line([399.4, 603], [410.6, 601.2])],
  ['Πύλη Ακαντιάς', [], gate([544.6, 744], [543.4, 756.8], { r: 4.9, spring: 2.8, top: 10, wing: [0.4, 0.4] }), line([544.6, 744], [543.4, 756.8])],
  ['Κόκκινη Πόρτα', [], gate([194.4, 963.3], [206.6, 963.7], { r: 2.9, spring: 2.8, top: 9.6, wing: [0.8, 0.8] }), line([194.4, 963.3], [206.6, 963.7])],
  ['Πύλη Αγίου Αθανασίου', [], gate([-203.6, 918.8], [-193.6, 918.8], { r: 1.9, spring: 2.4, top: 9.4, wing: [0, 0.5] }), line([-203.6, 918.8], [-193.6, 918.8])],
  ['Πύργος Παναγιάς', ['w1179787900'], tower(15, 5.1)],
  ['Προμαχώνας Παναγιάς', ['w104212744'], wall(7, { roof: GRASS })],
  ['Προμαχώνας Αγίου Ιωάννη', [], wall(6.4, { roof: GRASS, stop: true }), [[171, 992], [196, 992], [205.5, 1003.6], [211.4, 1015.7], [207.4, 1025.5], [197.1, 1031.2], [177.2, 1032.3], [164.6, 1023.7], [163, 1012]]],
  ['Πύργος Ισπανίας', ['w287491547'], tower(14.5, 5.6, [-339.6, 750.2])],
  ['Προμαχώνας Αγίου Γεωργίου', ['w287434955'], wall(8, { roof: GRASS })],
  ['Προμαχώνας Ντελ Καρέτο', ['w266510462'], wall(10.4, { teeth: true })],
  ['Πύργος Αγίου Πέτρου', ['w157247565'], tower(14.6, 6.7)],
  ['Προμαχώνας Αγίου Παύλου', [], wall(6, { roof: GRASS }), [[159.2, 241.5], [154.8, 226.8], [154.8, 222.8], [158.7, 216.5], [171.3, 210.7], [179.2, 229.2], [205.7, 242.2], [198.8, 255], [183.5, 254.7], [180.9, 246], [176.5, 239.6], [168.8, 237.3]]],
  ['Τείχος Αγίου Παύλου', ['w207075732'], wall(7.4, { teeth: true })],
  ['Πύργος Αγίου Παύλου', ['w207075733'], tower(13.6, 5.5)],
  ['Πύργος Πλανί', ['w206900043'], wall(12.6, { teeth: true })],
  ['', ['w104212728'], wall(5.6, { roof: GRASS, foot: 0 })],
  ['', ['w156945086'], wall(5.6, { roof: GRASS, foot: 0 })],
  ['', ['w104212743'], wall(6.4, { roof: GRASS })],
  ['', ['w165406059'], wall(8.4, { teeth: true })],
  ['', ['w165572326'], wall(7.4)],
  ['', ['w156933900'], wall(5.4, { roof: GRASS })],
  ['', ['w157098456'], wall(6.4, { roof: GRASS })],
  ['', ['w157098466'], wall(6.4, { roof: GRASS })],
  ['', ['w285182678'], wall(9.2, { teeth: true })],
  ['', ['w323222461'], wall(5, { roof: GRASS })],
  ['', ['w286061084'], wall(9.2, { teeth: true })],
  ['', ['r15961201'], wall(9.4, { teeth: true })],
  ['Αρχαία νεώρια', [], wall(2.2, { foot: 0 }), [[-26.1, 303.8], [7.9, 303.9], [7.5, 339.1], [-1.9, 339.4], [-1.4, 316.7], [-21.7, 316.6], [-25.2, 347.8], [-30.5, 348.7], [-26.1, 303.8]]],
  ['Πύργος Ναϊγιάκ', [], wall(1.8, { foot: 0 }), [[579.5, 262.3], [587.4, 259.7], [599, 287.9], [598.7, 292.9], [603.1, 293.7], [604.4, 281], [605.9, 281], [604.3, 299.2], [599.9, 299.9], [599.2, 331.5], [598.2, 346.1], [604.4, 358.3], [604.5, 384.2], [607.6, 390.9], [607.1, 395.2], [605, 396.4], [604.7, 404.8], [576.8, 404.5], [576.4, 393], [579.2, 392.5], [578.7, 366.5], [574.2, 343], [576.1, 342.5], [574.6, 338.7], [576.3, 321.5], [578.3, 321.4], [581.9, 303], [581.9, 292.5], [579.2, 290.3], [578, 286.3], [579.2, 280.3], [581.6, 278.3], [579.5, 262.3]]],
  ['Αρχαιολογικό Μουσείο', ['r2205969'], hospital],
  ['Κατάλυμα Ωβέρνης', [], auvergne, [[117, 344.4], [92.4, 343.9], [91.6, 372.9], [98.7, 372.7], [100.2, 356.5], [116.7, 356.2]]],
  ['Κατάλυμα Αγγλίας', ['w157524111'], inn({ at: [100, 440], h: 9.2, teeth: true })],
  ['Κατάλυμα Γαλλίας', ['w286054802'], inn({ at: [-10, 415], h: 11, towers: 4, teeth: true, arms: 3 })],
  ['Κατάλυμα Ιταλίας', ['w157247647'], inn({ at: [50, 415], h: 10, arms: 1 })],
  ['Κατάλυμα Προβηγκίας', ['w157247603'], inn({ at: [-90, 410], h: 9.8, arms: 2 })],
  ['Κατάλυμα Ισπανίας', ['w157523993'], inn({ at: [-70, 400], h: 10.4, arms: 1 })],
  ['Παναγιά του Κάστρου', ['w157523943'], castleChurch],
  ['Καστελλάνια', ['w157524120'], kastellania],
  ['Δημοτική Βιβλιοθήκη', ['r15961200'], kastellania],
  ['Παναγιά του Μπούργκου', ['w135498592'], bourgou],
  ['Τζαμί του Σουλεϊμάν', ['w136713067'], mosque({ col: 0xd99c86, h: 11, r: 6.4, minaret: [-166.6, 512.6], top: 34 })],
  ['Τζαμί Ιμπραήμ Πασά', ['w165402559'], mosque({ col: 0xe3cfa8, h: 9, r: 5, minaret: [163, 643], top: 24 })],
  ['Τζαμί Ρετζέπ Πασά', ['w136713070'], mosque({ col: 0xd9bf94, h: 8.6, r: 4.6, minaret: [40.5, 786.4], top: 21 })],
  ['Τζαμί Μουσταφά', ['w136713072'], mosque({ col: 0xdba48c, h: 8.6, r: 4.8, minaret: [-104, 650], top: 22 })],
  ['Τζαμί Μεχμέτ Αγά', ['w157524052'], mosque({ col: 0xe0c8a2, h: 7.6, r: 3.6, minaret: [-7, 547], top: 19, porch: 0 })],
  ['Τζαμί Χαμζά Μπέη', ['w272786071'], mosque({ col: 0xe0c8a2, h: 7, r: 3.4, minaret: [-276.6, 641.6], top: 19, porch: 0 })],
  ['Τέμενος Μουράτ Ρεΐς', ['w156936621'], mosque({ col: 0xf1ead9, h: 7, r: 3.6, minaret: [-178.6, -401], top: 23, porch: 0 })],
  ['Ρολόι', [], roloi, [[-216.7, 495.7], [-212.6, 496.1], [-210.7, 494.3], [-210.5, 491.2], [-212.8, 488.8], [-215.8, 488.9], [-217.9, 490.8], [-218, 493.9]]],
  ['Φρούριο Αγίου Νικολάου', ['w1357785914', 'w1357785910', 'w1357785915', 'w1357875483'], nicholas],
  ...['w157247551', 'w157247559', 'w157247666'].map((id) => ['Ανεμόμυλοι', [id], mill()]),
  ...['w165571280', 'w165571293'].map((id) => ['Ανεμόμυλος', [id], mill({ h: 7.4, bare: true })]),
  ...['w165493486', 'w156945142', 'w244471665', 'w244471666', 'w244471667', 'w244471668'].map((id) => ['Ανεμόμυλος', [id], mill({ h: 6.8, col: 0xe9dfca })]),
  ['Ανεμόμυλος', ['w244441062'], mill({ h: 5, bare: true })],
  ['Νέα Αγορά', ['r1475010'], market],
  ['Ψαραγορά', ['w136723692'], rotundaOfFish],
  ...['w287219505', 'w287219507', 'w287219510'].map((id) => ['Νέα Αγορά', [id], hall]),
  ['Ευαγγελισμός', ['r7375401'], annunciation],
  ['Διοικητήριο', ['w1357200901'], governor],
  ['Ταχυδρομείο', ['w156945215'], italian({ at: near.with(1, -190), h: 12.4, wall: 0xead2a2, arcade: true, turret: [-146, -199, 3.6, 17.5], name: 'ΤΑΧΥΔΡΟΜΕΙΟ' })],
  ['Λιμεναρχείο', ['w156945280'], italian({ at: near.with(1, -165), h: 11.6, wall: 0xe6c893, arcade: true, turret: [-141.4, -169, 3, 17], pat: ARCHED })],
  ['Δικαστήρια', ['w156933862'], italian({ at: front, h: 13.6, wall: 0xf0e0bd, pillars: 8, name: 'ΔΙΚΑΣΤΗΡΙΑ', pat: NEO })],
  ['Τροχαία', ['w156933869'], italian({ at: [-140, -330], h: 11.4, wall: 0xecd6a8, arcade: true })],
  ['Δημαρχείο Ρόδου', ['w156945076'], italian({ at: [-120, -292], h: 12.4, wall: 0xeedcb4, name: 'ΔΗΜΑΡΧΕΙΟ', pillars: 4 })],
  ['Εθνικό Θέατρο Ρόδου', ['w156933882'], puccini],
  ['Casino Rodos', ['w287278018'], roses],
  ['Ενυδρείο', ['w156945097'], aquarium],
  ['Εξέδρα της Έλλης', ['w165496914'], diving],
  ['Μουσείο Νεοελληνικής Τέχνης', ['w165493485'], italian({ at: [-430, -560], h: 9.6, wall: 0xf2ead8, name: 'ΝΕΑ ΠΙΝΑΚΟΘΗΚΗ' })],
  ['Άγιος Φραγκίσκος', ['w156945260'], francis],
  ['Ναός Απόλλωνος', [], apollo, [[-1431.6, 958.5], [-1389.6, 960.9], [-1391.1, 988.2], [-1433.2, 985.8]]],
  ['Αρχαίο Στάδιο', [], stadium, [[-1293, 966], [-1246, 969], [-1258, 1186], [-1306, 1186]]],
  ['Ωδείο', [], odeon, [[-1307.5, 940.6], [-1283, 942.6], [-1284.8, 965], [-1309.2, 963.2]]],
];
