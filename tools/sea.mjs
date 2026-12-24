// The sea, or a lake, for a city that has one: where it begins, how high the land stands there, and the quay between the two.
//   public/map-<city>/sea.json   outlines of the water, for src/world/sea.js; with TOWN.beach { water, quay }: the outlines, and the lines that have a wall
// OpenStreetMap draws the coast as a line with the land on its left, and a lake as an area with its islands cut out. Piers, promenades and houses that reach over it are land as well.
// A town on a wide river has the same: its water is what the map calls by the name in TOWN.water, and a street that crosses it is land, which makes the bridge.
import ClipperLib from 'clipper-lib';
import * as G from './geo.mjs';
import { TOWN } from './towns.mjs';
import { overhead } from './decks.mjs';

export const QUAY = 1.3; // metres: how far above the water the land is at least
const SLOPE = 0.07, UNDER = 34, UP = 26; // a beach: how steep it is, how far its sand goes on under water, how far in the water lies under it
const DEEP = -4, NEAR = 45; // the bottom, and how far out from the land its height still counts: the ground is drawn right up to the edge
const SC = 100, NZ = ClipperLib.PolyFillType.pftNonZero, { etOpenRound, etClosedPolygon } = ClipperLib.EndType;
const toC = (pts) => pts.map((p) => ({ X: Math.round(p[0] * SC), Y: Math.round(p[1] * SC) }));
const turned = (r) => (ClipperLib.Clipper.Area(r) > 0 ? r : r.slice().reverse());
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
function op(type, subj, clip) {
  const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths();
  c.AddPaths(subj, ClipperLib.PolyType.ptSubject, true);
  if (clip.length) c.AddPaths(clip, ClipperLib.PolyType.ptClip, true);
  c.Execute(ClipperLib.ClipType[type], out, NZ, NZ);
  return out;
}
function offset(paths, d, end) {
  const co = new ClipperLib.ClipperOffset(2, 12), out = new ClipperLib.Paths();
  co.AddPaths(paths, ClipperLib.JoinType.jtMiter, end);
  co.Execute(out, d * SC);
  return out;
}

/** The lines of the coast, the area of the sea before them, and the islands in it, which are rings of their own. */
function gulf({ els, P, log }) {
  const lines = [...els.values()].filter((e) => e.type === 'way' && e.tags?.natural === 'coastline' && e.geometry).map((e) => e.geometry.map(P));
  if (!lines.length || !TOWN.sea) return null;
  // one line out of all of them, from one end of the map to the other
  const whole = () => {
    const c = lines.splice(lines.findIndex((l) => !lines.some((o) => same(o.at(-1), l[0]))), 1)[0].slice();
    for (let k; (k = lines.findIndex((l) => same(l[0], c.at(-1)))) >= 0; ) c.push(...lines.splice(k, 1)[0].slice(1));
    return c;
  };
  const coast = whole();
  // a strait has two shores: TOWN.strait says for each of them, in the order in which one goes round the water, a place it passes and the way from its end to the next one
  const steps = [[coast, TOWN.sea]];
  if (TOWN.strait) {
    const all = [coast];
    while (lines.some((l) => !lines.some((o) => same(o.at(-1), l[0])))) all.push(whole());
    steps.length = 0;
    for (const { by, then } of TOWN.strait) {
      const far = (c) => Math.min(...c.map((p) => Math.hypot(p[0] - by[0], p[1] - by[1])));
      steps.push([all.reduce((a, b) => (far(b) < far(a) ? b : a)), then]);
    }
  }
  const islands = lines.filter((l) => l.length > 3 && same(l[0], l.at(-1)));
  if (lines.length > islands.length) log('coast: pieces left over', lines.length - islands.length);
  return { coasts: steps.map(([c]) => c), world: [turned(toC(steps.flatMap(([c, then]) => [...c, ...then])))], islands: islands.map((l) => turned(toC(l.slice(0, -1)))) };
}
/** The same for a lake, by its name in the map: its shore, and the shores of its islands. */
function lake({ els, P, stitch }) {
  const e = [...els.values()].find((e) => e.type === 'relation' && e.tags?.natural === 'water' && e.tags.name === TOWN.lake);
  if (!e) return null;
  const rings = (role) => stitch(e.members.filter((m) => m.type === 'way' && m.geometry?.length > 1 && (m.role === 'inner') === role).map((m) => m.geometry)), outer = rings(false), inner = rings(true);
  return { coasts: [...outer, ...inner].map((r) => [...r, r[0]]), world: op('ctDifference', outer.map((r) => turned(toC(r))), inner.map((r) => turned(toC(r)))) };
}

