// Turns raw OpenStreetMap + elevation data into game-ready files in public/map/, or public/map-<city>/ with CITY=<city>.
//   height.bin        Int16 terrain grid (dm)
//   graph.json        drivable road graph with street names
//   places.json       real street addresses and landmarks passengers can ask for
//   stops.json        bus stops on streets one can drive along: [edge, side (1 = on the right for who goes along it, -1 = on the left), dm along it, x dm, z dm, has a shelter, name, lines]; * is a trolleybus
//   decks.json        bridges over water or over other streets, in a city that has some: see decks.mjs
//   c/<cx>_<cz>.bin   one 250 m chunk: surfaces, kerbs, buildings, trees, cars, signs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Worker } from 'node:worker_threads';
import ClipperLib from 'clipper-lib';
import pngjs from 'pngjs';
import * as G from './geo.mjs';
import { CITY } from './cities.mjs';
import { TOWN } from './towns.mjs';
import { ramparts } from './ramparts.mjs';
import { shore } from './sea.mjs';
import { decks, overhead } from './decks.mjs';
import { river } from './river.mjs';
import { landmarks as modelled, MODELLED } from './landmarks.mjs';
import { famous as recognisable } from './famous.mjs';
import { PLANE, busLanes, treeKind, treeOf } from './streets.mjs';
import { lights } from './lights.mjs';
import { churches } from './churches.mjs';
import { country, FIELD, MEADOW } from './country.mjs';
import { signs } from './signs.mjs';
import { COURT, walls } from './cemetery.mjs';
import { covered, finish as metro, GONE, open as cuttings, railway, stations, unnamed } from './rail.mjs';
import { tram } from './tram.mjs';
import { lay } from '../src/game/tram.js';
import { ZEBRA } from '../src/game/nav.js';
import { beside, number, places, stops } from './stops.mjs';

const RAW = path.resolve(CITY.raw);
const OUT = path.resolve('public', CITY.map);
const t0 = Date.now();
const log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);

// ---------------------------------------------------------------- load
const els = new Map();
const tiles = fs.readdirSync(RAW).filter((f) => /^tile_\d_\d\.json$/.test(f));
for (const f of tiles)
  for (const e of JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')).elements) els.set(e.type[0] + e.id, e);
// what the first download did not ask for (see fetch-osm.mjs): the outlines of three cemeteries, and what stands beside the streets
if (TOWN.extra) {
  const { elements, nodes } = JSON.parse(fs.readFileSync(new URL(TOWN.extra, import.meta.url), 'utf8'));
  for (const [what, list] of Object.entries(nodes)) {
    const [kind, value] = what.split('=');
    for (const [id, lat, lon, dir] of list)
      elements.push({ type: 'node', id, lat, lon, tags: { ...(value ? { traffic_sign: kind, maxspeed: value } : { highway: kind }), ...(kind === 'crossing' && { crossing: 'marked' }), ...(dir && { direction: dir > 0 ? 'forward' : 'backward' }) } });
  }
  for (const e of elements) if (!els.has(e.type[0] + e.id)) els.set(e.type[0] + e.id, e);
}
if (TOWN.drop) for (const [k, e] of els) if (TOWN.drop(e)) els.delete(k);
if (TOWN.mend) for (const e of els.values()) Object.assign(e.tags ?? {}, TOWN.mend(e)); // slips in the map data
TOWN.amend?.(els);
for (const [k, [tags, ring]] of (TOWN.areas || []).entries()) els.set(`w${-1 - k}`, { type: 'way', id: -1 - k, tags, geometry: [...ring, ring[0]].map(([x, z]) => ({ lat: G.toLat(z), lon: G.toLon(x) })) });
log(`${CITY.id}: ${tiles.length} tiles, ${els.size} elements`);
const P = (p) => [G.toX(p.lon), G.toZ(p.lat)];
// a city may leave out the country around it: whatever lies wholly outside this ring
if (TOWN.keep) for (const [id, e] of els) if (!(e.type === 'node' ? [e] : e.geometry || (e.members || []).flatMap((m) => m.geometry || [])).some((p) => p && G.pointInRing(...P(p), TOWN.keep))) els.delete(id);

// Joins way fragments into closed rings.
function stitch(parts) {
  const segs = parts.map((g) => g.map((p) => [p.lon, p.lat]));
  const key = (p) => p[0].toFixed(7) + ',' + p[1].toFixed(7);
  const rings = [];
  while (segs.length) {
    let ring = segs.shift();
    let grew = true;
    while (key(ring[0]) !== key(ring[ring.length - 1]) && grew) {
      grew = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i], end = key(ring[ring.length - 1]);
        if (key(s[0]) === end) ring = ring.concat(s.slice(1));
        else if (key(s[s.length - 1]) === end) ring = ring.concat(s.slice(0, -1).reverse());
        else continue;
        segs.splice(i, 1);
        grew = true;
        break;
      }
    }
    if (ring.length > 3 && key(ring[0]) === key(ring[ring.length - 1]))
      rings.push(ring.slice(0, -1).map(([lon, lat]) => [G.toX(lon), G.toZ(lat)]));
  }
  return rings;
}
const boundaryRel = JSON.parse(fs.readFileSync(path.join(RAW, 'boundary.json'), 'utf8')).elements[0];
// a municipality can be many times the town it is named after, mostly fields and villages: then tools/towns.mjs says where the town ends
const boundary = TOWN.limits || TOWN.edge || stitch(boundaryRel.members.filter((m) => m.type === 'way' && m.role === 'outer').map((m) => m.geometry))
  .sort((a, b) => Math.abs(G.ringArea(b)) - Math.abs(G.ringArea(a)))[0];
// A town that is drawn only as far as its own edge: whole chunks up to there, and beyond them the houses as they look from afar, without streets.
const part = new Set();
if (TOWN.edge)
  for (let i = 0; i < G.NCX; i++) for (let j = 0; j < G.NCZ; j++) {
    const x = G.X0 + i * G.CHUNK, z = G.Z0 + j * G.CHUNK;
    if ([0.1, 0.5, 0.9].some((u) => [0.1, 0.5, 0.9].some((v) => G.pointInRing(x + u * G.CHUNK, z + v * G.CHUNK, boundary)))) part.add(i + '_' + j);
  }
const drawn = (x, z) => !TOWN.edge || part.has(Math.floor((x - G.X0) / G.CHUNK) + '_' + Math.floor((z - G.Z0) / G.CHUNK));
if (TOWN.edge)
  for (const [key, e] of [...els]) {
    if (e.type !== 'way' || !e.tags?.highway || !e.geometry) continue;
    const on = e.geometry.map((p) => drawn(...P(p)));
    if (on.every(Boolean)) continue;
    els.delete(key);
    // what is left of it, in one piece or several
    for (let a = 0, n = 0; a < on.length; a++) {
      if (!on[a]) continue;
      let b = a;
      while (on[b + 1]) b++;
      if (b > a) els.set(`${key}/${n}`, { ...e, id: e.id + n++ / 16, nodes: e.nodes?.slice(a, b + 1), geometry: e.geometry.slice(a, b + 1) });
      a = b;
    }
  }
log(TOWN.limits || TOWN.edge ? 'town area km2' : 'municipality area km2', (Math.abs(G.ringArea(boundary)) / 1e6).toFixed(2));

// ---------------------------------------------------------------- terrain
const Z = 13;
const dem = new Map();
for (const f of fs.readdirSync(path.join(RAW, 'dem'))) {
  const [, x, y] = f.match(/^13_(\d+)_(\d+)\.png$/) || [];
  if (x) dem.set(x + '_' + y, pngjs.PNG.sync.read(fs.readFileSync(path.join(RAW, 'dem', f))));
}
function demAt(lon, lat) {
  const n = 256 * 2 ** Z;
  const r = (lat * Math.PI) / 180;
  const px = ((lon + 180) / 360) * n - 0.5;
  const py = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n - 0.5;
  const get = (i, j) => {
    const t = dem.get((i >> 8) + '_' + (j >> 8));
    if (!t) throw new Error(`no DEM tile for ${lon},${lat}`);
    const o = ((j & 255) * 256 + (i & 255)) * 4;
    return t.data[o] * 256 + t.data[o + 1] + t.data[o + 2] / 256 - 32768;
  };
  const i = Math.floor(px), j = Math.floor(py), u = px - i, v = py - j;
  return (get(i, j) * (1 - u) + get(i + 1, j) * u) * (1 - v) + (get(i, j + 1) * (1 - u) + get(i + 1, j + 1) * u) * v;
}
const N = G.HNX * G.HNZ, LEVEL = TOWN.level || 0; // metres above the sea that count as nothing: the water of a city lies at 0, also that of a river, or of a lake up in the mountains
const raw = new Float32Array(N);
for (let j = 0; j < G.HNZ; j++)
  for (let i = 0; i < G.HNX; i++) raw[j * G.HNX + i] = demAt(G.toLon(G.X0 + i * G.CELL), G.toLat(G.Z0 + j * G.CELL)) - LEVEL;
