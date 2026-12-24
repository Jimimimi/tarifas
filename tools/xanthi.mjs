// The buildings one knows Xanthi by. Same table and same words as in famous.mjs, which adds these for that city.
// Footprints are from OpenStreetMap and Overture Maps; floors, colours and ornament after published descriptions of the monuments.
import { archway, balcony, crown, flag, gable, hoods, pane } from './centre.mjs';
import { ARCADE, ARCHED, ARCHES, GLASS, MARBLE, NEO, OFFICE, PUNCHED, ROUGH, SHUTTERS, SLABS, SLOTS, TILES, WHITE, circle, doorway, grow, palace, range, rect } from './site.mjs';

const GRANITE = 0xaaa596, SAND = 0xe3d2ac, BRICK = 0xa8553c, LEAD = 0x8d9190, ROOF = 0xb4aca0, WOOD = 0x5d4030, IRON = 0x33383a, OLDTILES = 0xa35f43;
const mean = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
/** The wall of a ring that looks most towards (x, z), as metres east and south. */
const facing = (S, ring, x, z) => S.around(ring).filter((F) => F.L > 4).reduce((a, F) => (F.n[0] * x + F.n[1] * z + F.L * 0.004 > a.n[0] * x + a.n[1] * z + a.L * 0.004 ? F : a));

/** A tiled roof with wide eaves over four corners. */
const hip = (S, q, y, rise, { eaves = 0.7, tiles = OLDTILES, soffit = WOOD } = {}) => S.prism(grow(q, eaves), y, y + rise, soffit, { shape: 2, rh: rise - 0.14, roof: tiles });

// ---------------------------------------------------------------- the squares
/** The clock on the central square: built by Hadji Emin Agha in 1859 beside a mosque that is gone, and given its plain cream coat in 1938. */
function clock(S, own) {
  const q = rect(own[0].rings[0]), wall = 0xe9dcbd, trim = 0xf6efdd, o = { flood: 1, lit: 0 };
  S.prism(grow(q, 0.75), 0, 0.5, GRANITE, o), S.prism(grow(q, 0.45), 0.5, 4.6, 0xc9bfa8, { ...o, pat: [ROUGH, 0.9, 0.42] }), S.prism(grow(q, 0.6), 4.6, 4.95, trim, o);
  S.prism(grow(q, 0.2), 4.95, 12.4, wall, o), S.prism(grow(q, 0.4), 8.5, 8.75, trim, o), S.prism(grow(q, 0.5), 12.4, 12.75, trim, o);
  S.prism(grow(q, 0.12), 12.75, 16.2, wall, o), S.prism(grow(q, 0.55), 16.2, 16.6, trim, o);
  for (const F of S.faces(grow(q, 0.12))) {
    const m = F.L / 2;
    // the upright grooves of the thirties
    for (const u of [m - 0.75, m, m + 0.75]) F.box(u - 0.14, u + 0.14, 0, 0.22, 5.4, 8.1, trim, o);
    pane(F, m, 0.9, 9.3, 11.6, ARCHED, wall, { v: 0.1, ...o });
    // the dial: a round of twelve level strips, and its hands at ten past ten
    for (let k = 0; k < 12; k++) {
      const y = -1.05 + (k + 0.5) * 0.175, w = Math.sqrt(1.1 * 1.1 - y * y), i = Math.sqrt(Math.max(0, 0.95 * 0.95 - y * y));
      F.box(m - w, m + w, 0, 0.1, 14.45 + y - 0.09, 14.45 + y + 0.09, IRON, { flood: 0.6 });
      if (i > 0.05) F.box(m - i, m + i, 0, 0.14, 14.45 + y - 0.09, 14.45 + y + 0.09, 0xfbf7ea, { flood: 1.6 });
    }
    F.beam(m - 0.5, 14.8, m, 14.42, 0.09, 0.14, 0.18, 0x1c1c1c), F.beam(m, 14.42, m + 0.68, 14.86, 0.07, 0.14, 0.18, 0x1c1c1c);
    F.box(-0.05, 0.42, -0.42, 0.05, 16.6, 19, wall, o);
    pane(F, m, 0.8, 0.6, 3, ARCHED, 0x4a3526, { v: 0.42 });
  }
  S.prism(circle(...mean(q), 0.42, 10), 17.2, 18.3, 0x5b5138, { shape: 5, rh: 0.6, roof: 0x5b5138 });
  S.prism(grow(q, 0.42), 19, 19.35, trim, o), S.prism(grow(q, 0.05), 19.35, 19.75, wall, o), S.prism(grow(q, -0.2), 19.75, 21, OLDTILES, { shape: 6, rh: 1.1, roof: OLDTILES }), S.prism(circle(...mean(q), 0.05, 6), 20.9, 22, IRON);
}

/** The Town Hall: a merchant's two-storey palace of rose-tinted stone. */
function townHall(S, own) {
  const ring = own[0].rings[0], wall = 0xd9a893, main = [[-86.2, 0.8], [-81.6, 25.1], [-59.2, 21], [-63.2, -4.3]];
  S.settle(ring, 0.5);
  palace(S, main, { h: 11.4, floors: 2, wall, bay: 3.2, base: 1.6, cornice: 0.8, flood: 0.7 });
  S.prism(grow(ring, 0.15), -1, 1.6, 0xb8b1a2), S.prism(ring, 1.6, 6.4, wall, { pat: [NEO, 3.2, 4.8], from: 1.6, roof: ROOF, flood: 0.6 }), S.prism(grow(ring, 0.25), 6.1, 6.6, WHITE, { roof: ROOF });
  hip(S, grow(main, -1.2), 11.8, 3, { eaves: 0 });
  const F = facing(S, main, 0.98, -0.17), m = F.L / 2;
  F.box(m - 4.2, m + 4.2, -0.4, 0.45, 1.6, 11.6, wall, { pat: [ARCHED, 2.8, 4.9], from: 1.6, flood: 0.8, lit: 0.7 }), F.pediment(m - 4.8, m + 4.8, -3, 0.9, 11.5, 2.6, WHITE, wall);
  F.columns([m - 3.6, m - 1.4, m + 1.4, m + 3.6], 1.7, 0.27, 1.6, 6.2, MARBLE), F.box(m - 4.3, m + 4.3, 0, 2.2, 6.2, 6.6, WHITE), F.box(m - 4.3, m + 4.3, 0, 2.2, 0, 1.6, MARBLE), F.steps(m - 3, m + 3, 2.2, 9, MARBLE, 0.17, 0.34);
  balcony(F, m - 4.2, m + 4.2, 6.6, { out: 2.1, stone: true }), flag(F, m - 1.6, 1.8, 7.4, 'gr', 4), flag(F, m + 1.6, 1.8, 7.4, 'eu', 4);
  F.sign('ΔΗΜΑΡΧΕΙΟ ΞΑΝΘΗΣ', m, 2.2, 6.4, 0.42, 0x5a3a30, { glow: 0.8, serif: 1 });
}