/** Nothing for a city without water. Otherwise `at(x, z)`: is there water; `part(x0, z0, x1, z1)`: the water in a square, as clipper paths in cm of the world. */
export function shore({ els, P, stitch, log }) {
  if (TOWN.water) return river({ els, P, log });
  const found = TOWN.lake ? lake({ els, P, stitch }) : gulf({ els, P, log });
  if (!found) return null;
  const { coasts, world, islands } = found;

  // most of a city is nowhere near its sea
  const near = new G.Hash(60);
  for (const coast of coasts) for (let k = 1; k < coast.length; k++) { const [a, b] = [coast[k - 1], coast[k]]; near.insert(Math.min(a[0], b[0]) - 40, Math.min(a[1], b[1]) - 40, Math.max(a[0], b[0]) + 40, Math.max(a[1], b[1]) + 40, k); }
  const matters = (pts) => pts.some(([x, z]) => near.query(x, z, x, z).size || ClipperLib.Clipper.PointInPolygon({ X: Math.round(x * SC), Y: Math.round(z * SC) }, world[0]));
  return basin({ world, islands, matters, els, P, log, settle: beach });
}

/** The water of a river that runs through the town. */
function river({ els, P, log }) {
  const X1 = G.X0 + G.NCX * G.CHUNK, Z1 = G.Z0 + G.NCZ * G.CHUNK, map = [[G.X0 - 60, G.Z0 - 60], [X1 + 60, G.Z0 - 60], [X1 + 60, Z1 + 60], [G.X0 - 60, Z1 + 60]];
  const beds = [...els.values()].filter((e) => e.type === 'way' && e.tags?.natural === 'water' && e.tags.name === TOWN.water && e.geometry?.length > 3).map((e) => turned(toC(e.geometry.map(P))));
  if (!beds.length) return null;
  const world = op('ctIntersection', op('ctUnion', beds, []), [turned(toC(map))]), near = new G.Hash(60);
  for (const r of world) r.forEach((p, i) => { const q = r[(i + 1) % r.length], [x0, x1, z0, z1] = [Math.min(p.X, q.X), Math.max(p.X, q.X), Math.min(p.Y, q.Y), Math.max(p.Y, q.Y)].map((v) => v / SC); near.insert(x0 - 40, z0 - 40, x1 + 40, z1 + 40, 1); });
  const streets = new G.Hash(60);
  for (const e of els.values()) if (e.type === 'way' && e.tags?.highway && e.geometry && !/^(footway|path|steps|cycleway|track|pedestrian)$/.test(e.tags.highway)) {
    const g = e.geometry.map(P);
    for (let k = 1; k < g.length; k++) { const [a, b] = [g[k - 1], g[k]]; streets.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a, b]); }
  }
  return basin({ world, matters: (pts) => pts.some(([x, z]) => near.query(x, z, x, z).size) || pts.some((p, i) => i && crosses(pts[i - 1], p, near)), els, P, log, settle: (heights, { rings, wet }) => banks(heights, rings, wet, streets) });
}
const crosses = (a, b, near) => { for (let k = 1, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20); k < n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; if (near.query(x, z, x, z).size) return true; } return false; };
const apart = (x, z, [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); };
/** The ground goes down to a river, but not where a street runs beside it or over it. */
function banks(heights, rings, wet, streets) {
  const REACH = 75, edge = new G.Hash(60);
  for (const r of rings) r.forEach((a, i) => { const b = r[(i + 1) % r.length]; edge.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a, b]); });
  const from = (hash, x, z, R) => { let d = R; for (const s of hash.query(x - R, z - R, x + R, z + R)) d = Math.min(d, apart(x, z, s)); return d; };
  for (let j = 0, k = 0; j < G.HNZ; j++) for (let i = 0; i < G.HNX; i++, k++) {
    const x = G.X0 + i * G.CELL, z = G.Z0 + j * G.CELL, far = wet[k] ? 0 : from(edge, x, z, REACH);
    heights[k] = Math.max(QUAY, heights[k]);
    if (far >= REACH) continue;
    const t = Math.max(0, Math.min(1, (from(streets, x, z, 60) - 20) / 26)), low = 0.8 + Math.max(0, far - 14) * 0.13;
    heights[k] += (Math.min(heights[k], low) - heights[k]) * t * t * (3 - 2 * t);
  }
}

