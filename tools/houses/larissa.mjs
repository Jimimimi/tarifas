// Adds the houses that OpenStreetMap does not have: footprints that Microsoft traced from aerial pictures, as Overture Maps publishes them (ODbL).
// It wants data/<city>/overture.ndjson, one house a line: { src, ring: [[lon, lat], ...] }, and the tiles of tools/fetch-osm.mjs next to it.
// It writes tile_9_9.json, which tools/build-map.mjs reads like any other: CITY=larissa node tools/houses/larissa.mjs
import fs from 'node:fs';
import path from 'node:path';
import { CITY } from '../cities.mjs';
import * as G from '../geo.mjs';

const RAW = path.resolve(CITY.raw), OUT = 'tile_9_9.json', LEAST = 28; // m²: what is smaller is a shed, or a lorry
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], known = new G.Hash(40), streets = new G.Hash(40);
const box = (r) => r.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
const middle = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);

for (const f of fs.readdirSync(RAW).filter((f) => /^tile_\d_\d\.json$/.test(f) && f !== OUT))
  for (const e of JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')).elements) {
    const t = e.tags || {};
    for (const g of e.type === 'way' ? [e.geometry] : (e.members || []).filter((m) => m.role !== 'inner').map((m) => m.geometry)) {
      if (!g || g.length < 2) continue;
      const r = g.map(P);
      if (t.building || t.natural === 'water') known.insert(...box(r), r);
      else if (t.highway && e.type === 'way') r.slice(1).forEach((b, i) => streets.insert(...box([r[i], b]), [r[i], b]));
    }
  }
const taken = (r) => {
  const [x0, z0, x1, z1] = box(r), c = middle(r);
  for (const o of known.query(x0, z0, x1, z1)) if (G.pointInRing(...c, o) || r.some((p) => G.pointInRing(...p, o)) || G.pointInRing(...middle(o), r) || o.some((p) => G.pointInRing(...p, r))) return true;
  // a street runs through it: either of the two is wrong
  for (const [a, b] of streets.query(x0, z0, x1, z1)) for (let k = 0; k <= 8; k++) if (G.pointInRing(a[0] + ((b[0] - a[0]) * k) / 8, a[1] + ((b[1] - a[1]) * k) / 8, r)) return true;
  return false;
};
const X1 = G.X0 + G.NCX * G.CHUNK, Z1 = G.Z0 + G.NCZ * G.CHUNK, elements = [];
let asked = 0;
for (const l of fs.readFileSync(path.join(RAW, 'overture.ndjson'), 'utf8').trim().split('\n')) {
  const { src, ring } = JSON.parse(l);
  if (src === 'OpenStreetMap') continue;
  const geometry = ring.map(([lon, lat]) => ({ lon, lat })), r = geometry.map(P).slice(0, -1), c = middle(r);
  if (c[0] < G.X0 || c[0] > X1 || c[1] < G.Z0 || c[1] > Z1 || ++asked && (Math.abs(G.ringArea(r)) < LEAST || taken(r))) continue;
  known.insert(...box(r), r);
  // numbers no way of OpenStreetMap has, and the same ones every time
  elements.push({ type: 'way', id: 9e12 + Math.floor(G.rnd(Math.round(c[0] * 10), Math.round(c[1] * 10)) * 1e9), geometry, tags: { building: 'yes', source: src } });
}
fs.writeFileSync(path.join(RAW, OUT), JSON.stringify({ elements }));
console.log(CITY.id, elements.length, 'houses added, of', asked);
