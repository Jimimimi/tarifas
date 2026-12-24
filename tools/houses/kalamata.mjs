// Houses for a town where OpenStreetMap has few: the outlines that Microsoft took from aerial pictures, as Overture Maps gives them out (ODbL).
//   CITY=kalamata node tools/houses/kalamata.mjs <footprints.json>
//   data/<city>/tile_9_9.json   the houses, as if OpenStreetMap had them, for tools/build-map.mjs
//   data/<city>/boundary.json   the outline of the town, where TOWN.outline draws one by hand
// footprints.json is a list of { src: [[dataset]], geo }, where geo is a GeoJSON Polygon.
// The outlines are drawn by a machine: they lie a little beside the streets, run over them, and make one house of a whole row. OpenStreetMap wins wherever it has a house.
import fs from 'node:fs';
import path from 'node:path';
import ClipperLib from 'clipper-lib';
import * as G from '../geo.mjs';
import { CITY } from '../cities.mjs';
import { TOWN } from '../towns.mjs';

const SHIFT = TOWN.houses.shift; // metres the pictures lie off, found by moving them until the fewest houses stand in a street
const SC = 100, { ptSubject, ptClip } = ClipperLib.PolyType, NZ = ClipperLib.PolyFillType.pftNonZero;
const ROOM = { trunk: 6, primary: 5.5, secondary: 4.8, tertiary: 4.8, unclassified: 4.2, residential: 4.2, living_street: 3.6, road: 4, service: 2.6, pedestrian: 3, footway: 1.6, cycleway: 1.6, steps: 1.4 };
const LEAST = 25, LOT = 13; // square metres of the smallest house, metres of front of one house in a row
const toC = (r) => r.map(([x, z]) => ({ X: Math.round(x * SC), Y: Math.round(z * SC) })), fromC = (r) => r.map((p) => [p.X / SC, p.Y / SC]);
const turned = (r) => (G.ringArea(r) > 0 ? r : r.slice().reverse());
const area = (r) => Math.abs(G.ringArea(r));
const box = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
function cut(kind, a, list) {
  const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths();
  c.AddPaths([toC(turned(a))], ptSubject, true);
  c.AddPaths(list.map((r) => toC(turned(r))), ptClip, true);
  c.Execute(ClipperLib.ClipType[kind], out, NZ, NZ);
  return out.map(fromC);
}
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], round = (v) => +v.toFixed(7), RAW = path.resolve(CITY.raw);