/** What is left of `world` once everything built over it is taken off. matters: whether a line comes anywhere near it. settle: gives the land its shape. */
function basin({ world, islands = [], matters, els, P, log, settle }) {
  const land = [...islands];
  for (const e of els.values()) {
    const t = e.tags || {}, pts = e.type === 'way' && e.geometry && (t.building || t.highway || t.man_made) && e.geometry.map(P);
    if (!pts || pts.length < 2 || !matters(pts)) continue;
    const ring = same(pts[0], pts.at(-1)) && pts.length > 3 ? turned(toC(pts.slice(0, -1))) : null;
    if (/^(pier|quay)$/.test(t.man_made)) land.push(...(ring ? [ring] : offset([toC(pts)], 2.2, etOpenRound)));
    else if (/^(breakwater|groyne)$/.test(t.man_made)) land.push(...(ring ? [ring] : offset([toC(pts)], 5, etOpenRound)));
    else if (t.building && ring) land.push(...offset([ring], 1.5, etClosedPolygon));
    else if (t.highway && !t.tunnel && !(t.layer < 0) && !overhead(t)) land.push(...(t.area === 'yes' && ring ? [ring] : offset([toC(pts)], /^(footway|path|steps|cycleway)$/.test(t.highway) ? 2 : 6, etOpenRound)));
  }
  // slivers between a line and its pier go, and so do puddles
  const all = offset(offset(op('ctDifference', world, land), -0.8, etClosedPolygon), 0.8, etClosedPolygon);
  const water = ClipperLib.Clipper.CleanPolygons(all, 12).filter((r) => r.length > 2 && Math.abs(ClipperLib.Clipper.Area(r)) > 500 * SC * SC), rings = water.map((r) => r.map((p) => [p.X / SC, p.Y / SC]));
  const rows = new Map();
  for (const r of rings) r.forEach((a, i) => { const b = r[(i + 1) % r.length]; for (let k = Math.floor(Math.min(a[1], b[1]) / 25); k <= Math.floor(Math.max(a[1], b[1]) / 25); k++) rows.has(k) ? rows.get(k).push([a, b]) : rows.set(k, [[a, b]]); });
  const at = (x, z) => { let odd = false; for (const [a, b] of rows.get(Math.floor(z / 25)) || []) if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd; return odd; };

  // Beaches slope into the water. Their sand goes on below it, and the water a little way in below the sand, so that they meet where the sand is as high as the sea
  const sand = TOWN.beach ? [...els.values()].filter((e) => e.type === 'way' && e.tags?.natural === 'beach' && e.geometry?.length > 3).map((e) => turned(toC(e.geometry.map(P).slice(0, -1)))) : [];
  const shallow = sand.length ? op('ctIntersection', offset(sand, UNDER, etClosedPolygon), water) : [], cutout = sand.length ? op('ctDifference', water, shallow) : water;
  const drawn = sand.length ? op('ctUnion', water, op('ctIntersection', offset(water, UP, etClosedPolygon), offset(sand, 4, etClosedPolygon))) : water;
  const metres = (list) => list.map((r) => r.map((p) => [p.X / SC, p.Y / SC])), onSand = (x, z, r = 4) => sand.length > 0 && wide(r).some((s) => ClipperLib.Clipper.PointInPolygon({ X: Math.round(x * SC), Y: Math.round(z * SC) }, s));
  const widened = new Map(), wide = (r) => widened.get(r) || (widened.set(r, offset(sand, r, etClosedPolygon)), widened.get(r));
  /** Metres from the shore of a beach, less than nothing in the water, or nothing where no beach is near. */
  const strand = (x, z) => {
    if (!onSand(x, z, UNDER + 20)) return null;
    let d = 1e9;
    for (const r of rings) r.forEach((a, i) => {
      const b = r[(i + 1) % r.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))), q = [a[0] + u * t, a[1] + v * t];
      if (onSand(...q)) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z));
    });
    return d < 80 ? (at(x, z) ? -d : d) : null;
  };

  const wet = new Uint8Array(G.HNX * G.HNZ), dry = new Float32Array(wet.length);
  for (let j = 0, k = 0; j < G.HNZ; j++) for (let i = 0; i < G.HNX; i++, k++) (wet[k] = at(G.X0 + i * G.CELL, G.Z0 + j * G.CELL)), (dry[k] = 1 - wet[k]);
  const X1 = G.X0 + G.NCX * G.CHUNK, Z1 = G.Z0 + G.NCZ * G.CHUNK, quay = [];
  for (const r of rings) r.forEach((a, i) => {
    const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 10)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < n; k++) { const [q, s] = [p(k / n), p((k + 1) / n)]; if ([q, s].every(([x, z]) => x > G.X0 && x < X1 && z > G.Z0 && z < Z1)) quay.push([...q, ...s, 1, 2]); }
  });
  log('sea', rings.length, 'outlines,', rings.reduce((n, r) => n + r.length, 0), 'corners,', quay.length, 'pieces of quay,', (wet.reduce((a, b) => a + b, 0) * G.CELL ** 2 / 1e6).toFixed(1), 'km2 on the map');
  return {
    at, wet, quay,
    beaches: metres([...sand, ...shallow]),
    file: () => {
      const dm = (r) => r.flatMap((p) => p.map((v) => Math.round(v * 10)));
      if (!sand.length) return rings.map(dm);
      // the wall along the water, in pieces, wherever there is no beach
      const lines = [];
      for (const r of rings) r.forEach((a, i) => {
        const b = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        for (let k = 0; k < n; k++) if (!onSand(...p((k + 0.5) / n))) lines.push([p(k / n), p((k + 1) / n)]);
      });
      return { water: metres(drawn).map(dm), quay: lines.map(dm) };
    },
    part: (x0, z0, x1, z1) => op('ctIntersection', cutout, [turned(toC([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]))]),
    /** Blurs heights without letting the sea pull the shore down. */
    blur: (blur) => (src, sigma) => { const a = blur(src.map((v, k) => v * dry[k]), sigma), b = blur(dry, sigma); return a.map((v, k) => (b[k] > 1e-4 ? v / b[k] : 0)); },
    settle: (heights) => settle(heights, { rings, wet, strand: sand.length ? strand : null }),
  };
}
/** The bottom of the sea, and a shore that rises from the quay no faster than a front does: trees and towers along it lift the data.
 *  Where a hill stands right at the water TOWN.rise(x, z, metres from the water, what a front would have) says how high the land may be. */