/** The Chamber of Commerce, on the corner of the square: glass and stone. */
function chamber(S, own) {
  const ring = own[0].rings[0];
  S.prism(grow(ring, -0.8), 0, 4.4, 0x2b343a, { pat: [GLASS, 2, 4.2], lit: 0.9 }), S.prism(ring, 4.4, 17.6, 0xded4c0, { pat: [OFFICE, 2.6, 3.3], from: 4.4, roof: ROOF, flood: 0.4, lit: 0.45 });
  for (let f = 0; f < 5; f++) S.prism(grow(ring, 0.35), 4.2 + f * 3.3, 4.65 + f * 3.3, 0xefe8d8, { roof: ROOF });
  S.prism(grow(ring, -3), 17.6, 20, 0xded4c0, { roof: ROOF });
}

/** The law courts and the prefecture: long concrete blocks of the seventies and eighties round Dioikitiriou Square. */
const civic = (text, x, z, floors = 4) => (S, own) => {
  const ring = own[0].rings[0], H = 3.5, F = facing(S, ring, x, z), W = 0xddd5c5;
  S.prism(grow(ring, -0.7), 0, 0.5 + floors * H, 0x36414a, { pat: [OFFICE, 2.3, H], from: 0.5, roof: ROOF, lit: 0.35 });
  for (let f = 0; f <= floors; f++) S.prism(ring, f ? f * H - 0.35 : 0, f * H + 0.6, W, { roof: ROOF, flood: 0.4 });
  for (const E of S.around(ring)) if (E.L > 9) E.fins(0.3, E.L - 0.3, Math.round(E.L / 4.6), 0.45, -0.8, 0.25, 0, floors * H + 0.6, W, { flood: 0.4 });
  F.box(F.L / 2 - 6, F.L / 2 + 6, 0, 3.6, 3.5, 4.1, WHITE), F.columns([F.L / 2 - 5.4, F.L / 2 + 5.4], 3.1, 0.3, 0, 3.6, W), F.steps(F.L / 2 - 6, F.L / 2 + 6, 0.2, 5, 0xd8d2c4, 0.14, 0.4);
  F.sign(text, F.L / 2, 3.7, 4.35, 0.62, 0x3a3a38, { glow: 0.7 }), flag(F, F.L / 2 - 7.5, 2, 0, 'gr', 9), flag(F, F.L / 2 + 7.5, 2, 0, 'eu', 9);
};

/** The municipal market: shops along all four sides under one deep awning of concrete, offices above. */
function market(S, own) {
  const ring = own[0].rings[0];
  S.prism(grow(ring, -2.6), 0, 4.6, 0x2c3338, { pat: [GLASS, 2.4, 4], from: 0.2, lit: 0.95 }), S.prism(ring, 4.2, 5.1, WHITE, { roof: ROOF, flood: 0.5 });
  S.prism(grow(ring, -0.6), 5.1, 8.6, 0xe5d3b0, { pat: [PUNCHED, 3.2, 3.4], from: 5.1, roof: ROOF, flood: 0.4 }), S.prism(grow(ring, -0.3), 8.4, 9.1, WHITE, { roof: ROOF });
  for (const F of S.around(ring)) if (F.L > 12) for (const k of range(0.6, F.L - 0.6, Math.round(F.L / 5.4) + 1)) F.box(k - 0.3, k + 0.3, -0.75, -0.1, 0, 4.2, 0xe5d3b0);
  for (const d of [[1, 0.1], [-1, 0]]) { const F = facing(S, ring, ...d); F.sign('ΔΗΜΟΤΙΚΗ ΑΓΟΡΑ', F.L / 2, 0, 6.9, 0.9, 0x6b2f22, { glow: 1 }); }
}