function blur(src, sigma) {
  const r = Math.ceil(sigma * 3);
  const k = [];
  let sum = 0;
  for (let i = -r; i <= r; i++) sum += k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma));
  const pass = (s, dx, dz) => {
    const o = new Float32Array(N);
    for (let j = 0; j < G.HNZ; j++)
      for (let i = 0; i < G.HNX; i++) {
        let a = 0;
        for (let q = -r; q <= r; q++) {
          const ii = Math.min(Math.max(i + q * dx, 0), G.HNX - 1);
          const jj = Math.min(Math.max(j + q * dz, 0), G.HNZ - 1);
          a += s[jj * G.HNX + ii] * k[q + r];
        }
        o[j * G.HNX + i] = a / sum;
      }
    return o;
  };
  return pass(pass(src, 1, 0), 0, 1);
}
// The source is a surface model, so rooftops make flat districts lumpy. Smooth hard
// where the land is flat and lightly on real hills (Lycabettus, Acropolis).
const sea = shore({ els, P, stitch, log }), smooth = sea ? sea.blur(blur) : blur;
if (TOWN.roofs) {
  // and blocks of seven floors lift a whole district. What stands there goes off again, in the share that the data has of it
  const built = new Float32Array(N);
  for (const e of els.values()) {
    const t = e.tags || {}, ring = e.type === 'way' && t.building && e.geometry?.length > 3 && e.geometry.map(P);
    if (!ring) continue;
    const x = ring.reduce((s, p) => s + p[0], 0) / ring.length, z = ring.reduce((s, p) => s + p[1], 0) / ring.length, i = Math.round((x - G.X0) / G.CELL), j = Math.round((z - G.Z0) / G.CELL), high = parseFloat(t.height) || 3.2 * (parseFloat(t['building:levels']) || TOWN.floors(x, z, 0.5, 0.5)[0]);
    if (i >= 0 && j >= 0 && i < G.HNX && j < G.HNZ) built[j * G.HNX + i] += (Math.abs(G.ringArea(ring)) * Math.min(high, 40)) / G.CELL ** 2;
  }
  blur(built, 1.3).forEach((h, k) => (raw[k] -= TOWN.roofs * h));
}
const soft = smooth(raw, 3.2);
const fine = smooth(raw, 0.55);
const heights = new Float32Array(N);
for (let j = 0; j < G.HNZ; j++)
  for (let i = 0; i < G.HNX; i++) {
    const k = j * G.HNX + i;
    const gx = soft[j * G.HNX + Math.min(i + 1, G.HNX - 1)] - soft[j * G.HNX + Math.max(i - 1, 0)];
    const gz = soft[Math.min(j + 1, G.HNZ - 1) * G.HNX + i] - soft[Math.max(j - 1, 0) * G.HNX + i];
    const slope = Math.hypot(gx, gz) / (2 * G.CELL);
    let t = Math.min(Math.max((slope - 0.1) / 0.18, 0), 1);
    t = t * t * (3 - 2 * t);
    heights[k] = Math.round((soft[k] * (1 - t) + fine[k] * t) * 10) / 10;
  }
TOWN.ground(heights);
sea?.settle(heights);
const H = G.makeHeight(heights);
log('terrain:', Object.entries(TOWN.peaks).map(([n, [lon, lat]]) => `${n} ${H(G.toX(lon), G.toZ(lat)).toFixed(0)} m`).join('; '));

// ---------------------------------------------------------------- buildings
const NO_WALLS = new Set(['roof', 'column', 'ruins', 'construction', 'greenhouse', 'no', 'carport', 'canopy']);
function cleanRing(r) {
  let out = r.filter((p, i) => {
    const q = r[(i + r.length - 1) % r.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.25;
  });
  out = out.filter((p, i) => {
    const a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length];
    const cross = (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0]);
    return Math.abs(cross) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) > 0.12;
  });
  return out;
}
const buildings = [], kiosks = [];
for (const e of els.values()) {
  const t = e.tags || {};
  if (!t.building || e.type === 'node' || NO_WALLS.has(t.building) || GONE.has(e.type[0] + e.id) || TOWN.gone?.has(e.type[0] + e.id)) continue;
  if (TOWN.skip?.test(t.name || '') && !t.shop && t.tourism !== 'hotel') continue; // custom models
  let rings;
  if (e.type === 'way') {
    if (!e.geometry || e.geometry.length < 4) continue;
    rings = [e.geometry.slice(0, -1).map(P)];
  } else {
    const ways = (e.members || []).filter((m) => m.type === 'way' && m.geometry);
    const outer = stitch(ways.filter((m) => m.role !== 'inner').map((m) => m.geometry));
    const inner = stitch(ways.filter((m) => m.role === 'inner').map((m) => m.geometry));
    if (!outer.length) continue;
    outer.sort((a, b) => Math.abs(G.ringArea(b)) - Math.abs(G.ringArea(a)));
    rings = [outer[0], ...inner.filter((r) => G.pointInRing(r[0][0], r[0][1], outer[0]))];
  }
  rings = rings.map(cleanRing).filter((r) => r.length >= 3);
  if (!rings.length) continue;
  const area = Math.abs(G.ringArea(rings[0]));
  if (area < 9 || rings[0].length > 400) continue;
  if ((t.building === 'kiosk' || t.shop === 'kiosk') && area < 48) {
    // a periptero, not a house: keep its place, size and direction
    const r = rings[0], cx = r.reduce((s, p) => s + p[0], 0) / r.length, cz = r.reduce((s, p) => s + p[1], 0) / r.length;
    let best = 0, a = 0;
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l > best) (best = l), (a = Math.atan2(q[1] - p[1], q[0] - p[0]));
    });
    kiosks.push({ x: cx, z: cz, name: '', kind: 3, a, w: Math.min(Math.max(best, 2.4), 4.6) });
    continue;
  }
  // Outer ring has positive (x,z) shoelace area, so outward normal = (dz, -dx); holes are reversed.
  rings = rings.map((r, i) => (G.ringArea(r) > 0 === (i === 0) ? r : r.slice().reverse()));
  let cx = 0, cz = 0;
  for (const p of rings[0]) (cx += p[0]), (cz += p[1]);
  cx /= rings[0].length;
  cz /= rings[0].length;
  const seed = Number(e.id % 32749);
  const r1 = G.rnd(seed, 1), r2 = G.rnd(seed, 2);
  // style: 0 apartment block, 1 neoclassical / old house, 2 office, 3 industrial, 4 church, 5 public
  const b = t.building;
  let style = 0;
  if (/^(church|chapel|cathedral|monastery)$/.test(b) || t.amenity === 'place_of_worship') style = 4;
  else if (/^(industrial|warehouse|garage|garages|hangar|shed|service|train_station)$/.test(b)) style = 3;
  else if (/^(office|commercial|hotel|retail)$/.test(b) || t.tourism === 'hotel' || t.office) style = 2;
  else if (/^(school|university|hospital|public|civic|government|museum|college)$/.test(b) || t.tourism === 'museum') style = 5;
  const old = TOWN.old(cx, cz) || t.historic || (!TOWN.rebuilt?.(cx, cz) && G.noise(cx, cz, 260, 5) > 0.62 && r1 < 0.35) || r1 < 0.045;
  if (style === 0 && old && area < 420) style = 1;
  // stone-fronted hotels, banks and offices of the old centre
  if (TOWN.rich.test(t.name || '') && area > 150) style = 7;
  else if ((style === 0 || style === 2) && area > 260 && TOWN.grand(cx, cz) && r1 > 0.8) style = 7;
  const alike = style !== 4 && TOWN.alike?.(cx, cz); // where every house is an old one, however large
  if (alike) style = 1;
  if ((style === 0 || style === 2) && TOWN.quaint?.(cx, cz)) style = 1; // hotels and big houses too
  let levels = parseFloat(t['building:levels']);
  let height = parseFloat(t.height);
  if (!(levels > 0 && levels < 40)) {
    if (style === 1) levels = TOWN.storeys?.(cx, cz, area, r2) || 2 + (r2 > 0.72 ? 1 : 0) - (area < 60 ? 1 : 0);
    else if (style === 3) levels = area > 300 ? 2 : 1;
    else if (style === 4) levels = area > 260 ? 3 : 2;
    else if (style === 5) levels = 3 + (r2 > 0.6 ? 1 : 0);
    else if (area < 32) levels = 1;
    else {
      let most;
      [levels, most] = TOWN.floors(cx, cz, G.noise(cx, cz, 330, 9), r2);
      if (area > 180) levels += 0.7;
      if (area < 70) levels -= 1.6;
      if (area > 1800 && !/apartments|office|hotel/.test(b)) levels = Math.min(levels, 4);
      levels = Math.min(Math.max(Math.round(levels), 1), most);
    }
  }
  levels = Math.max(1, Math.round(levels));
  if (TOWN.low(cx, cz)) (levels = 1), (height = NaN);
  if (alike && levels > 3) (levels = 3), (height = NaN);
  if (!(height > 2 && height < 130)) height = levels * 3.1 + (levels > 1 || style !== 0 ? 1.0 : 0.3);
  buildings.push({ id: e.type[0] + e.id, rings, cx, cz, area, seed, style, levels, height, name: t.name || '' });
}
log('buildings', buildings.length);
const bHash = new G.Hash(40);
for (const b of buildings) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const [x, z] of b.rings[0]) (x0 = Math.min(x0, x)), (z0 = Math.min(z0, z)), (x1 = Math.max(x1, x)), (z1 = Math.max(z1, z));
  b.bb = [x0, z0, x1, z1];
  bHash.insert(x0, z0, x1, z1, b);
}
const insideBuilding = (x, z, except) => {
  for (const b of bHash.query(x, z, x, z))
    if (b !== except && x >= b.bb[0] && x <= b.bb[2] && z >= b.bb[1] && z <= b.bb[3] && G.pointInRing(x, z, b.rings[0])) return b;
  return null;
};

