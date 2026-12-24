// Gets the data of a small town ready for `npm run map`, where OpenStreetMap has too few houses: CITY=trikala node tools/houses/trikala.mjs <file>
// The file has one house a line, { src, ring: [[lon, lat], ...] }, from Overture Maps: what OpenStreetMap has, and what Microsoft traced from
// pictures taken from the air (ODbL, both). Those of OpenStreetMap are here already. The others become tile_2_0.json.
// The rivers of waterways.json become tile_1_0.json, and roads and the boundary end where the map does.
import fs from 'node:fs';
import path from 'node:path';
import ClipperLib from 'clipper-lib';
import * as G from '../geo.mjs';
import { CITY } from '../cities.mjs';
import { TOWN } from '../towns.mjs';

const at = (f) => path.join(path.resolve(CITY.raw), f), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')).elements;
const put = (f, elements) => { fs.writeFileSync(at(f), JSON.stringify({ elements })); console.log(f, elements.length); };
const X1 = G.X0 + G.NCX * G.CHUNK, Z1 = G.Z0 + G.NCZ * G.CHUNK, EDGE = 40;
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], on = ([x, z], m = EDGE) => x > G.X0 + m && x < X1 - m && z > G.Z0 + m && z < Z1 - m;

const FIRST = 'whole.json'; // the tile as it came: this can be run again
if (!fs.existsSync(at(FIRST))) fs.copyFileSync(at('tile_0_0.json'), at(FIRST));
const all = [];
for (const e of read(FIRST)) {
  const pts = e.type === 'node' ? [e] : e.geometry || (e.members || []).flatMap((m) => m.geometry || []);
  if (!pts.some((p) => on(P(p)))) continue;
  if (+e.tags?.['building:levels'] > (TOWN.tallest ?? 40)) delete e.tags['building:levels']; // a slip of the finger
  if (e.type === 'way' && TOWN.squares?.test(e.tags?.name || '')) { all.push({ ...e, tags: { name: e.tags.name, highway: 'pedestrian', area: 'yes' } }); continue; }
  if (!e.tags?.highway || e.type !== 'way' || !e.nodes) { all.push(e); continue; }
  let run = [], n = 0;
  const end = () => { if (run.length > 1) all.push({ ...e, id: n++ ? e.id * 100 + n : e.id, nodes: run.map((i) => e.nodes[i]), geometry: run.map((i) => e.geometry[i]) }); run = []; };
  e.geometry.forEach((p, i) => (on(P(p)) ? run.push(i) : end()));
  end();
}
put('tile_0_0.json', all);
put('tile_1_0.json', read('waterways.json'));

