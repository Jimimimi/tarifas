// Houses that OpenStreetMap does not have yet, for a city where few are drawn: `CITY=volos node tools/houses/volos.mjs`, between fetch and map.
// Reads data/<city>/overture.ndjson, the footprints of Overture Maps (ODbL): one a line, { id, src, height, floors, ring: [[lon, lat], ...] }.
// Most of them were found on aerial pictures by Microsoft: whole rows of houses are often one shape there, and some lie across a street or on a boat.
// Writes them as one more tile, data/<city>/tile_9_9.json, which tools/build-map.mjs reads like all others.
import fs from 'node:fs';
import path from 'node:path';
import ClipperLib from 'clipper-lib';
import { CITY } from '../cities.mjs';
import * as G from '../geo.mjs';
import { rect } from '../site.mjs';
import { TOWN } from '../towns.mjs';

const RAW = path.resolve(CITY.raw), SC = 100, NZ = ClipperLib.PolyFillType.pftNonZero, { etOpenButt, etClosedPolygon } = ClipperLib.EndType;
const FIRST = 9e12; // the number of the first of them: far above any that OpenStreetMap has given
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)], toC = (r) => r.map(([x, z]) => ({ X: Math.round(x * SC), Y: Math.round(z * SC) })), fromC = (r) => r.map((p) => [p.X / SC, p.Y / SC]);
const turned = (r) => (ClipperLib.Clipper.Area(r) > 0 ? r : r.slice().reverse()), size = (r) => Math.abs(ClipperLib.Clipper.Area(r)) / SC ** 2;
const mean = (r) => [0, 1].map((k) => r.reduce((s, p) => s + p[k], 0) / r.length);
const box = (r) => r.reduce((b, p) => [Math.min(b[0], p.X), Math.min(b[1], p.Y), Math.max(b[2], p.X), Math.max(b[3], p.Y)], [1e12, 1e12, -1e12, -1e12]).map((v) => v / SC);
function op(type, subj, clip) {
  const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths();
  c.AddPaths(subj, ClipperLib.PolyType.ptSubject, true);
  if (clip.length) c.AddPaths(clip, ClipperLib.PolyType.ptClip, true);
  c.Execute(ClipperLib.ClipType[type], out, NZ, NZ);
  return out;
}
function offset(paths, d, end) {
  const co = new ClipperLib.ClipperOffset(2, 12), out = new ClipperLib.Paths();
  co.AddPaths(paths, ClipperLib.JoinType.jtMiter, end), co.Execute(out, d * SC);
  return out;
}