// ---------------------------------------------------------------- the old town
/** The house of a tobacco merchant. q: its corners. front: which way it looks. bay: a room that stands out over the street, on wooden brackets, or a balcony. */
function manor({ q, wall, trim = WHITE, floors = 2, H = 3.9, base = 1.2, front = [1, 0], bay = 'balcony', roof = 'hip', stone = false, kind = NEO, shutters, tiles = OLDTILES, rise = 2.4, name }) {
  return (S, own) => {
    const ring = own[0].rings[0], box = q || rect(ring), top = base + floors * H, F = facing(S, box, ...front), m = F.L / 2, W = 3.1;
    S.settle([F.at(1, 1), F.at(m, 1), F.at(F.L - 1, 1)], 0.5);
    S.prism(grow(ring, 0.12), -1.5, base, GRANITE, { pat: [ROUGH, 0.8, 0.36], flood: 0.4 });
    S.prism(ring, base, top, wall, { pat: [kind, W * 0.9, H], from: base, flood: 0.5, lit: 0.45 });
    if (stone) S.prism(grow(ring, 0.06), base, base + H - 0.2, stone, { pat: [kind, W * 0.9, H], from: base, flood: 0.5, lit: 0.45 });
    for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.14), base + f * H - 0.16, base + f * H + 0.14, trim, { flood: 0.5 });
    S.prism(grow(ring, 0.42), top - 0.4, top, trim, { flood: 0.5 });
    for (const E of S.around(ring)) if (E.L > 5) for (const [a, b] of [[-0.1, 0.5], [E.L - 0.5, E.L + 0.1]]) E.box(a, b, -0.3, 0.13, base, top - 0.4, trim, { flood: 0.5 });
    if (roof === 'hip') hip(S, box, top, rise, { tiles });
    else S.prism(grow(box, 0.6), top, top + rise, trim, { shape: 1, rh: rise - 0.2, dir: (F.along() + 90) % 360, roof: tiles });
    if (roof === 'gable') F.pediment(m - 3.4, m + 3.4, -2.6, 0.7, top - 0.1, 2, trim, wall);
    // the door, and what is over it
    const y = base + (floors - 1) * H;
    F.box(m - 1.25, m + 1.25, 0, 0.3, 0, base + 3.1, trim), pane(F, m, 1.7, base - 0.1, base + 2.7, ARCHED, WOOD, { v: 0.33, lit: 0.2 }), F.steps(m - 1.3, m + 1.3, 0.3, Math.max(2, Math.round(base / 0.17)), 0xc9c3b4, 0.17, 0.28);
    if (bay === 'sachnisi') {
      const w = Math.min(2.6, m - 0.6), out = 1.15;
      F.box(m - w, m + w, -0.2, out, y - 0.05, top - 0.25, shutters ?? wall, { pat: [SHUTTERS, 1.3, H], from: y, flood: 0.6, lit: 0.6 }), F.box(m - w - 0.12, m + w + 0.12, -0.2, out + 0.12, y - 0.25, y + 0.05, WOOD), F.box(m - w - 0.3, m + w + 0.3, -0.2, out + 0.45, top - 0.3, top - 0.05, WOOD);
      for (const u of [m - w + 0.2, m - w * 0.34, m + w * 0.34, m + w - 0.2]) for (let k = 0; k < 4; k++) F.box(u - 0.08, u + 0.08, 0, out - k * 0.28, y - 0.45 - k * 0.22, y - 0.23 - k * 0.22, WOOD);
    } else if (bay) balcony(F, m - 2, m + 2, y + 0.1, { out: 1.1 }), hoods(F, W * 0.9, y, H, { peak: bay === 'peaks', col: trim });
    if (name) F.sign(name, m, 0.35, base + 3.35, 0.3, 0x3a3228, { serif: 1 });
  };
}

/** The twin mansion of the brothers Kougioumtzoglou, a folklore museum now: two houses of one plan side by side, red brick and pale sandstone.
    Gables over the openings of the ground floor, round arches over those of the first. */
function twins(S) {
  const q = [[-25.6, -474.8], [-14.9, -453], [-24.1, -448.8], [-34.4, -470.9]], wall = 0xc0705a, F = S.face(q[0], q[1], mean(q)), B = S.face(q[2], q[3], mean(q)), D = 10.1, base = 1.9, H = 4.3, top = base + 2 * H;
  S.settle([F.at(2, 1), F.at(12, 1), F.at(22, 1)], 0.5);
  S.prism(grow(q, 0.2), -1.5, base, GRANITE, { pat: [ROUGH, 0.9, 0.4], flood: 0.5 }), S.prism(q, base, base + H, wall, { pat: [NEO, 2.7, H], from: base, flood: 0.75, lit: 0.6 }), S.prism(q, base + H, top, wall, { pat: [ARCHED, 2.7, H], from: base + H, flood: 0.75, lit: 0.6 });
  for (const y of [base, base + H]) S.prism(grow(q, 0.2), y - 0.15, y + 0.2, SAND, { flood: 0.8 });
  for (const E of S.faces(q)) for (let y = base + 0.9; y < top - 0.6; y += 0.86) for (const [a, b] of [[-0.08, 0.75], [E.L - 0.75, E.L + 0.08]]) E.box(a, b, -0.3, 0.13, y - 0.3, y + 0.2, SAND, { flood: 0.8 });
  S.prism(grow(q, 0.35), top - 0.75, top - 0.35, SAND, { pat: [SLOTS, 0.5, 0.4], from: top - 0.75, lit: 0 }), S.prism(grow(q, 0.7), top - 0.35, top, SAND, { flood: 0.8 });
  for (const s of [0, 1]) {
    const a = s * F.L / 2, m = a + F.L / 4;
    S.prism(F.quad(a - (s ? 0 : 0.7), a + F.L / 2 + (s ? 0.7 : 0), -D - 0.7, 0.7), top, top + 2.9, SAND, { shape: 1, rh: 2.75, dir: (F.along() + 90) % 360, roof: OLDTILES });
    F.pediment(m - 4.6, m + 4.6, -1.2, 0.74, top - 0.05, 2.6, SAND, wall), B.pediment(B.L - m - 4.6, B.L - m + 4.6, -1.2, 0.74, top - 0.05, 2.6, SAND, wall);
    // the skylight over the stairs has six sides
    const c = F.at(m, -D / 2);
    S.prism(circle(...c, 1.5, 6), top + 1.2, top + 3.9, SAND, { pat: [GLASS, 1.4, 1.4], from: top + 2.3, lit: 0.9 }), S.prism(circle(...c, 1.75, 6), top + 3.9, top + 4.7, LEAD, { shape: 6, rh: 0.7, roof: LEAD });
    F.box(m - 1.5, m + 1.5, 0, 0.35, 0, base + 3.3, SAND, { flood: 0.8 }), pane(F, m, 1.9, base, base + 2.9, ARCHED, WOOD, { v: 0.38, lit: 0.3 }), gable(F, m - 1.7, m + 1.7, 0, 0.55, base + 3.3, 0.7, SAND);
    F.steps(m - 1.6, m + 1.6, 0.35, 11, 0xd8d0be, 0.172, 0.3), balcony(F, m - 1.9, m + 1.9, base + H + 0.05, { out: 1.2, col: SAND });
    hoods(F, 2.7, base, H, { peak: true, col: SAND });
  }
  F.sign('ΛΑΟΓΡΑΦΙΚΟ ΜΟΥΣΕΙΟ', F.L * 0.75, 0.36, base + 4.1, 0.28, 0x3a2a20, { serif: 1 });
}