// ---------------------------------------------------------------- roads -> graph
const CLASS = {
  motorway: [0, 6.5, 90], trunk: [0, 6.5, 80], primary: [1, 5.2, 60], secondary: [2, 4.6, 50], tertiary: [3, 4.0, 50],
  unclassified: [4, 3.4, 40], residential: [4, 3.4, 40], living_street: [5, 2.8, 20], service: [6, 2.2, 20], road: [4, 3.2, 40],
};
const ways = [];
const peds = [];
const nodeUse = new Map();
for (const e of els.values()) {
  const t = e.tags || {};
  if (e.type !== 'way' || !t.highway || !e.geometry || !e.nodes) continue;
  if (TOWN.walkers?.test(t.name || '') && CLASS[t.highway]?.[0] > 3) t.highway = 'pedestrian';
  const cls = CLASS[t.highway.replace(/_link$/, '')];
  const pts = e.geometry.map(P);
  if (!cls) {
    if (/^(pedestrian|footway|path|steps|cycleway|track)$/.test(t.highway) && !overhead(t) && !/^(sidewalk|crossing)$/.test(t.footway || '') && t.tunnel !== 'yes' && t.indoor !== 'yes')
      peds.push({ pts, kind: t.highway, area: t.area === 'yes' && pts.length > 3, main: t.highway === 'pedestrian' || /asphalt|concrete|paving|paved/.test(t.surface || '') });
    continue;
  }
  if (t.area === 'yes' || t.tunnel === 'yes' && t.highway === 'service') continue;
  let one = /^(yes|1|true)$/.test(t.oneway || '') || t.junction === 'roundabout' || /motorway|trunk/.test(t.highway) && t.oneway !== 'no' ? 1 : 0;
  let nodes = e.nodes;
  let p = pts;
  if (t.oneway === '-1') {
    one = 1;
    nodes = nodes.slice().reverse();
    p = p.slice().reverse();
  }
  const lanes = parseInt(t.lanes) || 0;
  let hw = cls[1];
  if (lanes) hw = Math.max((lanes * 3.15 + (cls[0] >= 3 ? 2.2 : 0.8)) / 2, cls[0] >= 5 ? 2 : 2.9);
  else if (one && cls[0] <= 2) hw = 3.6;
  if (/_link$/.test(t.highway)) hw = Math.min(hw, 3);
  ways.push({
    nodes, pts: p, cls: cls[0], speed: parseInt(t.maxspeed) || cls[2], hw, one, lanes,
    name: (t.name || '').trim(), en: (t['name:en'] || t.int_name || '').trim(),
    tags: t,
    priv: /^(private|no)$/.test(t.access || t.motor_vehicle || ''), wire: t.trolley_wire === 'yes' ? 1 : 0, bus: t.oneway === '-1' ? 0 : busLanes(t),
  });
  nodes.forEach((n, i) => nodeUse.set(n, (nodeUse.get(n) || 0) + (i === 0 || i === nodes.length - 1 ? 2 : 1)));
}
const names = [['', '']];
const nameIdx = new Map([['', 0]]);
const gNodes = [];
const gNodeOf = new Map();
const edges = [];
const nodeId = (osm, p) => {
  let i = gNodeOf.get(osm);
  if (i === undefined) {
    i = gNodes.length;
    gNodeOf.set(osm, i);
    gNodes.push({ x: p[0], z: p[1], e: [] });
  }
  return i;
};
for (const w of ways) {
  let ni = nameIdx.get(w.name);
  if (ni === undefined) {
    ni = names.length;
    nameIdx.set(w.name, ni);
    names.push([w.name, w.en]);
  } else if (w.en && !names[ni][1]) names[ni][1] = w.en;
  let start = 0;
  for (let i = 1; i < w.nodes.length; i++) {
    if (nodeUse.get(w.nodes[i]) < 2 && i !== w.nodes.length - 1) continue;
    const pts = w.pts.slice(start, i + 1);
    let len = 0;
    for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (len > 0.3) {
      const a = nodeId(w.nodes[start], pts[0]), b = nodeId(w.nodes[i], pts[pts.length - 1]);
      const ed = { i: edges.length, a, b, pts, len, cls: w.cls, name: ni, one: w.one, lanes: w.lanes, hw: w.hw, speed: w.speed, priv: w.priv, wire: w.wire, bus: w.bus, tags: w.tags };
      edges.push(ed);
      gNodes[a].e.push(ed);
      gNodes[b].e.push(ed);
    }
    start = i;
  }
}
log('graph nodes', gNodes.length, 'edges', edges.length, 'km', (edges.reduce((s, e) => s + e.len, 0) / 1000).toFixed(0));

// Fit each road to the real gap between the buildings on both sides.
function along(pts, d) {
  for (let k = 1; k < pts.length; k++) {
    const dx = pts[k][0] - pts[k - 1][0], dz = pts[k][1] - pts[k - 1][1];
    const l = Math.hypot(dx, dz);
    if (d <= l || k === pts.length - 1) {
      const t = Math.min(d / (l || 1), 1);
      return [pts[k - 1][0] + dx * t, pts[k - 1][1] + dz * t, dx / (l || 1), dz / (l || 1)];
    }
    d -= l;
  }
}
for (const e of edges) {
  const gaps = [];
  const n = Math.max(2, Math.min(8, Math.round(e.len / 12)));
  for (let k = 0; k < n; k++) {
    const [x, z, dx, dz] = along(e.pts, (e.len * (k + 0.5)) / n);
    let gap = 14;
    for (const s of [-1, 1])
      for (let d = 1; d < gap; d += 0.4)
        if (insideBuilding(x - dz * d * s, z + dx * d * s)) {
          gap = d;
          break;
        }
    gaps.push(gap);
  }
  gaps.sort((a, b) => a - b);
  e.gap = gaps[Math.floor(gaps.length * 0.3)];
  const walk = e.cls >= 5 ? 0.3 : 1.3;
  let hw = Math.min(e.hw, e.gap - walk);
  // A quiet street with room gets kerbside parking on both sides.
  if (!e.lanes && e.cls === 4 && e.gap > 7) hw = Math.min(4.3, e.gap - 2.2);
  e.hw = Math.max(Math.round(hw * 10) / 10, e.cls >= 5 ? 1.8 : 2.4);
  e.walk = Math.min(Math.max(e.gap - e.hw, 1.2), e.cls <= 2 ? 3.6 : 2.4);
  // Narrow one-way streets have cars left along the right-hand side, nearly everywhere: metres they take.
  e.park = e.one && !(e.lanes > 1) && !e.priv && e.cls >= 3 && e.cls <= 5 && e.hw >= 2.5 && e.hw < 3.1 && e.len > 18 && G.rnd(e.name || e.i, 71) < 0.8 ? 1.9 : 0;
}

