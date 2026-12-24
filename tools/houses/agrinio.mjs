// Houses for a town of which OpenStreetMap has only the streets: CITY=agrinio node tools/houses/agrinio.mjs, before `npm run map`.
// Reads data/<city>/overture.ndjson, footprints of Overture Maps (ODbL; Microsoft found them on aerial pictures), a line for each: { src, ring: [[lon, lat], ...] }.
// Writes data/<city>/tile_9_9.json, in the form that tools/fetch-osm.mjs leaves behind.
//   - what stands on a street, or on a house that OpenStreetMap has, is cut away
//   - rows that were seen as one roof are cut into houses again
//   - where the pictures show nothing along the streets of the middle of town, there are houses too. Those are made up: see FILL
//   - and houses get numbers, counted from the middle of town: hardly any are on the map, and passengers and orders need an address
import fs from 'node:fs';
import path from 'node:path';
import ClipperLib from 'clipper-lib';
import { CITY, here } from '../cities.mjs';
import * as G from '../geo.mjs';
import { rect } from '../site.mjs';

// Where gaps along the streets are filled: the middle, how far all of them are, and from where on none is.
const FILL = here({ agrinio: { at: [20, 40], all: 330, none: 850 } });
// Known buildings that neither map has, by the address: name, outline. Their recipes are in tools/<city>.mjs.
const KNOWN = here({ agrinio: [
  ['Δημαρχείο Αγρινίου', [[26.5, 99], [62, 95.5], [66.5, 121], [30.5, 125.5]]],
  ['Καπναποθήκη Καμποσιώρα', [[80, 100], [99.5, 97.5], [102.5, 124], [84.5, 126.5]]],
  // the stands of Panetolikos: the front first, by the pitch
  ['Δυτική κερκίδα Παναιτωλικού', [[212.4, -637.9], [161.5, -554.3], [150.4, -561], [201.3, -644.6]]],
  ['Ανατολική κερκίδα Παναιτωλικού', [[277.1, -599], [226.2, -515.4], [234.7, -510.2], [285.6, -593.8]]],
  ['Κούρβα Παναιτωλικού', [[218.4, -513.1], [163.5, -546], [158.4, -537.5], [213.2, -504.5]]],
] });
const GROUNDS = here({ agrinio: [[[202.8, -652.9], [295.4, -597.4], [235.7, -497.9], [143.1, -553.5]]] }); // no house stands in there
const NUMBERED = 0.5; // the share of the houses on a street with a name that somebody may want to go to
const FIRST = 9_000_000_000_000; // ids that no way of OpenStreetMap has yet
const BIG = 430, WIDE = 15; // square metres that are more than one house, and how wide a house is on the street

const YARD = 13; // metres round the houses that OpenStreetMap knows by name or use
const SC = 100, NZ = ClipperLib.PolyFillType.pftNonZero, { ptSubject, ptClip } = ClipperLib.PolyType;
const RAW = path.resolve(CITY.raw), P = (p) => [G.toX(p.lon), G.toZ(p.lat)];
const turned = (r) => (ClipperLib.Clipper.Area(r) < 0 ? r.slice().reverse() : r), toC = (pts) => pts.map(([x, z]) => ({ X: Math.round(x * SC), Y: Math.round(z * SC) })), back = (r) => r.map((p) => [p.X / SC, p.Y / SC]);
const area = (r) => Math.abs(G.ringArea(r)), middle = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
function clip(type, subj, others) {
  const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths();
  c.AddPaths(subj, ptSubject, true);
  if (others.length) c.AddPaths(others, ptClip, true);
  c.Execute(ClipperLib.ClipType[type], out, NZ, NZ);
  return out;
}
function wide(pts, d, end = 'etOpenButt') {
  const co = new ClipperLib.ClipperOffset(2, 25), out = new ClipperLib.Paths();
  co.AddPath(toC(pts), ClipperLib.JoinType.jtMiter, ClipperLib.EndType[end]);
  co.Execute(out, d * SC);
  return out;
}

/** What is in the way, and whatever of it is near a ring. */
const taken = new G.Hash(40);
const box = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
const take = (paths, kind) => paths.forEach((c) => taken.insert(...box(back(c)), { c, kind }));
const near = (r, kinds) => [...taken.query(...box(r))].filter((t) => !kinds || kinds.includes(t.kind)).map((t) => t.c);
const X1 = G.X0 + G.NCX * G.CHUNK, Z1 = G.Z0 + G.NCZ * G.CHUNK, inside = ([x, z]) => x > G.X0 - 60 && x < X1 + 60 && z > G.Z0 - 60 && z < Z1 + 60;

