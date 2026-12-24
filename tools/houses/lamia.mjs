// Houses for a town where few are in OpenStreetMap: the outlines in Overture Maps that come from elsewhere, most of them found by Microsoft on
// aerial pictures. Writes them next to what tools/fetch-osm.mjs brought, as ways with their `source`.
//   CITY=lamia node tools/houses/lamia.mjs houses.ndjson     one house a line: { id, src, ring: [[lon, lat], ...] }
// A machine also takes parasols, crowns of trees and parked lorries for houses. Whatever stands on a square, in a park or across a street is left out.
import fs from 'node:fs';
import { CITY } from '../cities.mjs';
import * as G from '../geo.mjs';
import { TOWN } from '../towns.mjs';

const dir = new URL(`../../${CITY.raw}/`, import.meta.url), P = (p) => [G.toX(p.lon), G.toZ(p.lat)], MADE = 'tile_0_1.json';
const known = fs.readdirSync(dir).filter((f) => /^tile_\d+_\d+\.json$/.test(f) && f !== MADE).flatMap((f) => JSON.parse(fs.readFileSync(new URL(f, dir))).elements).filter((e) => e.type === 'way' && e.tags && e.geometry);
const open = new G.Hash(40), streets = new G.Hash(20);
for (const { tags: t, geometry } of known) {
  const pts = geometry.map(P), xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  if ((t.highway === 'pedestrian' && t.area === 'yes') || t.place === 'square' || t.leisure === 'park') open.insert(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), pts);
  else if (/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|pedestrian)/.test(t.highway) && !t.tunnel)
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = [pts[k - 1], pts[k]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
      for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; streets.insert(x, z, x, z, [x, z]); }
    }
}
for (const [, o] of TOWN.areas || []) open.insert(...[Math.min, Math.max].flatMap((f) => [0, 1].map((k) => f(...o.map((p) => p[k])))), o);
const wrong = (ring) => {
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
  if ([...streets.query(...box)].some(([x, z]) => G.pointInRing(x, z, ring))) return true;
  let all = 0, out = 0;
  for (let x = box[0] + 0.7; x < box[2]; x += 1.4) for (let z = box[1] + 0.7; z < box[3]; z += 1.4) if (G.pointInRing(x, z, ring)) all++, (out += [...open.query(x, z, x, z)].some((o) => G.pointInRing(x, z, o)));
  return out > all * 0.3;
};
const elements = [], ids = new Set();
let left = 0;
for (const line of fs.readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const { id: name, src, ring } = JSON.parse(line);
  if (src === 'OpenStreetMap') continue; // that one we have
  const geometry = ring.map(([lon, lat]) => ({ lat, lon }));
  if (wrong(geometry.map(P))) { left++; continue; }
  let id = 2e13 + parseInt(name.replace(/-/g, '').slice(0, 11), 16);
  while (ids.has(id)) id++;
  ids.add(id), elements.push({ type: 'way', id, geometry, tags: { building: 'yes', source: src } });
}
fs.writeFileSync(new URL(MADE, dir), JSON.stringify({ elements }));
console.log(`${elements.length} houses, ${left} left out`);
