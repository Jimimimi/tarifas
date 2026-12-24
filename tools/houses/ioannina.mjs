// For towns where OpenStreetMap has streets but few houses: takes the footprints that Microsoft found on aerial pictures, out of Overture Maps (ODbL), and
// adds those that stand where the map has nothing. They become ways in tile_0_1.json, which tools/build-map.mjs reads with the rest.
//   node tools/houses/ioannina.mjs data/<city> buildings.geojsonl     one building of Overture on each line, as a GeoJSON feature
import fs from 'node:fs';
const [,, dir, over] = process.argv;
const T = JSON.parse(fs.readFileSync(dir + '/tile_0_0.json')).elements, lat0 = T.find((e) => e.geometry).geometry[0].lat, kx = 111320 * Math.cos(lat0 * Math.PI / 180), kz = 111030;
const inR = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const m = (p) => [p.lon * kx, p.lat * kz], C = 40, grid = new Map(), put = (g, x0, z0, x1, z1, v) => { for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = i + '_' + j; g.has(k) ? g.get(k).push(v) : g.set(k, [v]); } };
const bb = (r) => r.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e12, 1e12, -1e12, -1e12]), at = (g, x, z) => g.get(Math.floor(x / C) + '_' + Math.floor(z / C)) || [];
const roads = new Map(), W = { trunk: 5, primary: 5, secondary: 4, tertiary: 3.6, residential: 2.8, unclassified: 2.8, living_street: 2.4, service: 1.8, pedestrian: 2 };
const green = new Map();
for (const e of T) {
  const gs = e.type === 'way' ? [e.geometry] : (e.members || []).filter((q) => q.type === 'way' && q.role !== 'inner').map((q) => q.geometry);
  if (e.tags?.building) for (const g of gs) if (g?.length > 3) { const r = g.map(m); put(grid, ...bb(r), r); }
  if (e.type === 'way' && e.geometry?.length > 3 && (/^(park|garden)$/.test(e.tags?.leisure) || e.tags?.place === 'square')) { const r = e.geometry.map(m); put(green, ...bb(r), r); }
  // round a statue there is no house: it is the statue that was found
  if (e.type === 'node' && /^(memorial|monument)$/.test(e.tags?.historic)) { const [x, z] = m(e), r = [[-14, -14], [14, -14], [14, 14], [-14, 14]].map(([a, b]) => [x + a, z + b]); put(green, ...bb(r), r); }
  const w = W[(e.tags?.highway || '').replace('_link', '')];
  if (w && e.geometry && e.tags.tunnel !== 'yes') { const r = e.geometry.map(m); for (let i = 1; i < r.length; i++) put(roads, ...bb([r[i - 1], r[i]]).map((v, k) => v + (k < 2 ? -6 : 6)), [r[i - 1], r[i], w]); }
}
const onRoad = (x, z) => at(roads, x, z).some(([a, b, w]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < w; });
const out = []; let hit = 0, road = 0, small = 0, stall = 0, id = 9e12;
for (const l of fs.readFileSync(over, 'utf8').split('\n')) {
  if (!l) continue; const o = JSON.parse(l), src = o.src || o.properties?.sources?.[0]?.dataset, ring = o.ring || o.geometry.coordinates[0]; if (src === 'OpenStreetMap' || !ring[0]?.length) continue; id++;
  const r = ring.map(([lon, lat]) => [lon * kx, lat * kz]), n = r.length - 1, cx = r.slice(0, n).reduce((s, p) => s + p[0], 0) / n, cz = r.slice(0, n).reduce((s, p) => s + p[1], 0) / n;
  let area = 0; for (let i = 0; i < n; i++) area += (r[i][0] - cx) * (r[i + 1][1] - cz) - (r[i + 1][0] - cx) * (r[i][1] - cz); area = Math.abs(area / 2);
  if (area < 28) { small++; continue; }
  // sample points of the footprint: corners pulled in, sides, middle
  const probe = [[cx, cz], ...r.slice(0, n).flatMap((p, i) => [[p[0] * .8 + cx * .2, p[1] * .8 + cz * .2], [(p[0] + r[i + 1][0]) / 2 * .85 + cx * .15, (p[1] + r[i + 1][1]) / 2 * .85 + cz * .15]])];
  if (probe.some(([x, z]) => at(grid, x, z).some((q) => inR(x, z, q)))) { hit++; continue; }
  if (probe.filter(([x, z]) => onRoad(x, z)).length > 1) { road++; continue; }
  if (area < 110 && at(green, cx, cz).some((q) => inR(cx, cz, q))) { stall++; continue; } // kiosks, umbrellas and trees
  put(grid, ...bb(r), r);
  out.push({ type: 'way', id, nodes: [], tags: { building: 'yes', source: 'Microsoft' }, geometry: ring.map(([lon, lat]) => ({ lat, lon })) });
}
fs.writeFileSync(dir + '/tile_0_1.json', JSON.stringify({ elements: out }));
console.log('added', out.length, 'over OSM', hit, 'on a road', road, 'too small', small, 'in parks', stall);