// Largest strongly connected component: everywhere in it is reachable while obeying one-ways.
const out = gNodes.map(() => []);
const rev = gNodes.map(() => []);
for (const e of edges) {
  if (e.priv) continue;
  out[e.a].push(e.b);
  rev[e.b].push(e.a);
  if (!e.one) {
    out[e.b].push(e.a);
    rev[e.a].push(e.b);
  }
}
const flood = (adj, s) => {
  const seen = new Uint8Array(gNodes.length);
  const st = [s];
  seen[s] = 1;
  while (st.length) for (const v of adj[st.pop()]) if (!seen[v]) (seen[v] = 1), st.push(v);
  return seen;
};
let best = null, bestN = 0;
for (let s = 0; s < gNodes.length && bestN < gNodes.length * 0.4; s += 97) {
  const f = flood(out, s), r = flood(rev, s);
  let n = 0;
  const m = f.map((v, i) => (v && r[i] ? (n++, 1) : 0));
  if (n > bestN) (best = m), (bestN = n);
}
for (const e of edges) e.main = !e.priv && best[e.a] && best[e.b] ? 1 : 0;
log('connected nodes', bestN, 'of', gNodes.length);

let eHash;
const hashEdges = () => {
  eHash = new G.Hash(50);
  for (const e of edges)
    for (let k = 1; !e.deck && k < e.pts.length; k++) {
      const [ax, az] = e.pts[k - 1], [bx, bz] = e.pts[k];
      eHash.insert(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), { e, k });
    }
};
hashEdges();
function nearestEdge(x, z, R, ok) {
  let bd = R, hit = null;
  for (const s of eHash.query(x - R, z - R, x + R, z + R)) {
    if (ok && !ok(s.e)) continue;
    const [ax, az] = s.e.pts[s.k - 1], [bx, bz] = s.e.pts[s.k];
    const dx = bx - ax, dz = bz - az;
    const t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0), 1);
    const d = Math.hypot(ax + dx * t - x, az + dz * t - z);
    if (d < bd) (bd = d), (hit = { e: s.e, k: s.k, t, d, x: ax + dx * t, z: az + dz * t });
  }
  return hit;
}

// ---------------------------------------------------------------- traffic signals
for (const n of gNodes) n.deg = n.e.filter((e) => e.cls < 6).length;
const dm = (v) => Math.round(v * 10);
const graph = (sides) => ({
  names,
  nodes: gNodes.map((n) => (n.sig ? [dm(n.x), dm(n.z), n.cl, +n.axis.toFixed(2)] : [dm(n.x), dm(n.z)])),
  // a, b, class, name, oneway, half-width dm, speed, main, lanes, [x,z,...], pavement dm, parked cars dm, where people walk (see sides), bus lanes (see streets.mjs) plus 4 under trolley wires
  edges: edges.map((e) => [e.a, e.b, e.cls, e.name, e.one, dm(e.hw), e.speed, e.main, e.lanes, e.pts.flatMap((p) => [dm(p[0]), dm(p[1])]), dm(e.walk), dm(e.park), sides?.[e.i] || 0, ...(e.bus || e.wire ? [e.bus + 4 * e.wire] : [])]),
  boundary: boundary.flatMap((p) => [dm(p[0]), dm(p[1])]),
  ...(trams && { tram: trams.data }),
});
let trams = null;
const nav = lights({ els, nodes: gNodes, edges, P, nearestEdge, graph, log });
const above = decks({ edges, H, log }); // nothing stands on these: from here on the hash does not know them
hashEdges(); // some streets are in two now
const { want: signposts, zebras } = signs({ els, nodes: gNodes, edges, P, nearestEdge, log });
// the tram: where its tracks fit, and what waits for it
const RAIL = path.join(RAW, 'rail.json'), rails = fs.existsSync(RAIL) ? JSON.parse(fs.readFileSync(RAIL, 'utf8')).elements : [];
const STOPS = path.join(RAW, 'stops.json'), HALTS = fs.existsSync(STOPS) ? JSON.parse(fs.readFileSync(STOPS, 'utf8')).elements : (log('no stops.json in ' + CITY.raw + ', so no bus stops: npm run fetch'), []);
const alongside = { near: (x, z, R) => nav.hash.query(x - R, z - R, x + R, z + R), inB: insideBuilding, nodes: nav.nodes }, railLines = railway(rails, alongside);
trams = tram(rails, alongside);
if (trams) lay(trams.data, nav), log('tram', trams.data.lines.map((l) => `${l.to} ${l.stops.length} stops`).join(', '), 'tracks moved by up to', trams.moved.toFixed(1), 'm');

