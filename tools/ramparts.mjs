// The walls of an old city, as far as they still stand.
//   ramparts.json   lines of wall with their height, for src/world/ramparts.js: [height in dm, x, z, x, z, ... in dm]
// Streets and paths go through gaps, or through the gates that the map has, and those that tools/towns.mjs knows of.
import * as G from './geo.mjs';
import { TOWN } from './towns.mjs';

const STEP = 1; // metres: how finely a wall is looked at
// metres: how high a wall is, how much of that may be missing here and there, and how high the wall of a castle is
const [HIGH, LESS, CASTLE = HIGH + 1.6] = TOWN.walls || [7.6, 2.4];

export function ramparts({ els, edges, peds, inside, P, log }) {
  const lines = [...els.values()].filter((e) => e.type === 'way' && (e.tags?.barrier === 'city_wall' || (TOWN.castle && e.tags?.barrier === 'wall' && e.tags.historic === 'castle')) && !e.tags.building && e.geometry?.length > 1);
  if (!lines.length) return { lines: [], fences: [] };
  const ways = new G.Hash(20);
  for (const [list, room] of [[edges, (e) => e.hw + 0.9], [peds.filter((p) => !p.area), () => 1.7]])
    for (const e of list) for (let k = 1; k < e.pts.length; k++) {
      const [a, b] = [e.pts[k - 1], e.pts[k]], r = room(e);
      ways.insert(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, { a, b, r });
    }
  const passes = (x, z) => TOWN.gates?.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) || [...ways.query(x, z, x, z)].some(({ a, b, r }) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < r;
  });
  const out = [], fences = [];
  for (const e of lines) {
    const pts = e.geometry.map(P), told = parseFloat(e.tags.height), h = told > 0 ? told : e.tags.barrier === 'wall' ? TOWN.castle : e.tags.wall === 'castle_wall' ? CASTLE : HIGH - LESS * G.rnd(e.id % 32749, 40);
    let run = [];
    const stop = () => {
      if (run.length > 1 && run.slice(1).reduce((l, p, i) => l + Math.hypot(p[0] - run[i][0], p[1] - run[i][1]), 0) > 2) {
        out.push([Math.round(h * 10), ...run.flatMap((p) => p.map((v) => Math.round(v * 10)))]);
        for (let i = 1; i < run.length; i++) fences.push([...run[i - 1], ...run[i], h, 3]);
      }
      run = [];
    };
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = [pts[k - 1], pts[k]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP)), at = (i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
      for (let i = k > 1 ? 1 : 0, since = 0; i <= n; i++) {
        const p = at(i);
        if (passes(...p) || inside(...p) || TOWN.modelled?.(...p)) { if (i > since + 1 && run.length) run.push(at(i - 1)); stop(); since = i; continue; }
        // corners, and a point every few metres for the ground to be followed
        if (!run.length || i === n || i - since >= 6) run.push(p), (since = i);
      }
    }
    stop();
  }
  log('city walls', out.length, 'pieces,', Math.round(fences.reduce((l, f) => l + Math.hypot(f[2] - f[0], f[3] - f[1]), 0)), 'm');
  return { lines: out, fences };
}