// Houses that nobody has drawn yet. A picture from the air does not see a street under trees: what lies on one is not taken, and what is joined over a whole block is parted.
const HALF = { motorway: 5, trunk: 5, primary: 4, secondary: 3.5, tertiary: 3, unclassified: 2.4, residential: 2.4, living_street: 2, pedestrian: 1.5, service: 1 };
const streets = new G.Hash(30), taken = new G.Hash(30), clip = (type, a, b) => { const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths(); c.AddPaths(a, 0, true); c.AddPaths(b, 1, true); c.Execute(type, out, 1, 1); return out; };
const C = (r) => { const p = r.map(([x, z]) => ({ X: Math.round(x * 100), Y: Math.round(z * 100) })); return ClipperLib.Clipper.Area(p) > 0 ? p : p.reverse(); }, area = (paths) => paths.reduce((s, p) => s + ClipperLib.Clipper.Area(p), 0) / 1e4;
const box = (r) => r.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
for (const e of all) {
  if (e.type !== 'way' || !e.geometry) continue;
  const pts = e.geometry.map(P), w = HALF[(e.tags.highway || '').replace('_link', '')];
  if (w && e.tags.area !== 'yes') for (let k = 1; k < pts.length; k++) {
    const [a, b] = [pts[k - 1], pts[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * w, nz = ((b[0] - a[0]) / l) * w, r = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]];
    streets.insert(...box(r), C(r));
  }
  if (e.tags.building && pts.length > 3) taken.insert(...box(pts), C(pts));
}
/** Parted across its longer side until every piece is a house. */
function houses(r) {
  const a = Math.abs(G.ringArea(r));
  let best = 0, dir = 0;
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) (best = l), (dir = Math.atan2(q[1] - p[1], q[0] - p[0])); });
  const c = Math.cos(dir), s = Math.sin(dir), uv = r.map(([x, z]) => [x * c + z * s, z * c - x * s]), [u0, v0, u1, v1] = box(uv), long = u1 - u0 >= v1 - v0, L = long ? u1 - u0 : v1 - v0, fill = a / ((u1 - u0) * (v1 - v0));
  if (a < 330 || L < 26 || (a > 1200 && fill > 0.86)) return [r]; // that one is a hall
  const m = (long ? u0 : v0) + L / 2, far = 1e3, half = long ? [[u0 - far, v0 - far], [m, v0 - far], [m, v1 + far], [u0 - far, v1 + far]] : [[u0 - far, v0 - far], [u1 + far, v0 - far], [u1 + far, m], [u0 - far, m]];
  const cut = [C(half.map(([u, v]) => [u * c - v * s, u * s + v * c]))], back = (p) => p.map((q) => [q.X / 100, q.Y / 100]);
  return [...clip(0, [C(r)], cut), ...clip(2, [C(r)], cut)].filter((p) => ClipperLib.Clipper.Area(p) > 25e4).flatMap((p) => houses(back(p)));
}
const found = [];
let street = 0, there = 0, id = 9e9;
for (const l of fs.readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const h = JSON.parse(l);
  if (h.src === 'OpenStreetMap') continue;
  const ring = h.ring.slice(0, -1).map(([lon, lat]) => [G.toX(lon), G.toZ(lat)]);
  if (!ring.every((p) => on(p, 5)) || Math.abs(G.ringArea(ring)) < 25) continue;
  const me = C(ring), own = area([me]), bb = box(ring);
  if (area(clip(0, [me], [...taken.query(...bb)])) > own * 0.12) { there++; continue; }
  let parts = [me];
  const ways = [...streets.query(...bb)];
  if (ways.length && area(clip(0, parts, ways)) > 0.5) (parts = clip(2, parts, ways).filter((p) => ClipperLib.Clipper.Area(p) > 25e4)), street++;
  for (const p of parts) for (const r of houses(p.map((q) => [q.X / 100, q.Y / 100]))) found.push({ type: 'way', id: id++, tags: { building: 'yes', source: 'Microsoft' }, geometry: [...r, r[0]].map(([x, z]) => ({ lon: +G.toLon(x).toFixed(7), lat: +G.toLat(z).toFixed(7) })) });
}
// Where the town ends: as far out in every direction as houses stand close together, and not beyond the map. The municipality goes on for miles over fields.
{
  const M = 270, near = new G.Hash(100), at0 = (e) => P(e.geometry[0]), all2 = [...all.filter((e) => e.type === 'way' && e.tags?.building && e.geometry), ...found].map(at0), DIRS = 72;
  for (const [x, z] of all2) near.insert(x, z, x, z, [x, z]);
  const dense = (x, z) => [...near.query(x - 110, z - 110, x + 110, z + 110)].filter((p) => Math.hypot(p[0] - x, p[1] - z) < 110).length > 14;
  const reach = Array.from({ length: DIRS }, (_, k) => {
    const c = Math.cos((k / DIRS) * 2 * Math.PI), s = Math.sin((k / DIRS) * 2 * Math.PI);
    let last = 300;
    for (let r = 300; on([c * r, s * r], M); r += 25) if (dense(c * r, s * r)) last = r;
    return last + 60;
  });
  const S = 1e7, ring = reach.map((_, k) => {
    const r = Math.max(reach[k], (reach.at(k - 1) + reach[k] + reach[(k + 1) % DIRS]) / 3), c = Math.cos((k / DIRS) * 2 * Math.PI) * r, s = Math.sin((k / DIRS) * 2 * Math.PI) * r;
    return { lon: Math.round(G.toLon(Math.min(X1 - M, Math.max(G.X0 + M, c))) * S) / S, lat: Math.round(G.toLat(Math.min(Z1 - M, Math.max(G.Z0 + M, s))) * S) / S };
  });
  put('boundary.json', [{ type: 'relation', id: CITY.relation, tags: { name: CITY.el }, members: [{ type: 'way', role: 'outer', ref: 1, geometry: [...ring, ring[0]] }] }]);
}
console.log('on a street, cut:', street, 'drawn already:', there);
put('tile_2_0.json', found);
