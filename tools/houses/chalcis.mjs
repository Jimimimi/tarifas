// Houses that OpenStreetMap does not have. Volunteers have drawn a few thousand of them in Chalcis; the rest are outlines that Microsoft found on aerial
// pictures, as Overture Maps hands them out (ODbL). tools/houses/overture.py downloads them into data/<city>/houses.ndjson, this makes tile_1_0.json out of it, in the form
// of the other tiles, for `npm run map`:   CITY=chalcis node tools/houses/chalcis.mjs
import fs from 'node:fs';
import path from 'node:path';
import ClipperLib from 'clipper-lib';
import { CITY } from '../cities.mjs';
import * as G from '../geo.mjs';

const RAW = path.resolve(CITY.raw), SC = 100, { ptSubject, ptClip } = ClipperLib.PolyType, NZ = ClipperLib.PolyFillType.pftNonZero;
const LEAST = 34, FIRST = 9_000_000_000; // m2: what is smaller is a shed or a mistake; and numbers that no way of OpenStreetMap has yet
const HALF = { primary: 5, secondary: 5, tertiary: 4.6, residential: 3.9, unclassified: 3.9, living_street: 3.4, pedestrian: 3, service: 2.6, track: 2 };
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], toC = (r) => r.map(([x, z]) => ({ X: Math.round(x * SC), Y: Math.round(z * SC) }));
const box = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
const wound = (r) => (ClipperLib.Clipper.Area(r) > 0 ? r : r.slice().reverse());

const known = JSON.parse(fs.readFileSync(path.join(RAW, 'tile_0_0.json'), 'utf8')).elements.filter((e) => e.type === 'way' && e.geometry);
const taken = new G.Hash(40);
for (const e of known) {
  const t = e.tags || {}, pts = e.geometry.map(P), half = t.highway && !t.tunnel && t.bridge !== 'yes' && (HALF[t.highway.replace('_link', '')] || 1.6);
  if ((t.building && pts.length > 3) || /^(pitch|playground)$/.test(t.leisure || '') || t.natural === 'water') taken.insert(...box(pts), [wound(toC(pts.slice(0, -1)))]);
  else if (half || /^(rail|light_rail)$/.test(t.railway || '')) for (let k = 1; k < pts.length; k++) {
    const co = new ClipperLib.ClipperOffset(), out = new ClipperLib.Paths(), h = half || 3.5, [x0, z0, x1, z1] = box(pts.slice(k - 1, k + 1));
    co.AddPath(toC(pts.slice(k - 1, k + 1)), ClipperLib.JoinType.jtMiter, ClipperLib.EndType.etOpenSquare), co.Execute(out, h * SC);
    taken.insert(x0 - h, z0 - h, x1 + h, z1 + h, out);
  }
}
const out = [];
let seen = 0;
for (const line of fs.readFileSync(path.join(RAW, 'houses.ndjson'), 'utf8').trim().split('\n')) {
  const o = JSON.parse(line);
  if (o.from === 'OpenStreetMap') continue;
  for (const [outer] of o.polys) {
    seen++;
    const ring = outer.slice(0, -1).map(([lon, lat]) => [G.toX(lon), G.toZ(lat)]), whole = Math.abs(G.ringArea(ring));
    if (whole < LEAST) continue;
    const c = new ClipperLib.Clipper(), got = new ClipperLib.Paths();
    c.AddPath(wound(toC(ring)), ptSubject, true);
    for (const paths of taken.query(...box(ring))) c.AddPaths(paths, ptClip, true);
    c.Execute(ClipperLib.ClipType.ctDifference, got, NZ, NZ);
    for (const r of got) {
      const area = ClipperLib.Clipper.Area(r) / SC / SC;
      if (area < LEAST || (area < whole * 0.3 && area < 90)) continue; // holes count as less than nothing
      const pts = ClipperLib.Clipper.CleanPolygon(r, 25).map((p) => ({ lat: +G.toLat(p.Y / SC).toFixed(7), lon: +G.toLon(p.X / SC).toFixed(7) }));
      if (pts.length > 2) out.push({ type: 'way', id: FIRST + out.length, tags: { building: 'yes' }, geometry: [...pts, pts[0]] });
    }
  }
}
fs.writeFileSync(path.join(RAW, 'tile_1_0.json'), JSON.stringify({ elements: out }));
console.log(CITY.id, seen, 'outlines,', out.length, 'houses');