// ---------------------------------------------------------------- places
const inTown = (x, z) => G.pointInRing(x, z, boundary);
const streets = new Map();
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ').replace(/[^\p{L}\p{N}]/gu, '');
names.forEach((n, i) => n[0] && streets.set(norm(n[0]), i));
const addresses = [];
const seenAddr = new Set();
for (const el of els.values()) {
  const t = el.tags;
  if (!t?.['addr:housenumber'] || !t['addr:street']) continue;
  const num = t['addr:housenumber'].split(/[;,]/)[0].trim();
  if (!/^\d{1,3}[\p{L}]?$/u.test(num)) continue;
  const si = streets.get(norm(t['addr:street']));
  if (si === undefined) continue;
  const p = el.type === 'node' ? P(el) : el.geometry ? P(el.geometry[0]) : null;
  if (!p || !inTown(...p)) continue;
  const key = si + '|' + num;
  if (seenAddr.has(key)) continue;
  const n = nearestEdge(p[0], p[1], 45, (e) => e.main && e.cls < 6 && e.name === si);
  if (!n) continue;
  seenAddr.add(key);
  addresses.push([si, num, Math.round(n.x * 10), Math.round(n.z * 10), n.e.i, Math.round(p[0] * 10), Math.round(p[1] * 10)]);
}
// Where nobody has mapped the numbers of a street, its houses are counted: odd ones on the left, even ones on the right, from the end nearest the middle of the town.
if (TOWN.count) {
  const mapped = new Set(addresses.map((a) => a[0])), rows = new Map();
  for (const b of buildings) {
    if (b.style === 3 || b.area < 40 || !inTown(b.cx, b.cz)) continue;
    const n = nearestEdge(b.cx, b.cz, 30, (e) => e.main && e.cls < 6 && e.name && !mapped.has(e.name) && !TOWN.count.test(names[e.name][0]));
    if (n) (rows.get(n.e.name) || rows.set(n.e.name, []).get(n.e.name)).push({ b, n });
  }
  for (const [si, row] of rows) {
    const far = (r) => Math.hypot(r.n.x, r.n.z), from = row.reduce((a, r) => (far(r) < far(a) ? r : a)), to = row.reduce((a, r) => { const d = (q) => Math.hypot(q.n.x - from.n.x, q.n.z - from.n.z); return d(r) > d(a) ? r : a; });
    const u = [to.n.x - from.n.x, to.n.z - from.n.z], next = [1, 2];
    for (const { b, n } of row.sort((p, q) => (p.n.x - q.n.x) * u[0] + (p.n.z - q.n.z) * u[1])) {
      const right = (b.cx - n.x) * -u[1] + (b.cz - n.z) * u[0] > 0 ? 1 : 0;
      addresses.push([si, String(next[right]), Math.round(n.x * 10), Math.round(n.z * 10), n.e.i, Math.round(b.cx * 10), Math.round(b.cz * 10)]);
      next[right] += 2;
    }
  }
  log('addresses counted in', rows.size, 'streets without mapped numbers');
}
// Where hardly any house has its number in the data, they are counted out: from the end of the street that is nearer to the middle, odd on the left and even on the right.
if (TOWN.counted) {
  const rows = new Map();
  for (const b of buildings) {
    if (b.area < 60 || ![0, 1, 2].includes(b.style) || !inTown(b.cx, b.cz)) continue;
    const n = nearestEdge(b.cx, b.cz, 32, (e) => e.main && e.cls < 6 && e.name);
    if (n) rows.get(n.e.name)?.push({ b, n }) ?? rows.set(n.e.name, [{ b, n }]);
  }
  for (const [si, row] of rows) {
    const from = row.reduce((a, r) => (Math.hypot(r.n.x, r.n.z) < Math.hypot(a.n.x, a.n.z) ? r : a)).n, last = [-1, 0];
    for (const { b, n } of row.sort((p, q) => Math.hypot(p.n.x - from.x, p.n.z - from.z) - Math.hypot(q.n.x - from.x, q.n.z - from.z))) {
      const right = (n.x - from.x) * (b.cz - n.z) - (n.z - from.z) * (b.cx - n.x) > 0 ? 1 : 0, num = String((last[right] += 2));
      if (!seenAddr.has(si + '|' + num)) seenAddr.add(si + '|' + num), addresses.push([si, num, Math.round(n.x * 10), Math.round(n.z * 10), n.e.i, Math.round(b.cx * 10), Math.round(b.cz * 10)]);
    }
  }
}
const landmarks = [];
const seenName = new Set();
for (const el of els.values()) {
  const t = el.tags;
  if (!t?.name) continue;
  let kind = null;
  if (t.tourism === 'museum') kind = 'museum';
  else if (t.tourism === 'hotel') kind = 'hotel';
  else if (t.amenity === 'theatre') kind = 'theatre';
  else if (t.amenity === 'cinema') kind = 'cinema';
  else if (t.amenity === 'hospital') kind = 'hospital';
  else if (t.amenity === 'university') kind = 'university';
  else if (t.railway === 'station') kind = 'station';
  else if (t.leisure === 'stadium') kind = 'stadium';
  if (!kind || seenName.has(t.name)) continue;
  const p = el.type === 'node' ? P(el) : el.geometry ? P(el.geometry[0]) : null;
  if (!p || !inTown(...p)) continue;
  const n = nearestEdge(p[0], p[1], 90, (e) => e.main && e.cls < 6 && e.name);
  if (!n) continue;
  seenName.add(t.name);
  landmarks.push([t.name, t['name:en'] || '', kind, n.e.name, Math.round(n.x * 10), Math.round(n.z * 10), n.e.i]);
}
// Places everybody there knows.
const famous = [], missing = [];
for (const [name, kind, to, en, about, entrance] of TOWN.famous) {
  // `about` (lat, lon) settles names that several places share, or that the map data lacks
  const near = about && P({ lat: about[0], lon: about[1] });
  let hit = null;
  for (const el of els.values()) {
    const t = el.tags;
    if (t?.name !== name || (kind && ![t.railway, t.tourism, t.leisure].includes(kind))) continue;
    if (t.tourism === 'hotel' || t.shop || t.amenity === 'restaurant') continue;
    const g = el.geometry || (el.members || []).flatMap((m) => m.geometry || []);
    const p = el.type === 'node' ? P(el) : g.length ? g.map(P).reduce((a, q) => [a[0] + q[0] / g.length, a[1] + q[1] / g.length], [0, 0]) : null;
    if (p && inTown(...p) && (!near || Math.hypot(p[0] - near[0], p[1] - near[1]) < 400)) {
      hit = p;
      break;
    }
  }
  hit ??= near;
  // drop off at the entrance when it is given, not at the middle of the grounds
  const door = entrance ? P({ lat: entrance[0], lon: entrance[1] }) : hit;
  const n = door && nearestEdge(door[0], door[1], 260, (e) => e.main && e.cls < 5 && e.name);
  if (!n) missing.push(name);
  else famous.push([to, en, Math.round(n.x * 10), Math.round(n.z * 10), n.e.i, Math.round(hit[0] * 10), Math.round(hit[1] * 10)]);
}
log('addresses', addresses.length, 'landmarks', landmarks.length, 'famous', famous.length, 'missing', missing.join(', ') || 'none');

// ---------------------------------------------------------------- landscape
const parks = [];
for (const e of els.values()) {
  const t = e.tags || {};
  let kind = null;
  if (/^(park|garden|playground)$/.test(t.leisure) || /^(grass|village_green|recreation_ground|cemetery|meadow)$/.test(t.landuse)) kind = 1;
  if (/^(wood|scrub)$/.test(t.natural) || t.landuse === 'forest') kind = 2;
  if (/^(pitch)$/.test(t.leisure)) kind = 3;
  if (t.natural === 'water' && !(t.name && (t.name === TOWN.water || t.name === TOWN.lake))) kind = 4; // those two are drawn as a sea is
  if (t.natural === 'bare_rock' || (TOWN.sand && /^(beach|sand)$/.test(t.natural))) kind = 5;
  if (t.landuse === 'cemetery') kind = 6;
  if (TOWN.farms && t.landuse === 'farmland') kind = FIELD;
  if (!kind || t.building) continue;
  const rings = e.type === 'way' ? (e.geometry?.length > 3 ? [e.geometry.map(P)] : []) : stitch((e.members || []).filter((m) => m.type === 'way' && m.geometry && m.role !== 'inner').map((m) => m.geometry));
  if (TOWN.paved?.test(t.name || '')) for (const r of rings) peds.push({ pts: r, kind: 'pedestrian', area: true, main: true }); // called a lawn or a park on the map, and paved
  else for (const r of rings) if (Math.abs(G.ringArea(r)) > 20) parks.push({ ring: r, kind, few: e.id >= 9e12 }); // few trees on the land that tools/houses/volos.mjs found empty
}
// open ground that the map leaves blank
for (const [ring, kind] of TOWN.green || []) parks.push({ ring, kind });
// Outside the middle of a small town what nobody has built on is not paved: meadows and yards, in patches with round corners. MEADOW has grass, and only a tree here and there.
if (TOWN.meadows) {
  const D = 20, built = new G.Hash(40), strips = [], SC = 100, add = (x0, x1, z) => strips.push([[x0, z], [x1, z], [x1, z + D], [x0, z + D]].map(([x, y]) => ({ X: x * SC, Y: y * SC })));
  for (const b of buildings) built.insert(...b.bb, b);
  for (let z = G.Z0; z < G.Z0 + G.NCZ * G.CHUNK; z += D)
    for (let x = G.X0, from = null; x <= G.X0 + G.NCX * G.CHUNK; x += D) {
      const c = [x + D / 2, z + D / 2], free = drawn(...c) && TOWN.meadows(...c) && !sea?.at(...c) && !built.query(x - 5, z - 5, x + D + 5, z + D + 5).size;
      if (free) from ??= x;
      else if (from !== null) add(from, x, z), (from = null);
    }
  const { JoinType, EndType, PolyFillType, ClipType, PolyType } = ClipperLib, c = new ClipperLib.Clipper(), whole = new ClipperLib.Paths();
  c.AddPaths(strips, PolyType.ptSubject, true), c.Execute(ClipType.ctUnion, whole, PolyFillType.pftNonZero, PolyFillType.pftNonZero);
  const round = (paths, d) => { const o = new ClipperLib.ClipperOffset(2, 60), out = new ClipperLib.Paths(); o.AddPaths(paths, JoinType.jtRound, EndType.etClosedPolygon), o.Execute(out, d * SC); return out; };
  // as squares of a chunk, so that a hole in one of them is cut open at the edge of its square
  const soft = round(round(whole, -8), 8);
  for (const k of part) {
    const [i, j] = k.split('_').map(Number), x = G.X0 + i * G.CHUNK, z = G.Z0 + j * G.CHUNK;
    const cut = (paths, x0, z0, q) => { const c = new ClipperLib.Clipper(), out = new ClipperLib.Paths(); c.AddPaths(paths, PolyType.ptSubject, true), c.AddPath([[x0, z0], [x0 + q, z0], [x0 + q, z0 + q], [x0, z0 + q]].map(([a, b]) => ({ X: a * SC, Y: b * SC })), PolyType.ptClip, true), c.Execute(ClipType.ctIntersection, out, PolyFillType.pftNonZero, PolyFillType.pftNonZero); return out; };
    const here = cut(soft, x, z, G.CHUNK), q = G.CHUNK / 5;
    for (let u = 0; u < 5; u++) for (let v = 0; v < 5; v++) {
      for (const r of cut(here, x + u * q, z + v * q, q)) if (ClipperLib.Clipper.Area(r) > 30 * SC * SC) parks.push({ ring: r.map((p) => [p.X / SC, p.Y / SC]), kind: MEADOW });
    }
  }
}
// where the open ground of a town is grass: what of it is paved all the same
const paved = TOWN.pavement && [...TOWN.pavement, ...[...els.values()].filter((e) => e.type === 'way' && e.geometry?.length > 3 && (e.tags?.amenity === 'parking' || e.tags?.place === 'square' || e.tags?.aeroway === 'apron')).map((e) => e.geometry.map(P))];
if (TOWN.country) parks.push(...country(buildings));
for (const ring of sea?.beaches || []) parks.push({ ring, kind: 5 }); // drawn like rock, which src/world/materials.js makes sand of
for (const ring of TOWN.woods || []) parks.push({ ring, kind: 2 });
// cemeteries: narrow paths, small low houses, a wall round everything
const resting = parks.filter((p) => p.kind === 6), atRest = (x, z) => resting.some((p) => G.pointInRing(x, z, p.ring));
for (const p of peds) if (!p.main && !p.area && p.kind !== 'steps' && atRest(...p.pts[p.pts.length >> 1])) p.kind = 'path';
for (const b of buildings) if (b.style === 0 && atRest(b.cx, b.cz)) (b.style = 1), (b.levels = 1), (b.height = Math.min(b.height, 4.5));
if (CITY.id === 'athens') peds.push({ pts: COURT, kind: 'pedestrian', area: true, main: true });
const fences = walls({ parks, peds, edges, inside: insideBuilding, low: [...els.values()].filter((e) => e.type === 'way' && e.tags?.barrier === 'wall' && e.geometry).map((e) => e.geometry.map(P)), log });
const old = ramparts({ els, edges, peds, inside: insideBuilding, P, log });
const stream = river(TOWN.river, { els, P, edges, peds, inside: insideBuilding, buildings, H, log });
fences.push(...old.fences, ...(sea?.quay || []), ...(stream?.fences || []));
const trees = [];
for (const e of els.values()) if (e.type === 'node' && e.tags?.natural === 'tree') trees.push([...P(e), TOWN.tree?.(...P(e), G.rnd(Number(e.id % 32749), 9)) ?? treeKind(e.tags, G.rnd(Number(e.id % 32749), 8))]);
for (const [x, z] of [...(stream?.trees || []), ...(TOWN.planes || [])]) if (!trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < 6)) trees.push([x, z, PLANE]);
trees.push(...(TOWN.trees || []));