/** The old Town Hall, 1880: a bit of everything, on the bend of the street below Antika. */
function oldHall(S, own) {
  const ring = own[0].rings[0], q = [[-45.5, -362.7], [-34.8, -350.4], [-19.8, -364.5], [-30.5, -376.4]], wall = 0xe8c98a, F = S.face(q[1], q[2], mean(q)), m = F.L / 2, base = 1.4, H = 4.2, top = base + 3 * H;
  S.settle([F.at(1, 1), F.at(m, 1), F.at(F.L - 1, 1)], 0.5);
  S.prism(ring, -1.5, base + 2 * H, wall, { pat: [NEO, 2.8, H], from: base, roof: OLDTILES, flood: 0.6 }), S.prism(q, base, top, wall, { pat: [NEO, 2.8, H], from: base, flood: 0.65 }), S.prism(grow(q, 0.15), -1.5, base, GRANITE, { pat: [ROUGH, 0.9, 0.4] });
  for (const f of [1, 2]) S.prism(grow(q, 0.2), base + f * H - 0.18, base + f * H + 0.16, WHITE, { flood: 0.6 });
  crown(S, q, top, { out: 0.7, rail: null }), hip(S, q, top, 2.6, { eaves: 0.5 });
  for (const E of S.faces(q)) for (const [a, b] of [[-0.12, 0.9], [E.L - 0.9, E.L + 0.12]]) E.box(a, b, -0.4, 0.2, base, top - 0.5, WHITE, { flood: 0.6 });
  F.box(m - 3.2, m + 3.2, -0.3, 0.4, base, top - 0.4, 0xf0d9a4, { pat: [ARCHED, 2.13, H], from: base, flood: 0.7, lit: 0.6 }), F.pediment(m - 3.8, m + 3.8, -2.5, 0.9, top - 0.1, 2.6, WHITE, wall);
  F.box(m - 1.5, m + 1.5, 0.3, 0.6, 0, base + 3.4, MARBLE), pane(F, m, 1.9, base, base + 3, ARCHED, WOOD, { v: 0.65 }), F.steps(m - 1.7, m + 1.7, 0.6, 8, MARBLE, 0.17, 0.3);
  balcony(F, m - 2.6, m + 2.6, base + H + 0.08, { out: 1.4 }), balcony(F, m - 2.6, m + 2.6, base + 2 * H + 0.08, { out: 1 }), flag(F, m, 1.2, base + H + 0.2, 'gr', 4.4), hoods(F, 2.8, base + H, H, { peak: 'turns' });
}

/** The bishop's house of 1896, after the palaces of Florence. */
function bishop(S, own) {
  const ring = own[0].rings[0], q = [[-29.5, -584.7], [-24.6, -572.6], [-7.2, -579.5], [-12.2, -591.8]], wall = 0xd9c7a2, F = S.face(q[1], q[2], mean(q)), m = F.L / 2;
  S.settle([F.at(1, 1), F.at(m, 1), F.at(F.L - 1, 1)], 0.5);
  palace(S, q, { h: 13.4, floors: 3, wall, bay: 2.9, base: 1.2, cornice: 0.8, flood: 0.6, roof: OLDTILES });
  S.prism(ring, -1.5, 12.6, wall, { pat: [NEO, 2.9, 4.07], from: 1.2, roof: OLDTILES, flood: 0.6 }), S.prism(grow(q, 0.12), 1.2, 5, 0xc9b58e, { pat: [SLABS, 1.4, 0.6] });
  F.box(m - 2.9, m + 2.9, -0.2, 1.5, 1.2, 13, wall, { pat: [ARCHED, 1.95, 4.07], from: 1.2, flood: 0.7, lit: 0.6 }), F.pediment(m - 3.3, m + 3.3, -2, 1.9, 13, 2, WHITE, wall), balcony(F, m - 2.7, m + 2.7, 5.3, { out: 2.3, stone: true });
  F.steps(m - 1.8, m + 1.8, 1.5, 7, MARBLE), hip(S, grow(q, -1.4), 13.6, 2, { eaves: 0 });
}

/** The first primary school, next to the cathedral. */
function school(S, own) {
  const q = own[0].rings[0], wall = 0xe2b27c, F = facing(S, q, 0.87, 0.5), m = F.L / 2;
  S.settle([F.at(1, 1), F.at(m, 1), F.at(F.L - 1, 1)], 0.5);
  palace(S, q, { h: 13.8, floors: 3, wall, bay: 2.8, base: 1.5, cornice: 0.7, flood: 0.5 }), S.prism(grow(q, 0.1), -2, 1.5, GRANITE, { pat: [ROUGH, 0.9, 0.4] }), hip(S, grow(q, -0.9), 14, 2.8, { eaves: 0 });
  F.box(m - 4, m + 4, -0.2, 0.5, 1.5, 13.6, wall, { pat: [NEO, 2.67, 4.1], from: 1.5, flood: 0.6 }), F.pediment(m - 4.5, m + 4.5, -2.4, 1, 13.8, 2.4, WHITE, wall), doorway(F, m, { w: 4, h: 5.2, steps: 8 });
}

