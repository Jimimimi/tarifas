// The sea, for a city that has one: where it begins, how high the land stands there, and the quay between the two.
//   public/map-<city>/sea.json   outlines of the water, for src/world/sea.js
// OpenStreetMap draws the coast as a line with the land on its left. Piers, promenades and houses that reach over it are land as well.
import ClipperLib from 'clipper-lib';
import * as G from './geo.mjs';
import { TOWN } from './towns.mjs';
import { overhead } from './decks.mjs';

export const QUAY = 1.3; // metres: how far above the water the land is at least
const DEEP = -4, NEAR = 45; // the bottom, and how far out from the land its height still counts: the ground is drawn right up to the edge
const SC = 100, NZ = ClipperLib.PolyFillType.pftNonZero, { etOpenRound, etClosedPolygon } = ClipperLib.EndType;
const toC = (pts) => pts.map((p) => ({ X: Math.round(p[0] * SC), Y: Math.round(p[1] * SC) }));
const turned = (r) => (ClipperLib.Clipper.Area(r) > 0 ? r : r.slice().reverse());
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

/** Nothing for a city without a coast. Otherwise `at(x, z)`: is there water; `part(x0, z0, x1, z1)`: the water in a square, as clipper paths in cm of the world. */
export function shore({ els, P, log }) {
  const lines = [...els.values()].filter((e) => e.type === 'way' && e.tags?.natural === 'coastline' && e.geometry).map((e) => e.geometry.map(P));
  if (!lines.length || !TOWN.sea) return null;
  // one line out of all of them, from one end of the map to the other
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
  const whole = () => {
    const c = lines.splice(lines.findIndex((l) => !lines.some((o) => same(o.at(-1), l[0]))), 1)[0].slice();
    for (let k; (k = lines.findIndex((l) => same(l[0], c.at(-1)))) >= 0; ) c.push(...lines.splice(k, 1)[0].slice(1));
    return c;
  };
  let coast = whole();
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
    coast = steps.flatMap(([c]) => c);
  }
  if (lines.length && !TOWN.strait) log('coast: pieces left over', lines.length);

  // most of a city is nowhere near its sea
  const near = new G.Hash(60), world = turned(toC(steps.flatMap(([c, then]) => [...c, ...then])));
  for (const [c] of steps) for (let k = 1; k < c.length; k++) { const [a, b] = [c[k - 1], c[k]]; near.insert(Math.min(a[0], b[0]) - 40, Math.min(a[1], b[1]) - 40, Math.max(a[0], b[0]) + 40, Math.max(a[1], b[1]) + 40, k); }
  const matters = (pts) => pts.some(([x, z]) => near.query(x, z, x, z).size || ClipperLib.Clipper.PointInPolygon({ X: Math.round(x * SC), Y: Math.round(z * SC) }, world));
  const land = [];
  for (const e of els.values()) {
    const t = e.tags || {}, pts = e.type === 'way' && e.geometry && (t.building || t.highway || t.man_made) && e.geometry.map(P);
    if (!pts || pts.length < 2 || !matters(pts)) continue;
    const ring = same(pts[0], pts.at(-1)) && pts.length > 3 ? turned(toC(pts.slice(0, -1))) : null;
    if (/^(pier|quay)$/.test(t.man_made)) land.push(...(ring ? [ring] : offset([toC(pts)], 2.2, etOpenRound)));
    else if (/^(breakwater|groyne)$/.test(t.man_made)) land.push(...(ring ? [ring] : offset([toC(pts)], 5, etOpenRound)));
    else if (t.building && ring) land.push(...offset([ring], 1.5, etClosedPolygon));
    else if (t.highway && !t.tunnel && !(t.layer < 0) && !overhead(t)) land.push(...(t.area === 'yes' && ring ? [ring] : offset([toC(pts)], /^(footway|path|steps|cycleway)$/.test(t.highway) ? 2 : 6, etOpenRound)));
  }
  if (TOWN.strait) for (const l of lines) if (l.length > 3 && same(l[0], l.at(-1))) land.push(turned(toC(l.slice(0, -1)))); // islands
  // slivers between a line and its pier go, and so do puddles
  const all = offset(offset(op('ctDifference', [world], land), -0.8, etClosedPolygon), 0.8, etClosedPolygon);
  const water = ClipperLib.Clipper.CleanPolygons(all, 12).filter((r) => r.length > 2 && Math.abs(ClipperLib.Clipper.Area(r)) > 500 * SC * SC), rings = water.map((r) => r.map((p) => [p.X / SC, p.Y / SC]));
  const rows = new Map();
  for (const r of rings) r.forEach((a, i) => { const b = r[(i + 1) % r.length]; for (let k = Math.floor(Math.min(a[1], b[1]) / 25); k <= Math.floor(Math.max(a[1], b[1]) / 25); k++) rows.has(k) ? rows.get(k).push([a, b]) : rows.set(k, [[a, b]]); });
  const at = (x, z) => { let odd = false; for (const [a, b] of rows.get(Math.floor(z / 25)) || []) if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd; return odd; };

  const wet = new Uint8Array(G.HNX * G.HNZ), dry = new Float32Array(wet.length);
  for (let j = 0, k = 0; j < G.HNZ; j++) for (let i = 0; i < G.HNX; i++, k++) (wet[k] = at(G.X0 + i * G.CELL, G.Z0 + j * G.CELL)), (dry[k] = 1 - wet[k]);
  const X1 = G.X0 + G.NCX * G.CHUNK, Z1 = G.Z0 + G.NCZ * G.CHUNK, quay = [];
  for (const r of rings) r.forEach((a, i) => {
    const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 10)), p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < n; k++) { const [q, s] = [p(k / n), p((k + 1) / n)]; if ([q, s].every(([x, z]) => x > G.X0 && x < X1 && z > G.Z0 && z < Z1)) quay.push([...q, ...s, 1, 2]); }
  });
  log('sea', rings.length, 'outlines,', rings.reduce((n, r) => n + r.length, 0), 'corners,', quay.length, 'pieces of quay,', (wet.reduce((a, b) => a + b, 0) * G.CELL ** 2 / 1e6).toFixed(1), 'km2 on the map');
  return {
    at, wet, quay, rings,
    part: (x0, z0, x1, z1) => op('ctIntersection', water, [turned(toC([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]))]),
    /** Blurs heights without letting the sea pull the shore down. */
    blur: (blur) => (src, sigma) => { const a = blur(src.map((v, k) => v * dry[k]), sigma), b = blur(dry, sigma); return a.map((v, k) => (b[k] > 1e-4 ? v / b[k] : 0)); },
    /** The bottom of the sea, and a shore that rises from the quay no faster than a front does: trees and towers along it lift the data. */
    settle(heights) {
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
        const d = far[k];
        const free = TOWN.steep?.(G.X0 + (k % G.HNX) * G.CELL, G.Z0 + Math.floor(k / G.HNX) * G.CELL) || 0; // 1 where hills really stand in the water
        heights[k] = wet[k] ? (d <= NEAR ? QUAY : DEEP) : Math.max(QUAY, Math.min(h, QUAY + 0.2 + Math.max(0, d - 40) * 0.04 + Math.max(0, d - 250) * 0.06 + free * d));
      });
      TOWN.shore?.(heights, wet);
    },
  };
}