// Business signs, placed on the nearest wall.
const pois = [];
for (const e of els.values()) {
  const t = e.tags;
  if (e.type !== 'node' || !t?.name || !(t.shop || t.amenity || t.tourism)) continue;
  if (/^(bench|parking|bicycle_parking|post_box|atm|drinking_water|fountain|waste_basket|telephone|parking_entrance|artwork|information|attraction|viewpoint)$/.test(t.amenity || t.tourism || '')) continue;
  const p = P(e);
  const kind = t.amenity === 'pharmacy' ? 1 : /^(cafe|bar|pub|restaurant|fast_food)$/.test(t.amenity || '') ? 2 : t.shop === 'kiosk' ? 3 : t.amenity === 'bank' ? 4 : t.tourism === 'hotel' ? 5 : 0;
  pois.push({ x: p[0], z: p[1], name: t.name.slice(0, 26), kind });
}
pois.push(...kiosks);
log('parks', parks.length, 'trees', trees.length, 'pois', pois.length);

// ---------------------------------------------------------------- write shared files
const quick = process.argv.includes('--famous'); // only landmarks.json, while working on a recipe
if (!quick) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'c'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'height.bin'), Buffer.from(Int16Array.from(heights, (h) => Math.round(h * 10)).buffer));
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(buildings.map((b) => [b.id, b.rings[0].flat().map((v) => +v.toFixed(1)), +b.height.toFixed(1), +H(b.cx, b.cz).toFixed(1)])));
modelled(els, buildings, { stitch, P, H, file: path.join(OUT, 'landmarks.json'), log });
recognisable(buildings, { H, file: path.join(OUT, 'landmarks.json'), log });
if (quick) process.exit(0);
if (sea) fs.writeFileSync(path.join(OUT, 'sea.json'), JSON.stringify(sea.file()));
if (TOWN.decks) fs.writeFileSync(path.join(OUT, 'decks.json'), JSON.stringify(above));
if (stream) fs.writeFileSync(path.join(OUT, 'river.json'), JSON.stringify(stream.file));
if (old.lines.length) fs.writeFileSync(path.join(OUT, 'ramparts.json'), JSON.stringify(old.lines));
fs.writeFileSync(path.join(OUT, 'places.json'), JSON.stringify({ addresses, landmarks, famous, churches: churches(els, P) }));

// Every building as a simple box for the distant skyline, grouped by square kilometre.
{
  const SUP = 4; // chunks per side of a group
  const groups = new Map();
  for (const b of buildings) {
    const ci = Math.floor((b.cx - G.X0) / G.CHUNK), cj = Math.floor((b.cz - G.Z0) / G.CHUNK);
    if (ci < 0 || cj < 0 || ci >= G.NCX || cj >= G.NCZ || b.area < 25 || b.style === MODELLED) continue;
    let bl = 0, ang = 0;
    const r = b.rings[0];
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l > bl) (bl = l), (ang = Math.atan2(q[1] - p[1], q[0] - p[0]));
    });
    const c = Math.cos(ang), s = Math.sin(ang);
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [x, z] of r) {
      const u = x * c + z * s, v = -x * s + z * c;
      (u0 = Math.min(u0, u)), (u1 = Math.max(u1, u)), (v0 = Math.min(v0, v)), (v1 = Math.max(v1, v));
    }
    const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
    const x = um * c - vm * s, z = um * s + vm * c;
    // Shrink the box so its area matches the true footprint.
    const k = Math.sqrt(Math.min(1, b.area / ((u1 - u0) * (v1 - v0))));
    const key = Math.floor(ci / SUP) + '_' + Math.floor(cj / SUP);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(Math.round(x * 5), Math.round(z * 5), Math.round((u1 - u0) * k * 10), Math.round((v1 - v0) * k * 10), Math.round(ang * 1000), Math.round(b.height * 10), Math.round(H(b.cx, b.cz) * 10), G.tintIndex(b.seed, b.style));
  }
  const flat = [], idx = [];
  for (const [, v] of groups) {
    idx.push([flat.length / 8, v.length / 8]);
    for (const n of v) flat.push(n);
  }
  fs.writeFileSync(path.join(OUT, 'far.bin'), Buffer.from(Int16Array.from(flat).buffer));
  fs.writeFileSync(path.join(OUT, 'far.json'), JSON.stringify(idx));
}
// Land cover on the terrain grid, for ground seen from far away.
{
  const cover = new Uint8Array(N);
  if (paved) for (let j = 0; j < G.HNZ; j++) for (let i = 0; i < G.HNX; i++) { const x = G.X0 + i * G.CELL, z = G.Z0 + j * G.CELL; if (![...bHash.query(x - 9, z - 9, x + 9, z + 9)].length && !paved.some((p) => G.pointInRing(x, z, p))) cover[j * G.HNX + i] = 1; }
  for (const p of TOWN.country ? [...parks].sort((a, b) => (b.kind === FIELD) - (a.kind === FIELD)) : parks) { // fields that country.mjs found lie under everything else
    const xs = p.ring.map((q) => q[0]), zs = p.ring.map((q) => q[1]);
    const i0 = Math.max(0, Math.ceil((Math.min(...xs) - G.X0) / G.CELL)), i1 = Math.min(G.HNX - 1, Math.floor((Math.max(...xs) - G.X0) / G.CELL));
    const j0 = Math.max(0, Math.ceil((Math.min(...zs) - G.Z0) / G.CELL)), j1 = Math.min(G.HNZ - 1, Math.floor((Math.max(...zs) - G.Z0) / G.CELL));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) if (G.pointInRing(G.X0 + i * G.CELL, G.Z0 + j * G.CELL, p.ring)) cover[j * G.HNX + i] = p.kind === MEADOW || (p.kind === FIELD && TOWN.country) ? 1 : p.kind;
  }
  sea?.wet.forEach((w, k) => w && (cover[k] = 7));
  fs.writeFileSync(path.join(OUT, 'cover.bin'), cover);
}
// The mountains and sea around the city: a coarse 60 km grid.
{
  const z10 = new Map();
  for (const f of fs.readdirSync(path.join(RAW, 'dem'))) {
    const m = f.match(/^10_(\d+)_(\d+)\.png$/);
    if (m) z10.set(m[1] + '_' + m[2], pngjs.PNG.sync.read(fs.readFileSync(path.join(RAW, 'dem', f))));
  }
  const grid = (x0, z0, step, nx, nz) => {
    const far = new Int16Array(nx * nz);
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const lon = G.toLon(x0 + i * step), lat = G.toLat(z0 + j * step);
        const k = 256 * 1024, r = (lat * Math.PI) / 180;
        const px = Math.floor(((lon + 180) / 360) * k), py = Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * k);
        const t = z10.get((px >> 8) + '_' + (py >> 8));
        if (!t) continue;
        const o = ((py & 255) * 256 + (px & 255)) * 4;
        const h = t.data[o] * 256 + t.data[o + 1] + t.data[o + 2] / 256 - 32768;
        far[j * nx + i] = h > CITY.peak ? 0 : TOWN.lake ? (sea?.at(x0 + i * step, z0 + j * step) ? 0 : Math.max(1, Math.round(h - LEVEL))) : Math.max(-5, Math.round(h - LEVEL)); // anything higher is a data void; up in the mountains only the lake is water
      }
    return Buffer.from(far.buffer);
  };
  fs.writeFileSync(path.join(OUT, 'backdrop.bin'), grid(-30000, -30000, 500, 121, 121));
  if (CITY.range) fs.writeFileSync(path.join(OUT, 'range.bin'), grid(CITY.range.x, CITY.range.z, CITY.range.step, CITY.range.nx, CITY.range.nz));
}