/** The Metropolis, Saint John the Forerunner, 1839: a wide low basilica of dressed stone under one tiled roof, and the bell tower of 1924. */
function cathedral(S, own) {
  const q = own[0].rings[0], N = S.face(q[1], q[2], mean(q)), W = S.face(q[0], q[1], mean(q)), E = S.face(q[2], q[3], mean(q)), wall = 0xc9bea6, m = W.L / 2;
  S.settle([W.at(m, 1), N.at(4, 1), N.at(18, 1)], 0.5);
  S.prism(q, -1.5, 7.6, wall, { pat: [ARCHED, 3, 5], from: 1.8, flood: 0.75, lit: 0.45 }), S.prism(grow(q, 0.12), -1.5, 1.2, GRANITE, { pat: [ROUGH, 0.9, 0.4] }), S.prism(grow(q, 0.4), 7.2, 7.7, 0xe3dac6, { flood: 0.8 });
  // the aisles lean against the nave
  for (const F of [N, S.face(q[3], q[0], mean(q))]) F.box(-0.4, F.L + 0.4, -5.2, 0.6, 7.7, 10.1, wall, { shape: 3, rh: 2.3, dir: (F.along() + 90) % 360, roof: OLDTILES });
  const nave = N.quad(0, N.L, -W.L + 5.2, -5.2);
  S.prism(nave, 7.6, 11.8, wall, { pat: [ARCHED, 3, 2], from: 9.8, flood: 0.8, lit: 0.5 }), S.prism(grow(nave, 0.5), 11.8, 14.4, 0xe3dac6, { shape: 1, rh: 2.3, dir: (N.along() + 90) % 360, roof: OLDTILES });
  S.prism(circle(...E.at(E.L / 2, 0), 3.1, 18), 0, 8, wall, { pat: [ARCHED, 2, 4.4], from: 2.4, flood: 0.8 }), S.prism(circle(...E.at(E.L / 2, 0), 3.5, 18), 8, 9.6, OLDTILES, { shape: 6, rh: 1.5, roof: OLDTILES });
  // the porch of the west front
  W.box(1.2, W.L - 1.2, 0, 3.4, 0, 5, 0xe3dac6, { pat: [ARCADE, 3, 4.8], from: 0, shape: 3, rh: 1, dir: (W.along() + 90) % 360, roof: OLDTILES, lit: 0.6 });
  const [x, z] = [4, -533.6], o = { flood: 0.9, lit: 0 };
  const T = [[x - 1.7, z - 1.7], [x + 1.7, z - 1.7], [x + 1.7, z + 1.7], [x - 1.7, z + 1.7]];
  S.prism(T, -1.5, 9.4, wall, { ...o, pat: [ROUGH, 0.9, 0.4] }), S.prism(grow(T, 0.3), 9.4, 9.8, 0xe3dac6, o);
  for (const [y, h] of [[9.8, 4.6], [14.8, 4]]) {
    for (const F of S.faces(T)) archway(F, F.L / 2, 0.95, -0.6, 0, y + h - 2, y + h, 0xe3dac6, { n: 8, o }), F.box(0, F.L / 2 - 0.95, -0.6, 0, y, y + h, 0xe3dac6, o), F.box(F.L / 2 + 0.95, F.L, -0.6, 0, y, y + h, 0xe3dac6, o), F.box(0.4, F.L - 0.4, -0.3, -0.15, y, y + 0.9, IRON, { pat: [SLOTS, 0.2, 0.9], from: y, lit: 0 });
    S.prism(grow(T, 0.4), y + h, y + h + 0.4, wall, o), S.prism(circle(x, z, 0.55, 10), y + h - 1.6, y + h - 0.5, 0x6a5c34, { shape: 5, rh: 0.5, roof: 0x6a5c34 });
  }
  S.prism(circle(x, z, 1.7, 12), 19.2, 21.6, LEAD, { shape: 5, rh: 1.9, roof: LEAD }), S.prism(circle(x, z, 0.06, 6), 21.4, 23, 0xc9a640), S.prism([[x - 0.45, z - 0.05], [x + 0.45, z - 0.05], [x + 0.45, z + 0.05], [x - 0.45, z + 0.05]], 22.3, 22.45, 0xc9a640);
}

// ---------------------------------------------------------------- the mosques
/** White walls, tiles or a dome, and one minaret. at: where it stands. */
const mosque = ({ at, high = 21, wall = 0xeee9dc, dome = 0, h = 6.4, front = [-0.6, -0.8] }) => (S, own) => {
  const ring = own[0].rings[0], q = rect(ring), c = mean(q), F = facing(S, q, ...front), o = { flood: 0.7, lit: 0.4 };
  S.settle([F.at(1, 1), F.at(F.L - 1, 1), at], 0.5);
  S.prism(ring, -1.5, h, wall, { pat: [ARCHED, 2.9, h - 1.8], from: 1, ...o }), S.prism(grow(ring, 0.1), -1.5, 0.8, GRANITE), S.prism(grow(ring, 0.3), h - 0.3, h + 0.1, 0xd9d2c2);
  if (dome) S.prism(circle(...c, dome + 0.5, 8), h, h + 1.8, wall, { pat: [ARCHED, 1.9, 1.5], from: h + 0.1, ...o }), S.prism(circle(...c, dome + 0.2, 28), h + 1.8, h + 1.8 + dome * 0.8, LEAD, { shape: 5, rh: dome * 0.78, roof: LEAD }), S.prism(circle(...c, 0.07, 6), h + 1.6 + dome * 0.8, h + 3.2 + dome * 0.8, 0xc9a640);
  else hip(S, q, h, 2.6);
  F.box(0.4, F.L - 0.4, 0, 3, 0, 4.2, wall, { pat: [ARCADE, 2.6, 4], from: 0, shape: 3, rh: 0.8, dir: (F.along() + 90) % 360, roof: OLDTILES, lit: 0.6 });
  const [x, z] = at, M = 0xf1ede2, p = { flood: 1, lit: 0 }, disc = (r, y0, y1, col = M, more) => S.prism(circle(x, z, r, 14), y0, y1, col, { ...p, ...more }), b = high * 0.68;
  S.prism(circle(x, z, 1.7, 8), -1.5, h * 0.8, 0xd3cab6, { ...p, pat: [ROUGH, 0.8, 0.36] }), disc(1.5, h * 0.8, h, M, { shape: 6, rh: 0.7 }), disc(1.02, h * 0.8, b, M);
  disc(1.3, b - 0.5, b - 0.2), disc(1.7, b - 0.2, b + 0.1), S.prism(circle(x, z, 1.66, 14), b + 0.1, b + 1.1, M, { ...p, pat: [SLOTS, 0.3, 1], from: b + 0.1, holes: [circle(x, z, 1.5, 14)] });
  disc(0.82, b, high - 3.4), disc(1.02, high - 3.4, high, 0x73807f, { shape: 6, rh: 3.3, roof: 0x73807f }), disc(0.06, high - 0.2, high + 1.1, 0xc9a640);
};