const streets = [], MINE = 'tile_9_9.json';
for (const f of fs.readdirSync(RAW).filter((f) => /^tile_\d_\d\.json$/.test(f) && f !== MINE)) for (const e of JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')).elements) {
  const t = e.tags || {}, pts = e.type === 'way' && e.geometry?.length > 1 && e.geometry.map(P);
  if (!pts || !pts.some(inside)) continue;
  const ring = pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 0.05 ? pts.slice(0, -1) : null;
  if (t.building && ring) {
    take([turned(toC(ring))], 'house');
    if (!/^(house|apartments|residential|detached|roof)$/.test(t.building)) take(wide(ring, YARD, 'etClosedPolygon'), 'open'); // nothing made up stands in a schoolyard or a churchyard
  }
  else if (t.highway && !(t.area === 'yes' && ring)) {
    if (/^(track|path|steps)$/.test(t.highway) || t.tunnel === 'yes') continue;
    const half = /^(trunk|primary)/.test(t.highway) ? 6.2 : /^(secondary|tertiary)/.test(t.highway) ? 5.2 : /^(service|footway|cycleway)$/.test(t.highway) ? 1.8 : t.highway === 'pedestrian' ? 3 : 3.9;
    take(wide(pts, half), 'street');
    if (/^(primary|secondary|tertiary|residential|unclassified|living_street|pedestrian)$/.test(t.highway)) streets.push({ pts, half, id: e.id, name: t.name });
  } else if (ring && (t.area === 'yes' || t.amenity === 'parking' || /^(park|garden|pitch|playground|stadium)$/.test(t.leisure) || /^(recreation_ground|cemetery|grass|village_green)$/.test(t.landuse))) take([turned(toC(ring))], /^Πλατεία/.test(t.name || '') ? 'square' : 'open');
}

const houses = [], count = { seen: 0, cut: 0, filled: 0 };
const add = (ring, tags) => (houses.push([ring, tags]), take([turned(toC(ring))], 'house'));
for (const ring of GROUNDS) take([turned(toC(ring))], 'square');
for (const [name, ring] of KNOWN) add(ring, { building: 'yes', name }), take(wide(ring, YARD, 'etClosedPolygon'), 'open');

/** Houses out of a row: cut across its longer side until each piece is one. */
function lots(ring, n = 0) {
  const q = rect(ring), l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  if (area(ring) < BIG || l < WIDE * 1.7 || n > 5) return [ring];
  const t = l < WIDE * 2.6 ? 0.44 + 0.12 * G.rnd(q[0][0], q[0][1], n) : Math.max(1, Math.round((l / WIDE) * 0.5)) / Math.round(l / WIDE), at = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], m = at(q[0], q[1]), k = at(q[3], q[2]);
  const grown = (a, b) => { const d = [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; return (p) => [p[0] + d[0] * 5, p[1] + d[1] * 5]; }, left = grown(q[0], q[1]), right = grown(q[1], q[0]), up = [(q[3][0] - q[0][0]), (q[3][1] - q[0][1])], u = Math.hypot(...up), far = (p, s) => [p[0] + (up[0] / u) * 5 * s, p[1] + (up[1] / u) * 5 * s];
  return [[far(left(q[0]), -1), far(m, -1), far(k, 1), far(left(q[3]), 1)], [far(m, -1), far(right(q[1]), -1), far(right(q[2]), 1), far(k, 1)]].flatMap((half) => clip('ctIntersection', [turned(toC(ring))], [turned(toC(half))]).map(back).filter((r) => area(r) > 25).flatMap((r) => lots(r, n + 1)));
}
for (const line of fs.readFileSync(path.join(RAW, 'overture.ndjson'), 'utf8').trim().split('\n')) {
  const { src, ring } = JSON.parse(line);
  if (!/^Microsoft/.test(src)) continue; // the rest is what we have already
  const r = ring.slice(0, -1).map(([lon, lat]) => P({ lon, lat }));
  if (!inside(middle(r))) continue;
  const left = clip('ctDifference', [turned(toC(r))], near(r, ['house', 'street', 'square'])).filter((c) => ClipperLib.Clipper.Area(c) > 0).map(back).sort((a, b) => area(b) - area(a))[0];
  if (!left || area(left) < 14) continue;
  const row = lots(ClipperLib.Clipper.CleanPolygon(toC(left), 25).map((p) => [p.X / SC, p.Y / SC]));
  count.seen++, count.cut += row.length - 1;
  for (const h of row) if (h.length > 2) add(h, { building: 'yes' });
}