const els = new Map();
for (const f of fs.readdirSync(RAW)) if (/^tile_\d_\d\.json$/.test(f) && f !== 'tile_9_9.json') for (const e of JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')).elements) els.set(e.type[0] + e.id, e);
const roads = new G.Hash(40), known = new G.Hash(40), kept = new G.Hash(40);
const put = (hash, ring) => hash.insert(...box(ring), ring);
for (const e of els.values()) {
  const t = e.tags || {}, pts = e.type === 'way' && e.geometry?.map(P);
  if (!pts || pts.length < 2) continue;
  if (t.building && pts.length > 3) put(known, pts.slice(0, -1));
  const room = t.tunnel === 'yes' ? 0 : ROOM[t.highway?.replace(/_link$/, '')] || (t.railway === 'rail' ? 2.4 : 0);
  if (t.area === 'yes' && t.highway && pts.length > 3) put(roads, pts.slice(0, -1));
  else if (room) for (let k = 1; k < pts.length; k++) {
    const [a, b] = [pts[k - 1], pts[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = ((b[0] - a[0]) / l) * room, v = ((b[1] - a[1]) / l) * room, s = 0.4;
    put(roads, [[a[0] - v - u * s, a[1] + u - v * s], [a[0] + v - u * s, a[1] - u - v * s], [b[0] + v + u * s, b[1] - u + v * s], [b[0] - v + u * s, b[1] + u + v * s]]);
  }
}

/** The directions of the longest side: along it, and square to it. */
function axes(r) {
  let best = 0, d = [1, 0];
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) (best = l), (d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]); });
  return d;
}
/** A long block of the town is a row of houses with walls in common. */
function lots(r) {
  const [u, v] = axes(r), s = r.map(([x, z]) => x * u + z * v), t = r.map(([x, z]) => -x * v + z * u), [s0, s1, t0, t1] = [Math.min(...s), Math.max(...s), Math.min(...t), Math.max(...t)];
  const n = Math.round((s1 - s0) / LOT), m = t1 - t0 > 26 ? 2 : 1; // deep blocks have houses back to back
  if (n * m < 2) return [r];
  const at = (a, b) => [a * u - b * v, a * v + b * u], out = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
    const [a, b, c, d] = [s0 + ((s1 - s0) * i) / n, s0 + ((s1 - s0) * (i + 1)) / n, t0 + ((t1 - t0) * k) / m, t0 + ((t1 - t0) * (k + 1)) / m];
    out.push(...cut('ctIntersection', r, [[at(a, c), at(b, c), at(b, d), at(a, d)]]));
  }
  return out;
}
const count = { given: 0, known: 0, street: 0, small: 0, split: 0 }, rings = [], given = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const { src, geo } of given) {
  if (/OpenStreetMap/.test(src[0][0]) || geo.type !== 'Polygon') continue;
  const ring = geo.coordinates[0].slice(0, -1).map(([lon, lat]) => [G.toX(lon) + SHIFT[0], G.toZ(lat) + SHIFT[1]]);
  if (ring.length < 3) continue;
  count.given++;
  rings.push(ring);
}
rings.sort((a, b) => area(b) - area(a)); // where two lie on each other the larger one stays whole
const out = [];
for (const ring of rings) {
  const full = area(ring), b = box(ring), mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  if (TOWN.houses.none.some((r) => G.pointInRing(...mid, r))) continue;
  const there = [...known.query(...b)], own = there.length ? cut('ctIntersection', ring, there).reduce((s, r) => s + area(r), 0) : 0;
  if (own > 0.4 * full) { count.known++; continue; }
  const less = [...there, ...roads.query(...b), ...kept.query(...b)];
  const left = (less.length ? cut('ctDifference', ring, less) : [ring]);
  if (left.reduce((s, r) => s + area(r), 0) < 0.35 * full) { count.street++; continue; }
  for (const piece of left) {
    // thin leftovers along a street go
    const clean = ClipperLib.Clipper.CleanPolygon(toC(piece), 0.35 * SC);
    const co = new ClipperLib.ClipperOffset(2, 1), body = new ClipperLib.Paths();
    if (clean.length < 3) continue;
    co.AddPath(clean, ClipperLib.JoinType.jtMiter, ClipperLib.EndType.etClosedPolygon);
    co.Execute(body, -1.6 * SC);
    const back = new ClipperLib.ClipperOffset(2, 1), whole = new ClipperLib.Paths();
    back.AddPaths(body, ClipperLib.JoinType.jtMiter, ClipperLib.EndType.etClosedPolygon);
    back.Execute(whole, 1.6 * SC);
    for (const w of whole.map(fromC)) {
      if (area(w) < LEAST) { count.small++; continue; }
      const parts = area(w) > 380 && TOWN.houses.rows(...mid) ? lots(w).filter((r) => area(r) >= LEAST) : [w];
      if (parts.length > 1) count.split++;
      put(kept, w);
      for (const p of parts) out.push({ p, shed: area(p) > 420 && !TOWN.houses.rows(...mid) });
    }
  }
}
const elements = out.map(({ p, shed }, i) => ({
  type: 'way', id: 90000000000 + i, tags: { building: shed ? 'warehouse' : 'yes' },
  geometry: [...p, p[0]].map(([x, z]) => ({ lat: round(G.toLat(z)), lon: round(G.toLon(x)) })),
}));
fs.writeFileSync(path.join(RAW, 'tile_9_9.json'), JSON.stringify({ elements }));
if (TOWN.outline) fs.writeFileSync(path.join(RAW, 'boundary.json'), JSON.stringify({ elements: [{ type: 'relation', id: CITY.relation, members: [{ type: 'way', role: 'outer', geometry: [...TOWN.outline, TOWN.outline[0]].map(([x, z]) => ({ lat: round(G.toLat(z)), lon: round(G.toLon(x)) })) }] }] }));
console.log(`${count.given} outlines, ${count.known} that OpenStreetMap has, ${count.street} in a street, ${count.small} scraps, ${count.split} rows split: ${elements.length} houses`);
