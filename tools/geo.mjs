// Shared constants and helpers for the map pipeline.
// World space: x = metres east, z = metres SOUTH (north is -z), y = up. The origin is the middle of the city: Syntagma, Aristotelous.
import { CITY, here } from './cities.mjs';

export const LAT0 = CITY.lat;
export const LON0 = CITY.lon;
const phi = (LAT0 * Math.PI) / 180;
export const M_LAT = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
export const M_LON = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);

export const toX = (lon) => (lon - LON0) * M_LON;
export const toZ = (lat) => -(lat - LAT0) * M_LAT;
export const toLon = (x) => x / M_LON + LON0;
export const toLat = (z) => -z / M_LAT + LAT0;

export const CHUNK = 250; // metres
export const CELL = 25; // terrain cell, metres
export const X0 = CITY.x0;
export const Z0 = CITY.z0;
export const NCX = CITY.ncx; // chunks in x
export const NCZ = CITY.ncz; // chunks in z
export const HNX = (NCX * CHUNK) / CELL + 1;
export const HNZ = (NCZ * CHUNK) / CELL + 1;

/** Piecewise-linear terrain height: every cell is split along its x+z diagonal. */
export function makeHeight(grid) {
  return (x, z) => {
    let fx = (x - X0) / CELL;
    let fz = (z - Z0) / CELL;
    fx = Math.min(Math.max(fx, 0), HNX - 1.0001);
    fz = Math.min(Math.max(fz, 0), HNZ - 1.0001);
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    fx -= i;
    fz -= j;
    const k = j * HNX + i;
    const a = grid[k], b = grid[k + 1], c = grid[k + HNX], d = grid[k + HNX + 1];
    return fx + fz <= 1 ? a + fx * (b - a) + fz * (c - a) : d + (1 - fx) * (c - d) + (1 - fz) * (b - d);
  };
}

/** Deterministic hash -> [0,1). */
export function rnd(a, b = 0, c = 0) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  h = Math.imul(h, 2246822519);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise, period `s` metres. */
export function noise(x, z, s, seed = 0) {
  const fx = x / s, fz = z / s;
  const i = Math.floor(fx), j = Math.floor(fz);
  const u = fx - i, v = fz - j;
  const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = rnd(i, j, seed), b = rnd(i + 1, j, seed), c = rnd(i, j + 1, seed), d = rnd(i + 1, j + 1, seed);
  return (a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv;
}

export function pointInRing(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const zi = ring[i][1], zj = ring[j][1];
    if (zi > z !== zj > z && x < ((ring[j][0] - ring[i][0]) * (z - zi)) / (zj - zi) + ring[i][0]) inside = !inside;
  }
  return inside;
}

export function ringArea(r) {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
  return a / 2;
}

/** Uniform-grid spatial hash. */
export class Hash {
  constructor(size) {
    this.s = size;
    this.m = new Map();
  }
  insert(x0, z0, x1, z1, v) {
    const s = this.s;
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const k = i * 100003 + j;
        const a = this.m.get(k);
        if (a) a.push(v);
        else this.m.set(k, [v]);
      }
  }
  query(x0, z0, x1, z1) {
    const s = this.s;
    const out = new Set();
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const a = this.m.get(i * 100003 + j);
        if (a) for (const v of a) out.add(v);
      }
    return out;
  }
}

// Facade colours seen around Athens: whites and off-whites above all, then creams, sand and pale greys.
export const TINTS = here({
  athens: [
    0xf4f1ea, 0xf0ebdf, 0xece5d4, 0xf6f4ef, 0xe9e2d3, 0xf5f2e9, 0xe6e4de, 0xefe5cf, 0xe3dfd6, 0xf1eadf, 0xe8dcc4, 0xdedcd6,
    0xe9cfa2, 0xd9b3a0, 0xead9b4, 0xd8bab2, 0xc9d0d2, 0xf2ecdf, // old houses: pale ochre, clay, cream, dusty pink, blue-grey, white
    0xe2d6bd, 0xd6cab2, 0xe6dcc6, 0xd2cabb, // cut stone
    0xd8c9ae, 0xcfc6b6, 0xe2cbb0, 0xcdd1ce, 0xc2bfb7, 0xe6d3a8, 0xdab99c, 0xd9ccc0, // the darker and more colourful minority of apartment blocks
  ],
  // Thessaloniki is warmer: beige, sand and brick-brown blocks, and houses of ochre, indigo and terracotta in the upper town
  thessaloniki: [
    0xefe6d3, 0xe8dcc2, 0xe6d9bd, 0xf1ece0, 0xe4d6bb, 0xeee4cf, 0xddd6c8, 0xead9b8, 0xd9d1c2, 0xecdfc6, 0xe0cfae, 0xe3ddd0,
    0xe0c08a, 0xcf9f88, 0xdecb9f, 0xdbb3a8, 0xaabfca, 0xefe7d6, // old houses: ochre, terracotta, sand, pink, indigo washed out, white
    0xe4d3b2, 0xd8c6a0, 0xe7dabd, 0xd3c4a6, // cut stone and its imitation
    0xc9a57c, 0xbf9f86, 0xddb98f, 0xc4beb2, 0xb08d72, 0xe3c58c, 0xd2a183, 0xcbb7a0, // the darker and more colourful minority of apartment blocks
  ],
  // Kalamata: white and cream blocks built after 1986, and town houses of ochre, rose, sky blue and brick red with white trimmings
  kalamata: [
    0xf5f2ea, 0xf1ebdc, 0xeee4cc, 0xf6f3ec, 0xefe6d0, 0xf3efe6, 0xe9e3d6, 0xf0e2c0, 0xe8e2d4, 0xf4ead2, 0xebdcbc, 0xe6e2d8,
    0xe6bf72, 0xd59a80, 0xebd18f, 0xdcaea2, 0xb3c6d2, 0xf3ece0, // old houses: ochre, brick rose, yellow, pink, light blue, white
    0xe0d2b4, 0xd5c6a4, 0xe5d9c0, 0xcfc3aa, // the stone of the older ones
    0xe2c294, 0xd8a98c, 0xecce8e, 0xc8cfd0, 0xd9c7ae, 0xe9c79a, 0xdcb49c, 0xd2cab8, // the more colourful of the blocks
  ],
});
export const tintIndex = (seed, style) =>
  style === 1 ? 12 + Math.floor(rnd(seed, 40) * 6) : style === 4 ? 5 : style === 7 ? 18 + Math.floor(rnd(seed, 42) * 4) : rnd(seed, 43) < 0.2 ? 22 + Math.floor(rnd(seed, 44) * 8) : Math.floor(rnd(seed, 41) * 12);

// People on the pavement: sampled every STRIDE metres along a street, at these distances from the kerb.
export const STRIDE = 2;
export const STEPS = [0.45, 0.7, 1, 1.4, 1.9, 2.5, 3.2];
/** Squares, quays and the avenue of Kalamata, which are paved all over: x, z, metres. Elsewhere there is earth between the houses. */
export const KALAMATA_PAVED = [[0, 0, 190], [40, -230, 110], [30, -420, 80], [445, -665, 75], [200, -570, 85], [-130, 55, 70], [395, -905, 95], [320, -980, 80], [-20, 1390, 130], [200, 1420, 90], [-370, 1360, 60], [1279, 1510, 50]];
