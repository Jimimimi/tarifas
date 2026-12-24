// The whole of a city as a picture of a few kilobytes: the municipality and its big streets.
// It says where everybody drives, on the front page and in /admin. Run after tools/build-map.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { CITY } from './cities.mjs';

const { picture: BOX, id } = CITY;

const { nodes, edges, boundary } = JSON.parse(readFileSync(`public/${CITY.map}/graph.json`, 'utf8'));
const LINE = 9; // where a street keeps its points
const STEP = 10; // metres to a unit of the picture
const at = (x, z) => [Math.round((x - BOX.x) / STEP), Math.round((z - BOX.z) / STEP)];
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => at(flat[i * 2] / 10, flat[i * 2 + 1] / 10));

/** Drops the points that a straight line passes within `slack` units of. */
function thin(p, slack) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  let far = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = l ? Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / l : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (d > far) (far = d), (k = i);
  }
  return far > slack ? [...thin(p.slice(0, k + 1), slack).slice(0, -1), ...thin(p.slice(k), slack)] : [a, b];
}
const path = (p) => 'M' + p[0].join(' ') + p.slice(1).map((q, i) => `l${q[0] - p[i][0]} ${q[1] - p[i][1]}`).join('');

/** Streets of these classes, joined end to end while the name stays the same. */
function streets(classes) {
  const left = new Set(edges.filter((e) => classes.includes(e[2]))), by = new Map();
  for (const e of left) for (const n of [e[0], e[1]]) by.set(n, [...(by.get(n) || []), e]);
  const lines = [];
  for (const first of left) {
    left.delete(first);
    const line = pairs(first[LINE]);
    for (let n = first[1], next; (next = by.get(n).find((e) => left.has(e) && e[3] === first[3])); ) {
      left.delete(next);
      const p = pairs(next[LINE]);
      line.push(...(next[0] === n ? p : p.reverse()));
      n = next[0] === n ? next[1] : next[0];
    }
    const slim = thin(line, 1.2);
    if (slim.length > 1 && Math.hypot(slim[0][0] - slim.at(-1)[0], slim[0][1] - slim.at(-1)[1]) > 6) lines.push(path(slim));
  }
  return lines.join('');
}

const side = BOX.size / STEP;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side}" height="${side}">
<path fill-opacity=".2" d="${path(thin(pairs(boundary), 1))}z"/>
<g fill="none" stroke="#000" stroke-linejoin="round" stroke-linecap="round">
<path stroke-opacity=".42" stroke-width="2.2" d="${streets([3])}"/>
<path stroke-opacity=".8" stroke-width="4.4" d="${streets([0, 1, 2])}"/>
</g>
</svg>
`;
writeFileSync(`public/icons/${id}.svg`, svg);
console.log(`${id}.svg, ${Math.round(svg.length / 1024)} KB`, nodes.length, 'crossings');