// ---- what is there already: houses, streets, squares and parks, and the sea
const els = new Map();
for (const f of fs.readdirSync(RAW).filter((f) => /^tile_\d_\d\.json$/.test(f) && f !== 'tile_9_9.json')) for (const e of JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')).elements) els.set(e.type[0] + e.id, e);
const full = new G.Hash(40), put = (r, what) => full.insert(...box(r), { r, what });
const HALF = { motorway: 5, trunk: 5, primary: 5, secondary: 4.6, tertiary: 4, unclassified: 3.2, residential: 3.2, living_street: 2.8, pedestrian: 2, service: 1.6 }, coast = [], fronts = [];
for (const e of els.values()) {
  const t = e.tags || {}, rings = (e.type === 'relation' ? (e.members || []).filter((m) => m.role === 'outer') : [e]).map((m) => m.geometry?.map(P)).filter((r) => r?.length > 1), kind = t.highway?.replace(/_link$/, '');
  for (const r of rings) {
    const closed = r.length > 3 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.05, area = () => turned(toC(r.slice(0, -1)));
    if (t.natural === 'coastline') coast.push(r);
    else if (t.building && closed) put(area(), /school|church|kindergarten/.test(t.building) || /worship|school|theatre|courthouse/.test(t.amenity) ? 'apart' : 'house');
    else if (kind in HALF && !(t.area === 'yes' && closed)) {
      for (const s of offset([toC(r)], HALF[kind], etOpenButt)) put(s, 'street');
      if (kind !== 'service' && t.tunnel !== 'yes') fronts.push({ r, kind });
    } else if (closed && (t.leisure || t.landuse || t.natural || t.highway || t.man_made)) put(area(), 'open');
  }
}
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
let shore = null;
if (coast.length && TOWN.sea) {
  shore = coast.splice(coast.findIndex((l) => !coast.some((o) => same(o.at(-1), l[0]))), 1)[0].slice();
  for (let k; (k = coast.findIndex((l) => same(l[0], shore.at(-1)))) >= 0; ) shore.push(...coast.splice(k, 1)[0].slice(1));
  shore.push(...TOWN.sea);
}
const around = (r, m = 0) => { const [a, b, c, d] = box(r); return [...full.query(a - m, b - m, c + m, d + m)]; };

const out = [], count = { found: 0, sea: 0, lost: 0, rows: 0, guessed: 0 };
function build(r, more) {
  r = ClipperLib.Clipper.CleanPolygon(r, 20);
  if (r.length < 3 || size(r) < 16) return false;
  r = turned(r), put(r, 'house');
  const pts = fromC(r), id = FIRST + out.length, geometry = [...pts, pts[0]].map(([x, z]) => ({ lat: +G.toLat(z).toFixed(7), lon: +G.toLon(x).toFixed(7) }));
  out.push({ type: 'way', id, nodes: [...pts.map((_, i) => id * 100 + i), id * 100], geometry, tags: { building: 'yes', ...more } });
  return true;
}

// ---- the footprints, cut back from the streets, and long rows shared out among houses
for (const line of fs.readFileSync(path.join(RAW, 'overture.ndjson'), 'utf8').split('\n')) {
  const o = line && JSON.parse(line);
  if (!o || o.src === 'OpenStreetMap') continue;
  count.found++;
  const ring = o.ring.slice(0, -1).map(([lon, lat]) => [G.toX(lon), G.toZ(lat)]), c = mean(ring), r = turned(toC(ring));
  if (shore && G.pointInRing(...c, shore)) { count.sea++; continue; }
  if (TOWN.clear?.(...c)) continue;
  const near = around(r).filter((n) => n.what !== 'open').map((n) => n.r), whole = size(r), left = op('ctDifference', [r], near.length ? near : []).filter((q) => ClipperLib.Clipper.Orientation(q) && size(q) >= 16);
  if (!left.length) { count.lost++; continue; }
  const tags = { ...(whole > 300 && TOWN.works?.(...c) && { building: 'industrial' }), ...(o.floors && { 'building:levels': String(o.floors) }), ...(o.height && { height: String(o.height) }) };
  for (const q of left) {
    if (size(q) < 330 || TOWN.works?.(...c)) { build(q, tags); continue; }
    // plots of a town: about fourteen metres wide, and back to back where the block is deep
    const B = rect(fromC(q)), L = Math.hypot(B[1][0] - B[0][0], B[1][1] - B[0][1]), D = Math.hypot(B[2][0] - B[1][0], B[2][1] - B[1][1]), n = Math.max(1, Math.round(L / 14.5)), m = D > 23 ? Math.max(2, Math.round(D / 15)) : 1;
    const at = (u, v) => [B[0][0] + (B[1][0] - B[0][0]) * u + (B[3][0] - B[0][0]) * v, B[0][1] + (B[1][1] - B[0][1]) * u + (B[3][1] - B[0][1]) * v], cut = (k) => (k <= 0 ? -0.01 : k >= n ? 1.01 : (k + (G.rnd(whole, k, 5) - 0.5) * 0.36) / n);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const cell = turned(toC([at(cut(i), j / m - 0.001), at(cut(i + 1), j / m - 0.001), at(cut(i + 1), (j + 1) / m + 0.001), at(cut(i), (j + 1) / m + 0.001)]));
      for (const s of op('ctIntersection', [q], [cell])) if (size(s) > 24 && build(s, tags)) count.rows++;
    }
  }
}