// ---------------------------------------------------------------- chunks (parallel)
const M = 30; // margin around a chunk so shapes match across seams
const bins = new Map();
const bin = (x0, z0, x1, z1, field, v) => {
  for (let i = Math.floor((x0 - M - G.X0) / G.CHUNK); i <= Math.floor((x1 + M - G.X0) / G.CHUNK); i++)
    for (let j = Math.floor((z0 - M - G.Z0) / G.CHUNK); j <= Math.floor((z1 + M - G.Z0) / G.CHUNK); j++) {
      if (i < 0 || j < 0 || i >= G.NCX || j >= G.NCZ) continue;
      const k = i + '_' + j;
      let c = bins.get(k);
      if (!c) bins.set(k, (c = { i, j, edges: [], buildings: [], peds: [], parks: [], trees: [], pois: [], nodes: [], lights: [], stopLines: [], crossings: [], fences: [], signposts: [], holes: [], clear: [], halts: [], sea: [] }));
      c[field].push(v);
    }
};
const bbOf = (pts) => pts.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
for (const e of edges) {
  if (e.deck) continue;
  // Clear distance needed at each end so markings and parking stop before the junction.
  const trim = (n) => {
    if (n.deg < 3) return n.sig ? 6 : 0;
    let m = 0;
    for (const o of n.e) if (o !== e) m = Math.max(m, o.hw);
    return m + 1.6;
  };
  const a = gNodes[e.a], b = gNodes[e.b];
  bin(...bbOf(e.pts), 'edges', {
    i: e.i, pts: e.pts, cls: e.cls, hw: e.hw, walk: e.walk, one: e.one, lanes: e.lanes, len: e.len, gap: e.gap, park: e.park,
    ta: trim(a), tb: trim(b), sa: +(a.sig && a.deg > 2), sb: +(b.sig && b.deg > 2), name: e.name, da: a.deg, db: b.deg, bus: e.bus, wire: e.wire, tree: treeOf(names[e.name][0], e.cls, e.i),
  });
}
for (const b of buildings) bin(...b.bb, 'buildings', b);
for (const p of peds) bin(...bbOf(p.pts), 'peds', p);
for (const p of parks) bin(...bbOf(p.ring), 'parks', p);
for (const p of trees) bin(p[0], p[1], p[0], p[1], 'trees', p);
for (const f of fences) bin(Math.min(f[0], f[2]), Math.min(f[1], f[3]), Math.max(f[0], f[2]), Math.max(f[1], f[3]), 'fences', f);
for (const p of pois) bin(p.x, p.z, p.x, p.z, 'pois', p);
for (const p of signposts) if (!above.some((d) => d.pts.some((v, k) => k % 3 === 0 && Math.hypot(v / 10 - p.x, d.pts[k + 2] / 10 - p.z) < d.hw + 3))) bin(p.x, p.z, p.x, p.z, 'signposts', p);
for (const p of zebras) bin(p.x, p.z, p.x, p.z, 'crossings', p);
gNodes.forEach((n, id) => {
  if (n.deg < 3) return;
  const arms = n.e.filter((e) => e.cls < 6).map((e) => {
    const p = e.a === id ? e.pts : e.pts.slice().reverse();
    const [x, z] = along(p, Math.min(8, e.len));
    return { ang: Math.atan2(z - n.z, x - n.x), hw: e.hw, len: e.len, name: names[e.name], cls: e.cls };
  });
  bin(n.x, n.z, n.x, n.z, 'nodes', { id, x: n.x, z: n.z, arms });
});
gNodes.forEach((n) => {
  if (!n.sig || n.deg > 2) return;
  const e = n.e.find((e) => e.cls < 6), [, , dx, dz] = along(gNodes[e.a] === n ? e.pts : e.pts.slice().reverse(), 0.1);
  bin(n.x, n.z, n.x, n.z, 'crossings', { x: n.x, z: n.z, dx, dz, hw: Math.min(...n.e.filter((e) => e.cls < 6).map((e) => e.hw)) });
});

const pool = Array.from({ length: Math.min(8, os.cpus().length - 1) }, () => new Worker(new URL('./chunk-worker.mjs', import.meta.url), { workerData: { heights, out: path.join(OUT, 'c') } }));
/** Shares out the jobs; each is made only when somebody is free for it. */
const share = (jobs, make, each) => Promise.all(pool.map((w) => new Promise((resolve, reject) => {
  const next = () => (jobs.length ? w.postMessage(make(jobs.pop())) : resolve());
  w.removeAllListeners();
  w.on('message', (m) => (each(m), next()));
  w.on('error', reject);
  next();
})));

// the lights first, one junction at a time: they have to know the streets for some way around, and the trees have to know about them
const byLight = new Map();
nav.stops.forEach((s) => byLight.has(s.cl) ? byLight.get(s.cl).push(s) : byLight.set(s.cl, [s]));
const placed = [], tracks = (trams?.strips || []).map((ring) => ({ rings: [ring], bb: bbOf(ring) })); // no post may stand on the tracks of the tram
for (const t of tracks) bin(...t.bb, 'clear', t);
for (const ring of TOWN.open || []) bin(...bbOf(ring), 'clear', { rings: [ring], bb: bbOf(ring) });
await share([...byLight.values()], (list) => {
  const stops = list.map((s) => {
    const e = edges[s.e.i], pts = s.way.flatMap(([q, d], k) => (d > 0 ? edges[q.i].pts : edges[q.i].pts.slice().reverse()).slice(k ? 1 : 0)), n = nav.nodes[s.node];
    return { id: nav.stops.indexOf(s), pts, s: s.s, m: s.m, zebra: s.zebra, cross: n.deg < 3, cl: s.cl, ph: s.ph, hw: e.hw, one: e.one, cls: e.cls, lanes: s.dir > 0 ? s.e.fwd : s.e.bwd };
  });
  const [x0, z0, x1, z1] = bbOf(stops.flatMap((s) => [along(s.pts, s.s), s.pts.at(-1)])).map((v, i) => v + (i < 2 ? -60 : 60));
  return { stops, edges: [...new Set([...eHash.query(x0, z0, x1, z1)].map((s) => s.e))], buildings: [...bHash.query(x0, z0, x1, z1), ...tracks.filter(({ bb }) => bb[0] < x1 && bb[2] > x0 && bb[1] < z1 && bb[3] > z0)] };
}, (m) => placed.push(...m.lights));
for (const l of placed) bin(...bbOf([l.sight.slice(0, 2), l.sight.slice(2)]), 'lights', l);
for (const s of nav.stops) {
  // the line itself, across the half of the street that leads to the lights
  const [x, z, dx, dz] = nav.at(s.e, s.s + 0.7, s.dir), l0 = s.e.one ? 0.3 - s.e.hw : 0.1, l1 = s.e.hw - 0.3;
  bin(x, z, x, z, 'stopLines', [x - dz * l0, z + dx * l0, x - dz * l1, z + dx * l1]);
}
const kinds = {}, blind = new Set(nav.stops.map((_, i) => i));
for (const l of placed) (kinds[l.kind] = (kinds[l.kind] || 0) + 1), blind.delete(l.stop);
log('lights', placed.length, 'on', placed.filter((l) => !l.bare).length, 'posts,', placed.filter((l) => l.arm).length, 'with an arm', JSON.stringify(kinds), 'places that go by the light of another lane:', blind.size);

