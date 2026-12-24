// More houses for a town where OpenStreetMap has few: footprints of Overture Maps, most of them traced by Microsoft from aerial pictures (ODbL).
// Reads <raw>/overture.ndjson, a building a line: { id, src, ring: [[lon, lat], ...] }. Writes <raw>/tile_9_9.json, which build-map.mjs reads with the
// other tiles: `CITY=alexandroupoli node tools/houses/alexandroupoli.mjs`, before `npm run map`. What OpenStreetMap has already is left out, and so is what lies on a street.
import fs from 'node:fs';
import path from 'node:path';
import { CITY } from '../cities.mjs';
import * as G from '../geo.mjs';

const RAW = path.resolve(CITY.raw), OUT = 'tile_9_9.json', LEAST = 16; // square metres
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], houses = new G.Hash(60), streets = new G.Hash(60), out = [];
const box = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
const middle = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
for (const f of fs.readdirSync(RAW)) if (/^tile_\d_\d\.json$/.test(f) && f !== OUT)
  for (const e of JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')).elements) {
    if (e.tags?.building) for (const g of e.geometry ? [e.geometry] : (e.members || []).filter((m) => m.role !== 'inner' && m.geometry).map((m) => m.geometry)) { const r = g.map(P); houses.insert(...box(r), r); }
    else if (e.type === 'way' && e.geometry && /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street)/.test(e.tags?.highway) && e.tags.area !== 'yes') { const l = e.geometry.map(P); for (let k = 1; k < l.length; k++) streets.insert(...box([l[k - 1], l[k]]), [l[k - 1], l[k]]); }
  }
/** Whether the segment ab comes into the ring. */
const crosses = (r, [a, b]) => { for (let k = 0, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); k <= n; k++) if (G.pointInRing(a[0] + ((b[0] - a[0]) * k) / (n || 1), a[1] + ((b[1] - a[1]) * k) / (n || 1), r)) return true; return false; };
let known = 0, road = 0, small = 0;
for (const line of fs.readFileSync(path.join(RAW, 'overture.ndjson'), 'utf8').trim().split('\n')) {
  const b = JSON.parse(line);
  if (b.src === 'OpenStreetMap') continue;
  const r = b.ring.slice(0, -1).map(([lon, lat]) => P({ lon, lat })), at = box(r), c = middle(r);
  if (r.length < 3 || Math.abs(G.ringArea(r)) < LEAST || (Math.abs(G.ringArea(r)) < 2 * LEAST && houses.query(at[0] - 5, at[1] - 5, at[2] + 5, at[3] + 5).size)) small++; // too small, or a shed beside a house that is known
  else if ([...houses.query(...at)].some((h) => G.pointInRing(...c, h) || G.pointInRing(...middle(h.slice(1)), r) || r.some((p) => G.pointInRing(...p, h)))) known++;
  else if ([...streets.query(...at)].some((s) => crosses(r, s))) road++;
  else out.push({ type: 'way', id: 9e12 + parseInt(b.id.replace(/-/g, '').slice(0, 10), 16), tags: { building: 'yes' }, geometry: b.ring.map(([lon, lat]) => ({ lat, lon })) });
}
fs.writeFileSync(path.join(RAW, OUT), JSON.stringify({ elements: out }));
console.log(`${out.length} houses; left out: ${known} known, ${road} on a street, ${small} small`);