const dist = (x, z) => Math.hypot(x - FILL.at[0], z - FILL.at[1]);
for (const { pts, half, id } of streets.sort((a, b) => a.id - b.id)) for (let k = 1; k < pts.length; k++) {
  const [a, b] = [pts[k - 1], pts[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  if (l < 10 || dist(...a) > FILL.none) continue;
  for (const s of [-1, 1]) for (let u = 1; u < l - 9; ) {
    const r = (n) => G.rnd(id % 1e6 + k * 97, Math.round(u * 10), n * 2 + s), w = Math.min(10 + 6 * r(1), l - u), deep = 10.5 + 4 * r(2), v = half + 1.6, at = (p, q) => [a[0] + d[0] * p - d[1] * q * s, a[1] + d[1] * p + d[0] * q * s];
    const lot = [at(u, v), at(u + w, v), at(u + w, v + deep), at(u, v + deep)], share = (FILL.none - dist(...at(u, v))) / (FILL.none - FILL.all);
    const free = r(3) < 0.85 * share && !clip('ctIntersection', [turned(toC(lot))], near(lot)).length;
    if (free) add(lot, { building: 'yes' }), count.filled++;
    u += free ? w + (r(4) < 0.75 ? 0.05 : 3) : 2;
  }
}

// Numbers the Greek way: odd on the left, even on the right, from the end of the street that is nearer to the square
const segs = new G.Hash(40), byName = new Map(), key = (p) => p.map((v) => Math.round(v * 5)).join();
for (const s of streets) if (s.name) byName.set(s.name, [...(byName.get(s.name) || []), s]);
for (const [name, list] of byName) {
  const next = new Map(), far = new Map();
  for (const { pts } of list) for (let k = 1; k < pts.length; k++) for (const [p, q] of [[pts[k - 1], pts[k]], [pts[k], pts[k - 1]]]) next.set(key(p), [...(next.get(key(p)) || []), [q, Math.hypot(q[0] - p[0], q[1] - p[1])]]);
  const ends = list.flatMap((s) => [s.pts[0], s.pts.at(-1)]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  for (const e of ends) { // a street may be in several pieces: those further out go on where the last one ended
    if (far.has(key(e))) continue;
    const open = [[Math.max(0, ...far.values()), e]];
    while (open.length) {
      const [d, p] = open.sort((a, b) => b[0] - a[0]).pop();
      if (far.has(key(p))) continue;
      far.set(key(p), d);
      for (const [q, l] of next.get(key(p))) if (!far.has(key(q))) open.push([d + l, q]);
    }
  }
  for (const { pts } of list) for (let k = 1; k < pts.length; k++) {
    let [a, b] = [pts[k - 1], pts[k]];
    if (far.get(key(a)) > far.get(key(b))) [a, b] = [b, a];
    segs.insert(...box([a, b]), { a, b, from: far.get(key(a)), name });
  }
}
let numbered = 0;
const used = new Set();
for (const [ring, tags] of houses) {
  const [x, z] = middle(ring);
  if (tags.name || area(ring) < 45 || G.rnd(Math.round(x), Math.round(z), 5) > NUMBERED) continue;
  let best = null, bd = 26;
  for (const s of segs.query(x - 26, z - 26, x + 26, z + 26)) {
    const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], l = Math.hypot(dx, dz) || 1, u = Math.max(0, Math.min(l, ((x - s.a[0]) * dx + (z - s.a[1]) * dz) / l)), d = Math.hypot(s.a[0] + (dx * u) / l - x, s.a[1] + (dz * u) / l - z);
    if (d < bd) (bd = d), (best = { s, at: s.from + u, right: dx * (z - s.a[1]) - dz * (x - s.a[0]) > 0 });
  }
  if (!best) continue;
  const n = 2 * Math.floor(best.at / 13) + (best.right ? 2 : 1), id = best.s.name + n;
  if (n > 399 || used.has(id)) continue;
  used.add(id), numbered++;
  Object.assign(tags, { 'addr:street': best.s.name, 'addr:housenumber': String(n) });
}

const elements = houses.map(([ring, tags], i) => ({ type: 'way', id: FIRST + i, tags, geometry: [...ring, ring[0]].map(([x, z]) => ({ lat: +G.toLat(z).toFixed(8), lon: +G.toLon(x).toFixed(8) })) }));
fs.writeFileSync(path.join(RAW, MINE), JSON.stringify({ elements }));
console.log(`${CITY.id}: ${count.seen} houses from the air, ${count.cut} more by cutting up rows, ${count.filled} made up along the streets of the centre, ${numbered} with a number`);