// ---------------------------------------------------------------- the tobacco warehouses
/** Long and even: a half-sunk cellar of granite, two or three floors of the same window over and over for the light the leaves were sorted in, a door on the axis,
    pilasters, a cornice of brick, and an attic in the tiled roof. roofs: the rectangles its outline is made of. */
const warehouse = ({ roofs, floors = 3, wall = 0xd8c39a, trim = 0xa2705a, front = [-1, 0], H = 4, bay = 2.5, kind = ARCHED, peak = true }) => (S, own) => {
  for (const b of own) {
    const ring = b.rings[0], base = 1.7, top = base + floors * H, all = roofs && own.length === 1 ? roofs : [rect(ring)];
    S.prism(grow(ring, 0.18), -1, base, GRANITE, { pat: [ROUGH, 0.9, 0.42], flood: 0.4 }), S.prism(ring, base, top, wall, { pat: [kind, bay, H], from: base, flood: 0.45, lit: 0.12, roof: OLDTILES });
    for (let f = 1; f < floors; f++) S.prism(grow(ring, 0.1), base + f * H - 0.14, base + f * H + 0.12, trim, { roof: OLDTILES });
    S.prism(grow(ring, 0.25), top - 0.75, top - 0.35, trim, { pat: [SLOTS, 0.55, 0.4], from: top - 0.75, lit: 0, roof: OLDTILES }), S.prism(grow(ring, 0.5), top - 0.35, top, 0xe6d9bb, { roof: OLDTILES });
    for (const F of S.around(ring)) if (F.L > 8) F.fins(0.35, F.L - 0.35, Math.max(1, Math.round(F.L / (bay * 4))), 0.65, -0.3, 0.2, base, top - 0.7, trim, { flood: 0.45 });
    all.forEach((q) => hip(S, q, top, 3.4, { eaves: 0.55, soffit: 0xe6d9bb }));
    const F = facing(S, ring, ...front), m = F.L / 2;
    F.box(m - 2.2, m + 2.2, 0, 0.4, 0, base + H, 0xe6d9bb, { flood: 0.6 }), archway(F, m, 1.4, 0.3, 0.6, base + 1.6, base + 3.6, 0xe6d9bb, { n: 8, trim }), F.box(m - 1.4, m + 1.4, 0.38, 0.45, 0.2, base + 2.6, 0x3e3226), F.steps(m - 1.8, m + 1.8, 0.4, 3, 0xc9c3b4);
    if (peak && F.L > 18) F.box(m - 3.6, m + 3.6, -3, 0.25, top - 0.2, top + 2.2, wall, { pat: [ARCHED, 2.4, 2], from: top, lit: 0.1 }), F.pediment(m - 4, m + 4, -4.4, 0.55, top + 2.1, 1.9, 0xe6d9bb, wall);
  }
};

// ---------------------------------------------------------------- above the town, and outside it
/** A monastery on its ledge: wings of two floors with a gallery of wood towards the yard, and the church in the middle. The first footprint is the church. */
const monastery = ({ wings, church, tower }) => (S, own) => {
  const o = { flood: 1, lit: 0.55 }, wall = 0xeee6d3;
  for (const q of wings) {
    const g = Math.min(...q.map((p) => S.H(...p))) - S.y - S.up, y = Math.max(g, -2) + 0.4;
    S.prism(q, g - 1, y + 2.9, 0xb9ae99, { pat: [ARCHED, 2.8, 2.8], from: y, ...o }), S.prism(grow(q, 0.12), y + 2.9, y + 6, wall, { pat: [SHUTTERS, 2.3, 3], from: y + 2.9, ...o }), S.prism(grow(q, 0.5), y + 2.75, y + 3, WOOD), hip(S, q, y + 6, 2.1, { eaves: 0.8 });
  }
  const g = Math.min(...church.map((p) => S.H(...p))) - S.y - S.up, y = Math.max(g, -3), c = mean(church);
  S.prism(church, g - 1, y + 6, 0xd9b48c, { pat: [ARCHED, 2.6, 4.4], from: y + 1, ...o }), S.prism(grow(church, 0.6), y + 6, y + 8.2, 0xe9dcc0, { shape: 2, rh: 2, roof: OLDTILES });
  S.prism(circle(...c, 2.5, 8), y + 6.4, y + 10.4, 0xd9b48c, { pat: [ARCHED, 1.9, 2.6], from: y + 7.7, ...o }), S.prism(circle(...c, 2.9, 16), y + 10.4, y + 12.4, OLDTILES, { shape: 5, rh: 1.8, roof: OLDTILES }), S.prism(circle(...c, 0.07, 6), y + 12.2, y + 13.7, 0xc9a640);
  if (tower) {
    const [x, z] = tower, T = [[x - 1.5, z - 1.5], [x + 1.5, z - 1.5], [x + 1.5, z + 1.5], [x - 1.5, z + 1.5]], u = S.H(x, z) - S.y - S.up;
    S.prism(T, u - 1, u + 8, 0xc4b9a2, { ...o, pat: [ROUGH, 0.9, 0.4], lit: 0 }), S.prism(T, u + 8, u + 11.4, wall, { ...o, pat: [ARCHES, 1.5, 3.2], from: u + 8, lit: 0.3 }), S.prism(grow(T, 0.5), u + 11.4, u + 13.2, OLDTILES, { shape: 6, rh: 1.6, roof: OLDTILES });
  }
};

