// Where the car-free centre of the bicycle mode ends: a ring of avenues that keep their cars. The way between the corners below is
// looked up in the street network, and what comes out goes into src/bicycle/zone.js. Only needed again when the map or the ring changes:
//   node tools/car-free.mjs
import fs from 'node:fs';
import { Nav } from '../src/game/nav.js';
import { pointInRing } from './geo.mjs';

// Pireos, Marni, Alexandras, Soutsou, Vas. Sofias at the Hilton, Vas. Konstantinou, Ardittou, Rovertou Galli, and west of Thiseio back to Pireos
const CORNERS = [[-1721, -266], [-1263, -576], [-990, -729], [-992, -1040], [-913, -1144], [-682, -1311], [-355, -1558], [-307, -1797], [344, -1679], [978, -1544], [1257, -636], [1130, -90], [1002, 146], [689, 436], [453, 610], [297, 738], [124, 850], [-109, 931], [-211, 845], [-447, 887], [-679, 802], [-953, 676], [-1129, 585], [-1896, -53]];
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../public/map/${f}.json`, import.meta.url)));
const nav = new Nav().read(read('graph'), read('places'));

/** The shortest way between two nodes for whoever minds no one-way sign, wide streets first. */
function way(from, to) {
  const best = new Map([[from, 0]]), came = new Map(), open = new Set([from]);
  while (open.size) {
    let n = null;
    for (const k of open) if (n === null || best.get(k) < best.get(n)) n = k;
    open.delete(n);
    if (n === to) break;
    for (const e of nav.nodes[n].all || []) {
      if (e.cls > 4 || !e.main) continue;
      const o = e.a === n ? e.b : e.a, d = best.get(n) + e.len * [1, 1, 1.1, 1.4, 1.9][e.cls];
      if (d < (best.get(o) ?? Infinity)) best.set(o, d), came.set(o, [n, e]), open.add(o);
    }
  }
  const out = [];
  for (let n = to; n !== from; n = came.get(n)[0]) out.unshift([...came.get(n), n]);
  return out;
}
const nodes = CORNERS.map(([x, z]) => {
  const { e, s } = nav.nearest(x, z, 200, (q) => q.main && q.cls < 5);
  return s < e.len / 2 ? e.a : e.b;
});
const ring = [], path = [];
nodes.forEach((n, i) => {
  for (const [from, e] of way(n, nodes[(i + 1) % nodes.length])) {
    path.push(e);
    const pts = e.a === from ? e.pts : [...e.pts].reverse();
    ring.push(...pts.slice(0, -1));
  }
});
// there and back again: a corner that lies in a side street leaves a spike
for (let again = true; again; ) {
  again = false;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.2) { ring.splice(i, 1), ring.splice(i % ring.length, 1), (again = true); break; }
  }
}
// an avenue has two sides, and both keep their cars
const names = new Set(path.filter((e) => e.cls < 4 && e.name).map((e) => e.name)), on = new Set(path);
for (const e of nav.edges) if (names.has(e.name) && e.cls < 4) {
  const near = (s) => { const [x, z] = nav.at(e, s); return ring.some((p, i) => { const q = ring[(i + 1) % ring.length], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] + dx * t - x, p[1] + dz * t - z) < 38; }); };
  if (near(0) && near(e.len / 2) && near(e.len)) on.add(e);
}
const dm = (v) => Math.round(v * 10), segs = [];
for (const e of on) for (let k = 1; k < e.pts.length; k++) segs.push([...e.pts[k - 1], ...e.pts[k], e.hw].map(dm));
const out = `// Written by tools/car-free.mjs. The ring round the car-free centre, in tenths of a metre from Syntagma.\nexport const RING = ${JSON.stringify(ring.map((p) => p.map(dm)))};\n/** The avenues on it, which keep their cars: x0, z0, x1, z1, half width. */\nexport const AVENUES = ${JSON.stringify(segs)};\n/** The same as streets of graph.json. */\nexport const OPEN = ${JSON.stringify([...on].map((e) => e.i))};\n`;
fs.writeFileSync(new URL('../src/bicycle/zone.js', import.meta.url), out);
const inside = nav.edges.filter((e) => !on.has(e) && pointInRing(...nav.at(e, e.len / 2).slice(0, 2), ring));
console.log('ring', ring.length, 'points,', (path.reduce((s, e) => s + e.len, 0) / 1000).toFixed(1), 'km; streets inside', inside.length, (inside.reduce((s, e) => s + e.len, 0) / 1000).toFixed(1), 'km;', [...names].map((n) => nav.names[n][0]).join(', '));