function beach(heights, { wet, strand }) {
  // metres to the nearest point that is on the other side of the coast
  const far = new Float32Array(heights.length).fill(1e9), D = Math.SQRT2 * G.CELL, S = G.CELL;
  const look = (i, j, u, v, d) => {
    if (i + u < 0 || i + u >= G.HNX || j + v < 0 || j + v >= G.HNZ) return;
    const k = j * G.HNX + i, q = (j + v) * G.HNX + i + u;
    far[k] = Math.min(far[k], wet[q] !== wet[k] ? d : far[q] + d);
  };
  for (let j = 0; j < G.HNZ; j++) for (let i = 0; i < G.HNX; i++) look(i, j, -1, 0, S), look(i, j, 0, -1, S), look(i, j, -1, -1, D), look(i, j, 1, -1, D);
  for (let j = G.HNZ - 1; j >= 0; j--) for (let i = G.HNX - 1; i >= 0; i--) look(i, j, 1, 0, S), look(i, j, 0, 1, S), look(i, j, 1, 1, D), look(i, j, -1, 1, D);
  heights.forEach((h, k) => {
    const d = far[k], x = G.X0 + (k % G.HNX) * G.CELL, z = G.Z0 + Math.floor(k / G.HNX) * G.CELL, front = QUAY + 0.2 + Math.max(0, d - 40) * 0.04 + Math.max(0, d - 250) * 0.06;
    heights[k] = wet[k] ? (d <= NEAR ? QUAY : DEEP) : Math.max(QUAY, Math.min(h, TOWN.rise?.(x, z, d, front) ?? front));
    const s = strand && d < 90 ? strand(x, z) : null;
    if (s !== null && s < 60) heights[k] = s < 0 ? Math.max(-2.4, s * SLOPE) : Math.min(heights[k], s * SLOPE);
  });
  TOWN.shore?.(heights, wet);
}