// ---- where the aerial pictures missed the houses of the centre, streets have a front all the same. These are guesses
if (TOWN.dense) for (const { r, kind } of fronts) for (let k = 1; k < r.length; k++) {
  const [a, b] = [r[k - 1], r[k]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  if (L < 20) continue;
  for (const side of [1, -1]) for (let u = 5, i = 0; u < L - 14; i++) {
    const seed = Math.round(a[0] * 7 + a[1] * 13), w = 11 + 6 * G.rnd(seed, i, side), deep = 11 + 4 * G.rnd(seed, i, side + 7), v0 = HALF[kind] + (kind === 'pedestrian' ? 2 : 2.4);
    const at = (s, v) => [a[0] + d[0] * s - d[1] * v * side, a[1] + d[1] * s + d[0] * v * side], q = turned(toC([at(u, v0), at(u + w, v0), at(u + w, v0 + deep), at(u, v0 + deep)])), c = mean(fromC(q));
    const wide = turned(toC([at(u - 9, v0 - 1), at(u + w + 9, v0 - 1), at(u + w + 9, v0 + deep + 9), at(u - 9, v0 + deep + 9)]));
    const free = TOWN.dense(...c) && !(shore && G.pointInRing(...at(u + w / 2, v0 + deep + 6), shore)) && around(wide).every((n) => !op('ctIntersection', [n.what === 'apart' ? wide : q], [n.r]).some((s) => size(s) > 1));
    if (!free) { u += 2.5; continue; }
    if (build(q)) count.guessed++;
    u += w;
  }
}

// ---- land that nobody built on: grass and dry herbs, where the game would otherwise pave everything. Streets, yards, harbours and the centre keep their stone
const CELL = 100, field = { count: 0, area: 0 }, [W, N, E, S] = [G.X0, G.Z0, G.X0 + G.NCX * G.CHUNK, G.Z0 + G.NCZ * G.CHUNK], sea = shore ? [turned(toC(shore))] : [];
if (TOWN.dense) for (let x = W; x < E; x += CELL) for (let z = N; z < S; z += CELL) {
  if (TOWN.dense(x + CELL / 2, z + CELL / 2) || TOWN.works?.(x + CELL / 2, z + CELL / 2)) continue;
  const cell = turned(toC([[x, z], [x + CELL, z], [x + CELL, z + CELL], [x, z + CELL]])), near = around(cell, 8), by = (what) => near.filter((n) => n.what === what).map((n) => n.r);
  const taken = [...offset([...by('house'), ...by('apart')], 3.5, etClosedPolygon), ...offset(by('street'), 2.6, etClosedPolygon), ...by('open'), ...sea];
  // what is narrower than ten metres is a yard
  const left = offset(offset(op('ctDifference', [cell], taken), -5, etClosedPolygon), 5, etClosedPolygon);
  for (const q of op('ctIntersection', left, [cell])) {
    if (!ClipperLib.Clipper.Orientation(q) || size(q) < 260) continue;
    const pts = fromC(ClipperLib.Clipper.CleanPolygon(q, 30)), id = FIRST + out.length;
    if (pts.length < 3 || TOWN.built?.(...mean(pts))) continue;
    out.push({ type: 'way', id, nodes: [...pts.map((_, i) => id * 100 + i), id * 100], geometry: [...pts, pts[0]].map(([a, b]) => ({ lat: +G.toLat(b).toFixed(7), lon: +G.toLon(a).toFixed(7) })), tags: { landuse: 'meadow' } });
    field.count++, field.area += size(q) / 1e4;
  }
}
fs.writeFileSync(path.join(RAW, 'tile_9_9.json'), JSON.stringify({ elements: out }));
console.log(`${CITY.id}: ${out.length - field.count} houses more, of ${count.found} footprints; ${count.sea} at sea, ${count.lost} where the map has a house or a street, ${count.rows} houses out of long rows, ${count.guessed} guessed; ${field.count} fields, ${field.area.toFixed(0)} ha`);
