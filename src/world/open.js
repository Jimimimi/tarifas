// The stations of the old line where it runs in the open: two platforms in a cutting between two streets, with canopies, name
// boards and a small house on each side; two of them stand up on a wall. The recipe is the same for all, the dress is not.
import * as THREE from 'three';
import { KERB, kerb } from './kerb.js';
import { Frame, GRANITE, IRON, MARBLE, PLAIN, SHEET, STEEL, STONE, CLAY } from './build.js';
import { SMALL } from '../level.js';

const EDGE = 3.55, DECK = 1, ROOF = 3.75; // from the middle to the platform; platform and canopy over the rails
const DRESS = {
  iron: { frame: 0x1d4a35, trim: 0xc99a2e, roof: 0x2a3a33, wall: 0xd8c9a2, skin: STONE, house: 0xe6d3a4 }, // Thissio, as it was in 1895
  arch: { frame: 0x1f8574, trim: 0x1f8574, roof: 0x8e9a97, wall: 0xe0a23c, skin: PLAIN, house: 0xe4ded0 },
  towers: { frame: 0x2a2d30, trim: 0x2a2d30, roof: 0x3b3f42, wall: 0xdedbd2, skin: MARBLE, house: 0xd9d6cd },
  vault: { frame: 0xb9b6ac, trim: 0xc8c5bb, roof: 0xc8c5bb, wall: 0xe8e5dc, skin: MARBLE, house: 0xd9d6cd },
  '': { frame: 0x3d5c73, trim: 0xe9e7e0, roof: 0xb9bdbd, wall: 0xe6e2d8, skin: MARBLE, house: 0xe8e0cd },
};

/** A line on the ground by its length: places beside it, and boxes standing square to it. */
export class Curve {
  constructor(flat, ox = 0, oz = 0) {
    Object.assign(this, { ox, oz, pts: [], cum: [0] });
    for (let k = 0; k < flat.length; k += 2) {
      this.pts.push([flat[k], flat[k + 1]]);
      if (k) this.cum.push(this.cum.at(-1) + Math.hypot(flat[k] - flat[k - 2], flat[k + 1] - flat[k - 1]));
    }
    this.len = this.cum.at(-1);
  }
  frame(s) {
    const { pts, cum } = this;
    let k = 1;
    while (k < pts.length - 1 && cum[k] < s) k++;
    const l = cum[k] - cum[k - 1] || 1, t = (s - cum[k - 1]) / l, a = pts[k - 1], b = pts[k], way = (i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)]; return [q[0] - p[0], q[1] - p[1]]; };
    const u = way(k - 1), w = way(k), lu = Math.hypot(...u), lw = Math.hypot(...w), c = Math.min(1, Math.max(0, t)); // round the corners
    return new Frame(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2((u[1] / lu) * (1 - c) + (w[1] / lw) * c, (u[0] / lu) * (1 - c) + (w[0] / lw) * c), this.ox, this.oz);
  }
}

/** Height of the rails along a station: the street, evened out, and up or down from it. */
export function level(o, C, H) {
  const h = C.pts.map((p) => H(...p));
  for (let n = 0; n < 6; n++) h.forEach((v, i) => (h[i] = (h[Math.max(0, i - 2)] + 2 * v + h[Math.min(h.length - 1, i + 2)]) / 4));
  return (s) => { let k = 1; while (k < h.length - 1 && C.cum[k] < s) k++; return h[k - 1] + ((h[k] - h[k - 1]) * (s - C.cum[k - 1])) / (C.cum[k] - C.cum[k - 1] || 1) + KERB + o.up; };
}