// the stairs of the metro next: they keep clear of the lights, and whatever else stands on the pavement keeps clear of them
const deep = [], under = [];
const shareStations = (list, to) => share(list, (station) => {
  const [x0, z0, x1, z1] = bbOf(station.mid || [...station.ents, ...station.lifts].map((e) => [e.x, e.z])).map((v, i) => v + (i < 2 ? -70 : 70)), here = (p) => p[0] > x0 && p[0] < x1 && p[1] > z0 && p[1] < z1;
  return { station, edges: [...new Set([...eHash.query(x0, z0, x1, z1)].map((s) => s.e))], buildings: [...bHash.query(x0, z0, x1, z1)], posts: placed.map((l) => [l.x, l.z]).filter(here), shut: [...deep.flatMap(([S, at]) => covered(S, at, 1)), ...(trams?.strips || [])].filter((r) => r.some(here)) };
}, (m) => to.push([m.station, m.at]));
await shareStations(cuttings(rails, els.values()), deep);
{
  const known = stations(rails, els.values());
  await shareStations([...known, ...unnamed(known, deep)], under);
  const all = metro([...deep, ...under].sort((a, b) => a[0].x - b[0].x), bin, railLines), sum = (k) => all.stations.reduce((s, o) => s + o[k].length, 0);
  fs.writeFileSync(path.join(OUT, 'rail.json'), JSON.stringify(all));
  log('metro', all.stations.length, 'stations,', sum('ents'), 'stairs,', sum('lifts'), 'lifts,', sum('signs'), 'signs, in the open', all.open.map((o) => o.name + ' ' + o.runs.map((r) => (r[1] - r[0]) * 4 + 'm').join('+')).join(', '), 'and', railLines.reduce((n, r) => n + r.length - 1, 0) * 8, 'm of railway');
}
// then the stops of the buses, clear of those stairs and of the tram. Trees, lamps and all the rest have to leave room for them
{
  const near = beside(eHash), laid = new Map([...bins.values()].flatMap((c) => c.edges.map((e) => [e.i, e]))), areas = new Map(), halts = [];
  const ends = ({ i }) => { const e = laid.get(i), z = e.len > ZEBRA; return [e.ta + (e.sa && z ? 4.8 : 0.8), e.tb + (e.sb && z ? 4.8 : 0.8)]; };
  const asked = stops(HALTS, near);
  for (const s of asked) {
    const k = Math.floor((s.x - G.X0) / G.CHUNK) + '_' + Math.floor((s.z - G.Z0) / G.CHUNK);
    if (bins.has(k)) areas.has(k) ? areas.get(k).push(s) : areas.set(k, [s]);
  }
  await share([...areas], ([k, list]) => {
    const c = bins.get(k), by = (x0, z0, x1, z1, m) => list.some((s) => x0 < s.x + m && x1 > s.x - m && z0 < s.z + m && z1 > s.z - m);
    return { ...c, edges: c.edges.filter((e) => by(...bbOf(e.pts), 70)), buildings: [...c.buildings, ...c.clear].filter((b) => by(...b.bb, 40)), ask: list.map((s) => ({ id: s.id, name: s.name, lines: s.lines, roof: s.roof, places: places(s, near, ends, along) })) };
  }, (m) => halts.push(...m.halts));
  halts.sort((a, b) => a.id - b.id);
  const roofs = number(halts, (i) => edges[i].name);
  for (const s of halts) bin(s.x, s.z, s.x, s.z, 'halts', s);
  const reach = halts.filter((s) => edges[s.e].main);
  fs.writeFileSync(path.join(OUT, 'stops.json'), JSON.stringify(reach.map((s) => [s.e, s.side, dm(s.d), dm(s.x), dm(s.z), +s.roof, s.name, s.lines.join(' ')])));
  log('bus stops', halts.length, 'of', asked.length, 'with a shelter', roofs, 'of', asked.filter((s) => s.roof).length, 'on streets one can drive along', reach.length);
}

if (sea) for (const c of bins.values()) {
  const x = G.X0 + c.i * G.CHUNK, z = G.Z0 + c.j * G.CHUNK;
  c.sea = sea.part(x - M, z - M, x + G.CHUNK + M, z + G.CHUNK + M).map((r) => r.map((p) => [p.X / 100, p.Y / 100]));
}
if (stream) for (const c of bins.values()) {
  const x = G.X0 + c.i * G.CHUNK, z = G.Z0 + c.j * G.CHUNK;
  c.sea.push(...stream.part(x - M, z - M, x + G.CHUNK + M, z + G.CHUNK + M));
}
if (paved) for (const c of bins.values()) { const x = G.X0 + c.i * G.CHUNK, z = G.Z0 + c.j * G.CHUNK; c.paved = paved.filter((r) => { const b = bbOf(r); return b[0] < x + G.CHUNK && b[2] > x && b[1] < z + G.CHUNK && b[3] > z; }); }
const jobs = [...bins.values()].filter((c) => (c.edges.length || c.buildings.length) && (!TOWN.edge || part.has(c.i + '_' + c.j)));
const total = jobs.length;
const index = [];
const stats = {}, paths = edges.map(() => null);
await share(jobs, (c) => c, (m) => {
  index.push([m.i, m.j]);
  for (const k in m.stats) stats[k] = (stats[k] || 0) + m.stats[k];
  for (let q = 0; q < m.paths.length; q += 4) ((paths[m.paths[q]] ??= { 1: [], [-1]: [] })[m.paths[q + 1]][m.paths[q + 2]] = m.paths[q + 3]);
});
for (const w of pool) w.terminate();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index.sort((a, b) => a[0] - b[0] || a[1] - b[1])));
log('chunks', total, JSON.stringify(stats));

// The longest unbroken stretch of pavement on each side: from, to (along the street), nearest and furthest distance from the kerb, all in dm.
let walkable = 0, wanted = 0;
const sides = paths.map((P, i) => {
  if (edges[i].cls < 5) wanted += 2 * edges[i].len;
  if (!P) return 0;
  const out = [];
  for (const s of [1, -1]) {
    let best = null, run = null;
    for (let k = 0; k <= P[s].length; k++) {
      const m = P[s][k] || 0;
      if (run && run.mask & m) (run.mask &= m), (run.to = k);
      else {
        if (run && (!best || run.to - run.from > best.to - best.from)) best = run;
        run = m ? { from: k, to: k, mask: m } : null;
      }
    }
    if (!best || best.to - best.from < 3) { out.push(0, 0, 0, 0); continue; }
    let lo = 0;
    while (!((best.mask >> lo) & 1)) lo++;
    let hi = lo;
    while ((best.mask >> (hi + 1)) & 1) hi++;
    if (edges[i].cls < 5) walkable += (best.to - best.from) * G.STRIDE;
    out.push(dm((best.from + 0.5) * G.STRIDE), dm(Math.min((best.to + 0.5) * G.STRIDE, edges[i].len)), dm(G.STEPS[lo]), dm(G.STEPS[hi]));
  }
  return out[1] || out[5] ? out : 0;
});
log('pavement for people', (walkable / wanted * 100).toFixed(1) + '% of street sides');
fs.writeFileSync(path.join(OUT, 'graph.json'), JSON.stringify(graph(sides)));