/** The railway station of 1896, on the line from Thessaloniki to Constantinople: a long house of ochre plaster with a higher middle. */
function station(S, own) {
  const q = [[395.9, 1702.6], [388.2, 1700.5], [375.9, 1743.9], [383.6, 1746]], F = S.face([383.6, 1746], [395.9, 1702.6], mean(q)), B = S.face([388.2, 1700.5], [375.9, 1743.9], mean(q)), m = F.L / 2, wall = 0xe3b765, W = 8;
  S.prism(q, 0, 5.4, wall, { pat: [ARCHED, 3, 4.2], from: 0.8, lit: 0.6, flood: 0.5 }), S.prism(grow(q, 0.12), 0, 0.8, GRANITE), hip(S, q, 5.4, 2.2, { eaves: 0.9 });
  F.box(m - 7, m + 7, -W - 0.4, 0.4, 0.8, 9.4, wall, { pat: [ARCHED, 2.8, 4.2], from: 0.8, lit: 0.6, flood: 0.6 }), F.box(m - 7.2, m + 7.2, -W - 0.6, 0.6, 5, 5.3, WHITE), S.prism(F.quad(m - 7.8, m + 7.8, -W - 1.2, 1.2), 9.4, 12, WOOD, { shape: 2, rh: 2.4, roof: OLDTILES });
  for (const E of [F, B]) E.box(1, E.L - 1, 0.4, 3.6, 4.2, 4.4, 0x5b4636), E.fins(2, E.L - 2, 9, 0.16, 3.2, 3.36, 0, 4.2, 0x2f4a3c), E.sign('ΞΑΝΘΗ', E.L / 2, 0.45, 7.6, 0.8, 0x23408c, { glow: 0.7 });
}

/** The Mart, on the old industrial land by the railway: tin boxes and one loud front. */
function mart(S, own) {
  const ring = own[0].rings[0], F = facing(S, ring, -0.8, -0.6);
  S.prism(ring, 0, 8.6, 0xd4d6d4, { pat: [SLABS, 6, 1.2], roof: 0xc4c6c4 }), S.prism(grow(ring, 0.15), 7.4, 9.4, 0xb23a2e, { roof: 0xc4c6c4, flood: 0.6 });
  F.box(2, F.L - 2, -0.3, 0.2, 0.2, 4.4, 0x2b353b, { pat: [GLASS, 2.4, 4], lit: 0.95 }), F.box(F.L / 2 - 8, F.L / 2 + 8, -2, 1.4, 5, 12, 0xf0eee8, { flood: 0.8 }), F.sign('THE MART', F.L / 2, 1.42, 7.6, 2.1, 0xb23a2e, { glow: 1 });
}

/** The indoor hall named after Filippos Amoiridis: a shallow white shell. */
function hall(S, own) {
  const ring = own[0].rings[0], c = mean(ring), F = facing(S, ring, -1, 0.1);
  S.prism(grow(ring, -1.5), 0, 6, 0x37434b, { pat: [GLASS, 2.8, 5.8], lit: 0.6 }), S.prism(ring, 6, 9.6, 0xe9e6dd, { pat: [SLABS, 5, 1.2], roof: 0xd8dad8, flood: 0.5 });
  for (let k = 1; k < 7; k++) S.prism(grow(ring, -k * 3.4), 9.4, 9.6 + 4.4 * Math.sin((k / 6) * 1.571), 0xdfe1df, { roof: 0xdfe1df });
  for (const E of S.around(ring)) if (E.L > 20) E.fins(1, E.L - 1, Math.round(E.L / 6), 0.6, -1.6, 0.7, 0, 9.8, WHITE);
  F.sign('ΦΙΛΙΠΠΟΣ ΑΜΟΙΡΙΔΗΣ', F.L / 2, 0.8, 7.2, 1.2, 0x23408c, { glow: 0.9 });
}