export function drawOpen(B, G, cell, o, H, ox, oz) {
  const C = new Curve(o.mid, ox, oz), Y = level(o, C, H), D = DRESS[o.look] || DRESS[''], high = o.up > 0, step = SMALL ? 6 : 4;
  const ground = (F, v) => H(...F.world(0, v)) + kerb(...F.world(0, v));
  // up on its wall it goes over streets: there the wall ends, and a beam hangs in its place
  const held = (s) => !high || o.runs.some((r) => s > C.cum[r[0]] - 0.1 && s < C.cum[r[1]] + 0.1), BEAM = -1.1;
  const foot = (v) => (F, y, s) => (held(s) ? ground(F, v) - 0.5 : y + BEAM);
  /** A band along the line, from (va, ya) to (vb, yb) across it; each may depend on the frame and the rails. */
  const band = (s0, s1, va, ya, vb, yb, [nv, ny], col, kind = PLAIN, light = 0) => {
    const n = Math.max(1, Math.round((s1 - s0) / step));
    let last = null;
    for (let k = 0; k <= n; k++) {
      const s = s0 + ((s1 - s0) * k) / n, F = C.frame(s), y = Y(s), a = typeof ya === 'function' ? ya(F, y, s) : y + ya, b = typeof yb === 'function' ? yb(F, y, s) : y + yb;
      const now = { s, F, p: F.at(0, va, a), q: F.at(0, vb, b), a, b }, w = Math.abs(vb - va);
      if (last) {
        const d = now.F.dir(0, nv), flat = w > 0.01 && Math.abs(ny) > 0.5;
        B.quad(last.p, now.p, now.q, last.q, [d[0], ny, d[2]], col, kind, flat ? [[last.s, va], [s, va], [s, vb], [last.s, vb]] : [[last.s, last.a - y], [s, a - y], [s, b - y], [last.s, last.b - y]], light);
      }
      last = now;
    }
  };
  /** Something every so many metres. */
  const every = (s0, s1, gap, each) => { const n = Math.max(1, Math.round((s1 - s0) / gap)); for (let k = 0; k <= n; k++) { const s = s0 + ((s1 - s0) * k) / n; each(C.frame(s), Y(s), s, k); } };
  const board = (F, u, v, y, s, w, glow = 0.8, what = o.name) => { // reads from the side s of v
    const h = w * 0.375;
    B.quad(F.at(u - (w / 2) * s, v, y), F.at(u + (w / 2) * s, v, y), F.at(u + (w / 2) * s, v, y + h), F.at(u - (w / 2) * s, v, y + h), F.dir(0, s), 0xffffff, SHEET, cell(what), glow);
  };

  const parts = high ? [[0, C.len, ...o.runs.reduce((m, r) => [Math.min(m[0], r[2]), Math.min(m[1], r[3])], [99, 99])]] : o.runs.map((r) => [C.cum[r[0]], C.cum[r[1]], r[2], r[3]]);
  for (const [s0, s1, l, r] of parts) {
    const T = o.island ? 6.2 : 2.1, inner = o.island ? 0 : EDGE;
    // the bed, the sleepers, two pairs of rails and the live one beside them
    if (o.island) band(s0, s1, -l, 0, -4.6, 0, [0, 1], 0x6d655b, GRANITE), band(s0, s1, 4.6, 0, r, 0, [0, 1], 0x6d655b, GRANITE);
    else band(s0, s1, -EDGE, 0, EDGE, 0, [0, 1], 0x6d655b, GRANITE);
    for (const t of [-T, T]) {
      if (!SMALL) every(s0 + 0.4, s1 - 0.4, 0.8, (F, y) => B.quad(F.at(-0.13, t - 1.2, y + 0.03), F.at(0.13, t - 1.2, y + 0.03), F.at(0.13, t + 1.2, y + 0.03), F.at(-0.13, t + 1.2, y + 0.03), [0, 1, 0], 0x8d877c));
      for (const v of [t - 0.74, t + 0.74]) {
        band(s0, s1, v - 0.04, 0.17, v + 0.04, 0.17, [0, 1], 0xb9b2a8, STEEL);
        band(s0, s1, v - 0.04, 0.02, v - 0.04, 0.17, [-1, 0], 0x5b4334), band(s0, s1, v + 0.04, 0.02, v + 0.04, 0.17, [1, 0], 0x5b4334);
      }
      const live = t - Math.sign(t) * 1.25;
      band(s0, s1, live - 0.1, 0.24, live + 0.1, 0.24, [0, 1], 0xc2a13a), band(s0, s1, live + Math.sign(t) * 0.1, 0.05, live + Math.sign(t) * 0.1, 0.24, [Math.sign(t), 0], 0x8a7430);
    }
    const sides = o.island ? [] : [[-1, l], [1, r]];
    const roofs = [s0 + 3, s1 - 3];
    for (const [s, w] of sides) {
      const e = s * EDGE, back = s * w, top = high ? () => (F, y) => y + DECK + 1.1 : () => (F) => ground(F, back) + 1.05, cap = top();
      band(s0, s1, e, 0, e, DECK, [-s, 0], 0x8b877f, GRANITE), band(s0, s1, e, DECK, back, DECK, [0, 1], 0xc4beb2, GRANITE);
      band(s0, s1, e, DECK + 0.012, e + s * 0.14, DECK + 0.012, [0, 1], 0xf0ede4), band(s0, s1, e + s * 0.7, DECK + 0.012, e + s * 1.1, DECK + 0.012, [0, 1], 0xd8a928);
      band(s0, s1, back, DECK, back, cap, [-s, 0], D.wall, D.skin);
      band(s0, s1, back, cap, back + s * 0.3, cap, [0, 1], 0xd8d3c6, GRANITE);
      band(s0, s1, back + s * 0.3, foot(back), back + s * 0.3, cap, [s, 0], high ? 0xc9bfa8 : D.house, STONE);
      // an iron railing on the wall
      const rail = (h, rr) => { const pts = []; every(s0, s1, step, (F, y) => pts.push(F.at(0, back + s * 0.15, cap(F, y) + h))); B.pipe(pts, rr, D.frame, IRON, 4); };
      rail(0.85, 0.035), rail(0.12, 0.02);
      every(s0, s1, SMALL ? 1.2 : 0.3, (F, y, at, k) => { const h = cap(F, y), big = SMALL || k % 8 === 0; B.pipe([F.at(0, back + s * 0.15, h), F.at(0, back + s * 0.15, h + 0.85)], big ? 0.03 : 0.012, D.frame, IRON, 3); });
      // canopy: posts, a roof that leans back to the wall, lights under it
      if (o.look !== 'vault') {
        const a = s * (EDGE + 0.4), post = s * Math.max(EDGE + 1.5, w - 1.5), b = back + s * 0.1, ya = DECK + ROOF + (o.look === 'iron' ? -0.35 : 0.25), yb = DECK + ROOF - 0.05;
        band(...roofs, a, ya + 0.16, b, yb + 0.16, [0, 1], D.roof, IRON), band(...roofs, a, ya, b, yb, [0, -1], 0xb0aca2);
        band(...roofs, a, ya - 0.12, a, ya + 0.2, [-s, 0], D.trim, IRON), band(...roofs, b, yb - 0.1, b, yb + 0.2, [s, 0], D.frame, IRON);
        band(...roofs, post - s * 0.9, DECK + ROOF - 0.16, post - s * 0.7, DECK + ROOF - 0.16, [0, -1], 0xfff3dc, PLAIN, 1.6);
        every(roofs[0] + 1, roofs[1] - 1, o.look === 'iron' ? 5 : 7.5, (F, y) => {
          const p = y + DECK;
          if (o.look === 'iron') {
            B.box(F, -0.1, 0.1, post - 0.1, post + 0.1, p, p + ROOF, D.frame, IRON), B.box(F, -0.13, 0.13, post - 0.13, post + 0.13, p, p + 0.5, D.trim, IRON);
            B.pipe([F.at(0, post, p + ROOF - 0.9), F.at(0, post - s * 0.8, p + ROOF - 0.12)], 0.045, D.trim, IRON, 4);
            B.ball(F, 0, post - s * 0.42, p + 2.5, 0.17, 0xfff0d2, 1.7, SMALL ? 4 : 6);
          } else {
            B.pipe([F.at(0, post, p), F.at(0, post, p + ROOF)], 0.11, D.frame, IRON, 8);
            B.pipe([F.at(0, post, p + ROOF - 1), F.at(0, a + s * 0.3, p + ROOF + 0.12)], 0.05, D.frame, IRON, 4);
          }
        });
      }
      // the name on the wall of the platform, and on the street
      every(s0 + 9, s1 - 9, 22, (F, y) => board(F, 0, back - s * 0.03, y + DECK + 1.25, -s, 2.4, 0.5));
      every(s0 + (s1 - s0) * 0.22, s1 - (s1 - s0) * 0.22, 60, (F, y) => {
        const h = cap(F, y) + 0.95, v = back + s * 0.15;
        for (const u of [-1.2, 1.2]) B.pipe([F.at(u, v, h - 0.95), F.at(u, v, h + 1.06)], 0.05, D.frame, IRON, 5);
        B.box(F, -1.36, 1.36, v - 0.05, v + 0.05, h - 0.03, h + 1.02, D.frame, IRON, { skip: '' });
        board(F, 0, v + 0.06, h, 1, 2.6), board(F, 0, v - 0.06, h, -1, 2.6);
      });
      if (high) door((s0 + s1) / 2, s, w);
      else if (s1 - s0 > 40 && o.look !== 'towers') house((s0 + s1) / 2, s, w);
    }
    if (o.look === 'vault') {
      // ribs of white concrete over both platforms, with daylight between them
      const n = SMALL ? 8 : 14, arch = (v) => { const t = (v + l) / (l + r); return DECK + 2.7 + 2.9 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); };
      const m = Math.round((s1 - s0 - 4) / 9);
      for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) {
        const a = -l + ((l + r) * i) / n, b = -l + ((l + r) * (i + 1)) / n, at = s0 + 2 + (k * (s1 - s0 - 4)) / m, to = at + (s1 - s0 - 4) / m - 1.3, sl = (arch(b) - arch(a)) / (b - a), q = Math.hypot(1, sl);
        band(at, to, a, arch(a) + 0.3, b, arch(b) + 0.3, [-sl / q, 1 / q], D.roof, GRANITE), band(at, to, a, arch(a), b, arch(b), [sl / q, -1 / q], 0xd8d5cb);
        for (const e of [at, to]) { const F = C.frame(e), y = Y(e), d = F.dir(e === at ? -1 : 1, 0); B.quad(F.at(0, a, y + arch(a)), F.at(0, b, y + arch(b)), F.at(0, b, y + arch(b) + 0.3), F.at(0, a, y + arch(a) + 0.3), d, D.roof); }
      }
      for (const v of [-EDGE - 1, EDGE + 1]) band(s0 + 2, s1 - 2, v - 0.12, DECK + 3.6, v + 0.12, DECK + 3.6, [0, -1], 0xfff3dc, PLAIN, 1.6);
    }
    if (o.island) {
      // one platform between the tracks, under a roof like the wings of a gull
      const e = 4.6;
      for (const s of [-1, 1]) {
        band(s0, s1, s * e, 0, s * e, DECK, [s, 0], 0x8b877f, GRANITE), band(s0, s1, s * e, DECK + 0.012, s * (e - 0.14), DECK + 0.012, [0, 1], 0xf0ede4), band(s0, s1, s * (e - 0.7), DECK + 0.012, s * (e - 1.1), DECK + 0.012, [0, 1], 0xd8a928);
        band(...roofs, 0, DECK + ROOF - 0.15, s * (e - 0.3), DECK + ROOF + 0.5, [0, 1], D.roof, IRON), band(...roofs, 0, DECK + ROOF - 0.35, s * (e - 0.3), DECK + ROOF + 0.32, [0, -1], 0xc9c6bd);
        band(...roofs, s * (e - 0.3), DECK + ROOF + 0.3, s * (e - 0.3), DECK + ROOF + 0.56, [s, 0], D.trim, IRON), band(...roofs, s * 1.4, DECK + ROOF - 0.2, s * 1.6, DECK + ROOF - 0.17, [0, -1], 0xfff3dc, PLAIN, 1.6);
        const w = s < 0 ? l : r, out = s * w;
        band(s0, s1, out, 0, out, DECK + 0.1, [-s, 0], 0xbab09a, STONE), band(s0, s1, out, DECK + 0.1, out + s * 0.3, DECK + 0.1, [0, 1], 0xd8d3c6, GRANITE), band(s0, s1, out + s * 0.3, foot(out), out + s * 0.3, DECK + 0.1, [s, 0], 0xc9bfa8, STONE);
        const pts = [[], []];
        every(s0, s1, step, (F, y) => [0.5, 1.1].forEach((h, i) => pts[i].push(F.at(0, out + s * 0.15, y + DECK + 0.1 + h))));
        for (const p of pts) B.pipe(p, 0.03, D.frame, IRON, 4);
        every(s0, s1, 2, (F, y) => B.pipe([F.at(0, out + s * 0.15, y + DECK), F.at(0, out + s * 0.15, y + DECK + 1.2)], 0.03, D.frame, IRON, 4));
        every(s0 + 14, s1 - 14, 40, (F, y) => { B.box(F, -1.7, 1.7, out + s * 0.32 - 0.04, out + s * 0.32 + 0.04, y + DECK - 1.32, y + DECK + 0.02, D.frame, IRON, { skip: '' }); board(F, 0, out + s * 0.38, y + DECK - 1.28, s, 3.3); });
        door((s0 + s1) / 2, s, w);
      }
      band(s0, s1, -e, DECK, e, DECK, [0, 1], 0xc4beb2, GRANITE);
      every(roofs[0] + 1, roofs[1] - 1, 7.5, (F, y, at, k) => {
        B.pipe([F.at(0, 0, y + DECK), F.at(0, 0, y + DECK + ROOF - 0.3)], 0.14, D.frame, IRON, 8);
        for (const s of [-1, 1]) B.pipe([F.at(0, 0, y + DECK + ROOF - 1.1), F.at(0, s * 3, y + DECK + ROOF + 0.05)], 0.05, D.frame, IRON, 4);
        if (k % 3 === 1) for (const s of [-1, 1]) board(F, 0, s * 0.2, y + DECK + 1.9, s, 2);
      });
    }
    // the ends
    for (const [s, d] of [[s0, 1], [s1, -1]]) {
      const F = C.frame(s), y = Y(s), n = 16, V = (i) => -l - 0.3 + ((l + r + 0.6) * i) / n, dir = F.dir(d, 0), col = o.look === 'iron' ? 0xcdbb91 : 0xc9c5ba;
      for (let i = 0; i < n; i++) {
        const a = V(i), b = V(i + 1), m = (a + b) / 2, up = (v) => (high ? y + DECK + 1.1 : ground(F, v) + 1.05);
        if (high) { for (const q of [-1, 1]) B.quad(F.at(0, a, foot(a)(F, y, s)), F.at(0, b, foot(b)(F, y, s)), F.at(0, b, up(b)), F.at(0, a, up(a)), F.dir(q, 0), 0xc9bfa8, STONE, [[a, 0], [b, 0], [b, 5], [a, 5]]); continue; }
        // a tunnel mouth: round in the old station, square in the others
        const mouth = (v) => (Math.abs(v) > EDGE ? DECK : o.look === 'iron' ? 1.8 + 2 * Math.sqrt(Math.max(0, 1 - (v / EDGE) ** 2)) : Math.min(3.72, -o.up - 0.15));
        const open = Math.abs(m) < EDGE, ha = open ? mouth(Math.max(-EDGE, Math.min(EDGE, a))) : DECK, hb = open ? mouth(Math.max(-EDGE, Math.min(EDGE, b))) : DECK;
        B.quad(F.at(0, a, y + ha), F.at(0, b, y + hb), F.at(0, b, up(b)), F.at(0, a, up(a)), dir, col, STONE, [[a, ha], [b, hb], [b, 5], [a, 5]]);
        B.quad(F.at(-d * 0.3, a, ground(F, a) - 0.5), F.at(-d * 0.3, b, ground(F, b) - 0.5), F.at(-d * 0.3, b, up(b)), F.at(-d * 0.3, a, up(a)), F.dir(-d, 0), D.house, STONE, [[a, 0], [b, 0], [b, 1.5], [a, 1.5]]);
        B.quad(F.at(-d * 0.3, a, up(a)), F.at(-d * 0.3, b, up(b)), F.at(0, b, up(b)), F.at(0, a, up(a)), [0, 1, 0], 0xd8d3c6, GRANITE, [[a, 0], [b, 0], [b, 0.3], [a, 0.3]]);
        if (open) {
          B.quad(F.at(d * 0.02, a, y), F.at(d * 0.02, b, y), F.at(d * 0.02, b, y + hb), F.at(d * 0.02, a, y + ha), dir, 0x0b0b0c);
          if (o.look === 'iron') B.quad(F.at(d * 0.03, a, y + ha - 0.02), F.at(d * 0.03, b, y + hb - 0.02), F.at(d * 0.03, b * 1.07, y + hb + 0.38), F.at(d * 0.03, a * 1.07, y + ha + 0.38), dir, 0xe9dcb8, STONE, [[i, 0], [i + 1, 0], [i + 1, 0.4], [i, 0.4]]);
        }
      }
    }
  }
  if (high) for (const [s0, s1, l, r] of parts) {
    const stops = [s0, ...o.runs.flatMap((q) => [C.cum[q[0]], C.cum[q[1]]]), s1];
    for (let k = 0; k < stops.length; k += 2) if (stops[k + 1] - stops[k] > 0.5) band(stops[k], stops[k + 1], -l - 0.3, BEAM, r + 0.3, BEAM, [0, -1], 0x8f8b82, GRANITE); // from below
    for (const e of stops.slice(1, -1)) { const F = C.frame(e), y = Y(e); for (const q of [-1, 1]) B.quad(F.at(0, -l - 0.3, ground(F, -l) - 0.5), F.at(0, r + 0.3, ground(F, r) - 0.5), F.at(0, r + 0.3, y + BEAM), F.at(0, -l - 0.3, y + BEAM), F.dir(q, 0), 0xc9bfa8, STONE, [[-l, 0], [r, 0], [r, 4], [-l, 4]]); }
  }
  for (const flat of o.hall) hall(flat);
  if (o.towers.length) towers();

  /** A little house on the edge of the cutting: in from the street, down to the platform. */
  function house(at, s, w) {
    const F = C.frame(at), g = Math.max(ground(F, s * w), ground(F, s * (w + 0.6))), a = s * (w - 2.9), b = s * (w + 0.6), [v0, v1] = [Math.min(a, b), Math.max(a, b)], L = 3.9, h = o.look === 'iron' ? 3.7 : 3.4, y = Y(at) + DECK;
    B.box(F, -L, L, v0, v1, g - 0.45, g + 0.12, 0xa9a499, GRANITE, { skip: '' });
    B.box(F, -L, L, v0, v1, g + 0.12, g + h, D.house, o.look === 'iron' ? STONE : PLAIN);
    for (const u of [-L + 0.3, L - 0.3]) B.box(F, u - 0.2, u + 0.2, a + s * 0.1 - 0.2, a + s * 0.1 + 0.2, y, g - 0.4, 0xa9a499, GRANITE);
    const out = b + s * 0.02, pane = (u0, u1, h0, h1, col, glow, off = 0) => B.quad(F.at(u0, out + s * off, g + h0), F.at(u1, out + s * off, g + h0), F.at(u1, out + s * off, g + h1), F.at(u0, out + s * off, g + h1), F.dir(0, s), col, PLAIN, null, glow);
    if (o.look === 'iron') {
      pavilion(F, -L, L, v0, v1, g, h, [s]);
    } else {
      pane(-L + 0.4, L - 0.4, 0.12, 2.45, 0x2b3a40, 0.5);
      for (let k = 0; k <= 6; k++) { const u = -L + 0.4 + ((2 * L - 0.8) * k) / 6; B.box(F, u - 0.04, u + 0.04, Math.min(b, b + s * 0.08), Math.max(b, b + s * 0.08), g + 0.12, g + 2.45, D.frame, IRON); }
      B.box(F, -L - 0.5, L + 0.5, Math.min(a, b + s * 1.1), Math.max(a, b + s * 1.1), g + h, g + h + 0.28, D.trim, IRON, { skip: '' });
      B.quad(F.at(-L, b + s * 0.4, g + h - 0.01), F.at(L, b + s * 0.4, g + h - 0.01), F.at(L, b + s * 0.7, g + h - 0.01), F.at(-L, b + s * 0.7, g + h - 0.01), [0, -1, 0], 0xfff3dc, PLAIN, null, 1.4);
      board(F, 0, b + s * 0.05, g + 2.5, s, 2.3);
    }
    B.box(F, L - 0.9, L - 0.1, b - 0.0 + (s > 0 ? 0.02 : -0.06), b + (s > 0 ? 0.06 : -0.02), g + 1.1, g + 1.9, 0xffffff, PLAIN);
  }
  /** Kallithea: two concrete towers with the lifts behind green glass, and a passage of black steel between them, over the tracks. */
  function towers() {
    const all = o.towers.map(([x, z, a]) => new Frame(x, z, a, ox, oz)), F = C.frame(C.len / 2), [, , l, r] = parts[0], g = Math.max(ground(F, -l), ground(F, r)), f = g + 3.5, top = f + 3.1, black = 0x2a2d30;
    const [v0, v1] = [-l - 0.6, r + 0.6], L = 4.2;
    B.box(F, -L, L, v0, v1, f - 0.55, f, black, IRON, { skip: '' }), B.box(F, -L, L, v0, v1, f, f + 0.03, 0xb9b4aa, GRANITE);
    for (const v of [v0 + 0.4, v1 - 0.4]) for (const u of [-L + 0.6, L - 0.6]) B.box(F, u - 0.35, u + 0.35, v - 0.35, v + 0.35, g - 0.5, f - 0.5, 0xd2cec4, GRANITE);
    for (const s of [-1, 1]) {
      const u = s * L, n = Math.round((v1 - v0) / 3);
      B.pipe([F.at(u, v0, f + 1.1), F.at(u, v1, f + 1.1)], 0.04, black, IRON, 4);
      for (let k = 0; k <= n; k++) { const v = v0 + ((v1 - v0) * k) / n; B.box(F, u - 0.08, u + 0.08, v - 0.08, v + 0.08, f, top + (s > 0 ? 0.7 : 0), black, IRON); if (k < n) B.pipe([F.at(u, v, k % 2 ? f + 0.1 : top - 0.1), F.at(u, v + (v1 - v0) / n, k % 2 ? top - 0.1 : f + 0.1)], 0.045, black, IRON, 4); }
      for (let v = v0; v < v1; v += SMALL ? 0.9 : 0.3) B.pipe([F.at(u, v, f), F.at(u, v, f + 1.1)], 0.012, black, IRON, 3);
    }
    const up = F.dir(-0.08, 0), roof = [[-L - 0.9, v0 - 1.6], [L + 0.9, v0 - 1.6], [L + 0.9, v1 + 1.6], [-L - 0.9, v1 + 1.6]], at = (h) => roof.map(([u, v]) => F.at(u, v, top + h + (u > 0 ? 0.75 : -0.05)));
    B.quad(...at(0.3), [up[0], 0.99, up[2]], 0x4a4f52, IRON), B.quad(...at(0.02), [0, -1, 0], 0x9a988f);
    at(0.02).forEach((p, i) => { const q = at(0.02)[(i + 1) % 4], P = at(0.3), d = [q[2] - p[2], 0, p[0] - q[0]], k = Math.hypot(d[0], d[2]); B.quad(p, q, P[(i + 1) % 4], P[i], d.map((x) => (-x / k) * 1), black, IRON), B.quad(p, q, P[(i + 1) % 4], P[i], d.map((x) => x / k), black, IRON); });
    B.quad(F.at(-0.2, v0, top - 0.12), F.at(0.2, v0, top - 0.12), F.at(0.2, v1, top - 0.12), F.at(-0.2, v1, top - 0.12), [0, -1, 0], 0xfff3dc, PLAIN, null, 1.5);
    for (const T of all) {
      const y = H(T.x, T.z) + kerb(T.x, T.z), R = 1.6;
      B.box(T, -R, R, -R, R, y - 0.5, top + 0.4, 0xd2cec4, GRANITE), B.box(T, -R - 0.12, R + 0.12, -R - 0.12, R + 0.12, top + 0.4, top + 2.2, 0x6f665c, PLAIN, { skip: '' });
      for (const u of [-1, 1]) B.box(T, u > 0 ? R : -R - 0.05, u > 0 ? R + 0.05 : -R, -0.85, 0.85, y + 0.8, top - 0.2, 0x2f6d68, PLAIN, { light: 0.6 });
      B.box(T, -0.6, 0.6, R, R + 0.04, y, y + 2.3, 0x8e9496, STEEL), board(T, 0, R + 0.05, y + 2.6, 1, 2.6);
    }
  }
  /** The dress of the old stone houses at Thissio: arched doors, a tiled roof, the name over the middle. */
  function pavilion(F, u0, u1, v0, v1, g, h, sides) {
    const R = 0.8, white = 0xf3ead0, n = Math.max(1, Math.floor((u1 - u0 - 0.8) / 2.4)), mid = (u0 + u1) / 2;
    for (const s of sides) {
      const v = (s > 0 ? v1 : v0) + s * 0.02;
      for (let i = 0; i < n; i++) {
        const u = mid + (i - (n - 1) / 2) * 2.4, pane = (w, h0, h1, off, col, glow) => B.quad(F.at(u - w, v + s * off, g + h0), F.at(u + w, v + s * off, g + h0), F.at(u + w, v + s * off, g + h1), F.at(u - w, v + s * off, g + h1), F.dir(0, s), col, PLAIN, null, glow);
        pane(R + 0.18, 0.12, 2, 0, white, 0), pane(R, 0.12, 2, 0.02, 0x24402f, 0.12), pane(0.03, 0.12, 2, 0.03, 0x15271d, 0);
        for (let k = 0; k < 8; k++) for (const [r, col, off, glow] of [[R + 0.18, white, 0, 0], [R, 0x3a4a44, 0.02, 0.9]]) {
          const p = (j) => F.at(u + Math.cos((j / 8) * Math.PI) * r, v + s * off, g + 2 + Math.sin((j / 8) * Math.PI) * r), c = F.at(u, v + s * off, g + 2);
          B.quad(c, p(k), p(k + 1), c, F.dir(0, s), col, PLAIN, null, glow);
        }
      }
      board(F, mid, v + s * 0.05, g + h - 0.76, s, 1.9);
    }
    B.box(F, u0 - 0.25, u1 + 0.25, v0 - 0.25, v1 + 0.25, g + h, g + h + 0.22, white, PLAIN, { skip: '' });
    const e = 0.4, half = (v1 - v0) / 2 + e, m = (v0 + v1) / 2, lo = g + h + 0.22, hi = lo + half * 0.5, E = [[u0 - e, v0 - e], [u1 + e, v0 - e], [u1 + e, v1 + e], [u0 - e, v1 + e]].map(([u, v]) => F.at(u, v, lo)), p = F.at(Math.min(mid, u0 - e + half), m, hi), q = F.at(Math.max(mid, u1 + e - half), m, hi), up = (d) => [d[0] * 0.447, 0.894, d[2] * 0.447];
    for (const [a, b, c, d, n] of [[E[0], E[1], q, p, F.dir(0, -1)], [E[2], E[3], p, q, F.dir(0, 1)], [E[1], E[2], q, q, F.dir(1, 0)], [E[3], E[0], p, p, F.dir(-1, 0)]]) B.quad(a, b, c, d, up(n), 0xa8583a, CLAY, [[0, 0], [8, 0], [6, 2.6], [2, 2.6]]);
  }
  /** The way in at the foot of the wall. */
  function door(at, s, w) {
    const F = C.frame(at), v = s * (w + 0.3), g = ground(F, v), q = v + s * 0.03, y = Y(at);
    B.quad(F.at(-1.9, q, g), F.at(1.9, q, g), F.at(1.9, q, g + 2.7), F.at(-1.9, q, g + 2.7), F.dir(0, s), 0x20282c, PLAIN, null, 0.35);
    for (const u of [-1.95, -0.65, 0.65, 1.95]) B.box(F, u - 0.06, u + 0.06, Math.min(q, q + s * 0.08), Math.max(q, q + s * 0.08), g, g + 2.7, D.frame, IRON);
    B.box(F, -2.6, 2.6, Math.min(v, v + s * 1.1), Math.max(v, v + s * 1.1), g + 2.75, g + 2.95, D.frame, IRON, { skip: '' });
    if (y - g > 3.4) board(F, 0, v + s * 0.05, g + 3.05, s, 2.6);
  }
  /** Halls beside the tracks: the long front under one flat arch, all glass between green steel (Attiki). */
  function hall(flat) {
    const ring = flat.reduce((a, v, i) => (i % 2 ? a.at(-1).push(v) : a.push([v]), a), []);
    let best = 0, a = null, b = null;
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > best) (best = d), (a = p), (b = q); });
    const way = Math.atan2(b[1] - a[1], b[0] - a[0]), c = [0, 1].map((k) => ring.reduce((t, p) => t + p[k], 0) / ring.length), F = new Frame(c[0], c[1], way, ox, oz), rel = ring.map((p) => { const x = p[0] - c[0], z = p[1] - c[1]; return [x * Math.cos(way) + z * Math.sin(way), -x * Math.sin(way) + z * Math.cos(way)]; });
    const [u0, u1, v0, v1] = [Math.min(...rel.map((p) => p[0])), Math.max(...rel.map((p) => p[0])), Math.min(...rel.map((p) => p[1])), Math.max(...rel.map((p) => p[1]))], g = Math.min(...ring.map((p) => H(...p) + kerb(...p))), n = Math.round((u1 - u0) / 2.6);
    if (o.look === 'iron') {
      const top = Math.max(...ring.map((p) => H(...p) + kerb(...p)));
      B.box(F, u0 - 0.15, u1 + 0.15, v0 - 0.15, v1 + 0.15, g - 0.4, top + 0.14, 0xa9a499, STONE), B.box(F, u0, u1, v0, v1, top, top + 4.6, D.house, STONE);
      return pavilion(F, u0, u1, v0, v1, top, 4.6, [-1, 1]);
    }
    const rise = o.look === 'arch' ? Math.min(4.6, (u1 - u0) * 0.15) : 0, top = (u) => g + (rise ? 3.4 : 4.3) + rise * (1 - ((2 * (u - u0)) / (u1 - u0) - 1) ** 2);
    for (let k = 0; k < n; k++) {
      const p = u0 + ((u1 - u0) * k) / n, q = u0 + ((u1 - u0) * (k + 1)) / n, sl = (top(q) - top(p)) / (q - p), d = F.dir(-sl, 0), l = Math.hypot(1, sl), up = [d[0] / l, 1 / l, d[2] / l];
      B.quad(F.at(p, v0 - 1.4, top(p) + 0.35), F.at(q, v0 - 1.4, top(q) + 0.35), F.at(q, v1 + 1.4, top(q) + 0.35), F.at(p, v1 + 1.4, top(p) + 0.35), up, D.roof, IRON), B.quad(F.at(p, v0 - 1.4, top(p) + 0.1), F.at(q, v0 - 1.4, top(q) + 0.1), F.at(q, v1 + 1.4, top(q) + 0.1), F.at(p, v1 + 1.4, top(p) + 0.1), up.map((v) => -v), 0xb7c2bd);
      for (const [v, s] of [[v0, -1], [v1, 1]]) {
        const e = v + s * 1.42;
        B.quad(F.at(p, e, top(p) - 0.05), F.at(q, e, top(q) - 0.05), F.at(q, e, top(q) + 0.42), F.at(p, e, top(p) + 0.42), F.dir(0, s), D.frame, IRON); // the green edge of the roof
        const low = rise && (k % 7 === 1 || k % 7 === 2), quad = (h0, h1, col, glow, off = 0) => B.quad(F.at(p, v + s * off, g + h0), F.at(q, v + s * off, g + h0), F.at(q, v + s * off, h1 === null ? top(q) : g + h1), F.at(p, v + s * off, h1 === null ? top(p) : g + h1), F.dir(0, s), col, PLAIN, null, glow);
        quad(0, 2.9, low ? 0xd98a2b : 0x4a5a5e, low ? 0.05 : 0.5), quad(2.9, null, 0x5d6c70, 0.45);
        if (low) quad(1.25, 1.45, 0x9a2c22, 0, 0.02);
        B.box(F, p - 0.07, p + 0.07, Math.min(v, v + s * 0.16), Math.max(v, v + s * 0.16), g, top(p), D.frame, IRON);
        for (const h of [2.75, 4.2, 5.6]) if (g + h + 0.3 < Math.min(top(p), top(q))) B.box(F, p, q, Math.min(v, v + s * 0.12), Math.max(v, v + s * 0.12), g + h, g + h + (h < 3 ? 0.35 : 0.08), D.frame, IRON);
        if (!SMALL) B.pipe([F.at(p, v, top(p) - 0.5), F.at(p, e, top(p) + 0.02)], 0.05, D.frame, IRON, 4);
      }
    }
    for (const [u, s] of [[u0, -1], [u1, 1]]) B.quad(F.at(u, v0, g), F.at(u, v1, g), F.at(u, v1, top(u) + 0.1), F.at(u, v0, top(u) + 0.1), F.dir(s, 0), rise ? 0xd98a2b : D.house, PLAIN);
    for (const [v, s] of [[v0, -1], [v1, 1]]) board(F, (u0 + u1) / 2, v + s * 0.2, g + (rise ? 3.15 : 2.95), s, 3.2);
  }
}