/** Name, footprints it replaces, recipe, and its outline if the map has it but not as a building. */
export const XANTHI = [
  ['Ρολόι Ξάνθης', [], clock, [[-50.4, -23.4], [-47.9, -21.7], [-46.3, -24], [-48.9, -25.7]]],
  ['Δημαρχείο Ξάνθης', ['w721900154'], townHall],
  ['Επιμελητήριο Ξάνθης', ['w620290051'], chamber],
  ['Περιφερειακή Ενότητα Ξάνθης', ['w305905764'], civic('ΔΙΟΙΚΗΤΗΡΙΟ', 0.94, -0.33)],
  ['Δικαστικό Μέγαρο Ξάνθης', ['w305906217'], civic('ΔΙΚΑΣΤΙΚΟ ΜΕΓΑΡΟ', 0.45, 0.89)],
  ['Δημοτική Αγορά Ξάνθης', ['w306147807'], market],
  ['Λαογραφικό Μουσείο', ['w1238260440'], twins],
  ['Παλιό Δημαρχείο', ['w1572077541'], oldHall],
  ['Ιερά Μητρόπολις', ['w1238265076'], bishop],
  ['1ο Δημοτικό Σχολείο', ['w1238265077'], school],
  ['Μητρόπολη Τιμίου Προδρόμου', ['w329731974'], cathedral],
  ['Κονάκι Μουζαφέρ Μπέη', ['w1238266602'], manor({ q: [[-297.9, -255.2], [-280.7, -260], [-276.9, -246], [-293.9, -241.2]], wall: 0xefe8d8, trim: WOOD, floors: 2, H: 3.7, base: 3, front: [0.96, 0.27], bay: 'sachnisi', kind: SHUTTERS, stone: 0xb9b0a0 })],
  ['Δημοτική Πινακοθήκη', ['w1572077528'], manor({ wall: 0xb06a55, floors: 2, H: 4, base: 2, front: [-0.76, 0.65], roof: 'gable', bay: 'peaks', name: 'ΔΗΜΟΤΙΚΗ ΠΙΝΑΚΟΘΗΚΗ' })],
  ['Αρχοντικό Αθανασίου Κουγιουμτζόγλου', ['w1572077529'], manor({ wall: 0xd9b064, floors: 2, H: 3.6, front: [-0.8, 0.6], bay: 'sachnisi', kind: SHUTTERS })],
  ['Σπίτι της Αντίκα με το μπλε', ['w1572077530'], manor({ wall: 0x8fb0c4, floors: 2, H: 3.6, front: [-0.8, 0.6], bay: 'balcony' })],
  ['Σπίτι της Αντίκα με το σαχνισί', ['w1572077531'], manor({ wall: 0xefe6d6, floors: 2, H: 3.8, front: [-0.86, 0.5], bay: 'sachnisi', kind: SHUTTERS, shutters: 0x9fb48a })],
  ['Σπίτι της Αντίκα με το κόκκινο', ['w1572077532'], manor({ wall: 0xcf7f72, floors: 2, H: 3.6, front: [-0.86, 0.5], bay: 'balcony' })],
  ['Αρχοντικό Μιχαλόπουλου', ['w1238265080'], manor({ wall: 0xe8d9b4, floors: 2, H: 4.1, base: 1.8, front: [-0.98, -0.16], roof: 'gable', bay: 'peaks' })],
  ['Υπηρεσία Πολιτικών Υποθέσεων', ['w1572077533'], manor({ q: [[33.4, -466.9], [29.2, -460.8], [39.7, -450.4], [48.2, -460.8]], wall: 0xf0d9a0, floors: 2, H: 4.2, base: 1.8, front: [-0.7, 0.7], bay: 'peaks' })],
  ['Παιδικός σταθμός Μητροπόλεως', ['w1238265078'], manor({ wall: 0xdab07a, floors: 3, H: 3.5, front: [-0.97, 0.2], bay: 'balcony' })],
  ['Αρχοντικό πλατείας Μητροπόλεως', ['w1238265079'], manor({ wall: 0xa9b98a, floors: 2, H: 3.9, front: [0.9, 0.4], bay: 'sachnisi', kind: SHUTTERS })],
  ['Μουφτεία Ξάνθης', ['w1586320869'], manor({ wall: 0xf0ead9, trim: 0x3f6a55, floors: 2, H: 3.3, base: 0.6, front: [0.92, 0.38], bay: 'balcony' })],
  ['Αχριάν Τζαμί', ['w732585634'], mosque({ at: [-130.8, -725.5], high: 22, front: [-0.8, 0.6] })],
  ['Τσινάρ Τζαμί', ['w732585633'], mosque({ at: [521.6, 45.4], high: 25, dome: 6.4, h: 7.6, front: [-0.64, -0.76] })],
  ['Τζαμί Χουρριέτ', ['w721900153'], mosque({ at: [-182.8, 956.4], high: 20, dome: 3.4, h: 5.6, front: [-0.96, 0.26] })],
  ['Καπναποθήκη Π', ['w1133248746'], warehouse({ roofs: [[[298.2, 622.5], [212.6, 642.8], [218.2, 666.2], [303.8, 645.9]], [[298.2, 622.5], [312.3, 681.6], [289, 687.2], [274.9, 628]], [[312.3, 681.6], [228.5, 701.4], [222.7, 677.1], [306.5, 657.3]]], floors: 3, wall: 0xcfc0a0 })],
  ['Καπναποθήκη Λευκίππου', ['w1133248745'], warehouse({ roofs: [[[242.3, 709.9], [246.2, 728.2], [324.8, 711.5], [320.9, 693.2]], [[303.9, 715.9], [314.4, 764.5], [335.3, 760.1], [324.8, 711.5]]], floors: 3, wall: 0xc2b297, trim: 0x9c6a52, front: [-0.98, 0.21] })],
  ['Καπναποθήκη Καπνεργατών', ['w1133248762'], warehouse({ floors: 3, wall: 0xb9b09c, trim: BRICK, kind: PUNCHED, front: [-0.96, 0.27] })],
  ['Καπναποθήκη Μπρωκούμη', ['w1133248763'], warehouse({ roofs: [[[107.4, 834.4], [118.8, 867.5], [144.1, 858.8], [132.5, 825.7]], [[118.8, 867.5], [129.3, 896.5], [138.9, 893.2], [128.7, 864.2]]], floors: 3, wall: 0xdcc9a2, trim: 0xa4583e, front: [-0.94, 0.33] })],
  ['Καπναποθήκη Μπαλτατζή', ['w996731131'], warehouse({ floors: 3, wall: 0xd6c39c, trim: 0xe9e0cc, front: [-0.14, -0.99], bay: 2.7 })],
  ['Καπναποθήκες της αυλής', ['w539941031', 'w539941032', 'w539941033'], warehouse({ floors: 2, wall: 0xc3b79f, trim: BRICK, front: [-0.96, 0.27], kind: PUNCHED })],
  ['Μονή Αρχαγγελιωτίσσης', ['w9596763756', 'w9775970443', 'w9258544049'], monastery({ church: [[550.5, -999.5], [562.2, -995.5], [568.9, -1015.4], [557.2, -1019.4]], tower: [557, -979.5], wings: [[[552.6, -956.4], [578.9, -961], [580.5, -969.8], [554.1, -965.2]], [[580.5, -969.8], [583.7, -987.3], [576.2, -988.6], [573, -971.1]], [[579.8, -988], [581.8, -998.9], [565.7, -1001.9], [564.1, -993.1]]] })],
  ['Μονή Ταξιαρχών', ['w9552382329', 'w780358240', 'w780358289'], monastery({ church: [[-472.7, -998.5], [-489.4, -992.1], [-486.6, -984.9], [-469.9, -991.3]], tower: [-464, -993], wings: [[[-504.2, -1023.2], [-477.1, -1022.8], [-477.2, -1005], [-504.5, -1005]], [[-457.4, -1024.1], [-435.9, -1028.8], [-431, -1010.1], [-453, -1005]], [[-437.3, -1034.7], [-403.1, -1050], [-395.3, -1033.4], [-432.5, -1016.2]]] })],
  ['Μονή Καλαμούς', ['w9081512868', 'w9387565880', 'w9591924540', 'w9480440905'], monastery({ church: [[-196.5, -1956.3], [-213.6, -1949.3], [-208.1, -1935.7], [-190.9, -1942.7]], wings: [[[-223, -1922.4], [-217.2, -1924.7], [-225.8, -1946.5], [-231.7, -1944.1]], [[-218.2, -1914.3], [-214, -1904.6], [-164.5, -1926], [-169, -1936.6]]] })],
  ['Σταθμός Ξάνθης', ['w142739742'], station],
  ['The Mart', ['w543320646'], mart],
  ['Κλειστό Φίλιππος Αμοιρίδης', ['w1086802618'], hall],
];
