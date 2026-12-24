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
  // Patras is plaster in white, cream and a yellow that the sea has washed out; the old houses are ochre, brick rose and a pale blue
  patras: [
    0xf3eee2, 0xf0e6cf, 0xefe2c2, 0xf6f3ec, 0xeadfc6, 0xf2e7cb, 0xe8e4d9, 0xf0dfb8, 0xe4dfd3, 0xf4ecd8, 0xe9d9b6, 0xdfdcd3,
    0xe6bd76, 0xd08a6c, 0xeed59b, 0xdda592, 0xb4c6cf, 0xf3ead6, // old houses: ochre, brick, straw, rose, pale blue, white
    0xe3d7bd, 0xd9ccaf, 0xe9dfc8, 0xcfc5b0, // cut stone
    0xe0b87e, 0xd9a98a, 0xe8c98f, 0xc9cbc4, 0xb9a48c, 0xecd08e, 0xcf9a7c, 0xd6c6ab, // the darker and more colourful minority of apartment blocks
  ],
  // Heraklion is sun-bleached: white, chalk and sand on concrete, with peach, ochre and sea green among the old houses
  heraklion: [
    0xf4f0e6, 0xefe8d8, 0xeae0cb, 0xf6f3ec, 0xe7ddc8, 0xf1e9d6, 0xe3dccd, 0xefe2c4, 0xdfd9cc, 0xf0e6d2, 0xe9d8b8, 0xe2ddd2,
    0xe6c284, 0xd99f7c, 0xecd6a4, 0xdcae9c, 0xb9cbc2, 0xf3ecdc, // old houses: ochre, terracotta, sand, peach, sea green, white
    0xdfc9a0, 0xd5bd92, 0xe5d3af, 0xcdb68e, // the soft yellow limestone of the walls and churches
    0xd9bd95, 0xd3b08a, 0xe6c79a, 0xcbc4b5, 0xc7a888, 0xe8cd97, 0xdcae8a, 0xd8c7ad, // the darker and more colourful minority of apartment blocks
  ],
  // Larissa was built almost at one go, in the sixties and seventies: white, cream and pale yellow plaster, some of it gone grey with the dust of the plain
  larissa: [
    0xf3efe4, 0xefe8d6, 0xf4ecd4, 0xe9e2d0, 0xf6f3ea, 0xece4cd, 0xe5dfd2, 0xf1e6c8, 0xe8e6df, 0xeee0c4, 0xe0dace, 0xf2eee6,
    0xe8cd94, 0xd6a688, 0xeddcb0, 0xdfb9a4, 0xc3cdca, 0xf1ead9, // old houses: ochre, brick pink, sand, rose, grey-green, white
    0xe3d6bb, 0xd8cbb0, 0xe7ddc6, 0xd3cab6, // cut stone and its imitation
    0xe2c58f, 0xd8b99a, 0xcfc8ba, 0xe9d49c, 0xc7b49a, 0xdcc3a6, 0xc9cfc8, 0xd9a88a, // the darker and more colourful minority of apartment blocks
  ],
  // Volos after 1955: white, cream and pale grey, the older houses in ochre and brick rose, and the stone of Pelion
  volos: [
    0xf3efe6, 0xefe8d9, 0xe9e3d6, 0xf5f2ea, 0xe6e0d2, 0xf0e6cd, 0xe3e1da, 0xeadfc8, 0xdedad0, 0xf1ebe0, 0xe7dcc6, 0xe0dfda,
    0xe6c98c, 0xcf9d84, 0xf0eadb, 0xe2bf97, 0xc3b8a4, 0xe9ddc0, // old houses: ochre, brick rose, whitewash, apricot, grey stone, cream
    0xe3d8c0, 0xd8cdb6, 0xe8dfca, 0xd5cbb8, // stone and its imitation
    0xe0c79c, 0xcfc4b2, 0xdcb999, 0xc9d0d0, 0xc4bfb5, 0xe8d39f, 0xd6ab8e, 0xd3cabd, // the darker and more colourful minority of apartment blocks
  ],
  // Ioannina, grey under its rain: off-whites and pale greys, houses in white, ochre and faded rose, and grey limestone from the hills round it
  ioannina: [
    0xefebe1, 0xe6e2d8, 0xe9e0cc, 0xf2efe7, 0xdedbd2, 0xece4d2, 0xd9d6ce, 0xe8dabb, 0xe2ddd2, 0xeadfc8, 0xd3d1ca, 0xe4d8c0,
    0xeae4d6, 0xdcb984, 0xc98f78, 0xe3cfa3, 0xf1ece0, 0xc7bfae, // old houses: white, ochre, faded rose, straw, white again, bare stone
    0xb9b5a8, 0xaca89b, 0xc4bfb1, 0xb3ada0, // limestone
    0xd8c08f, 0xc7b69c, 0xdba98a, 0xb9bab5, 0xc98d72, 0xe0c684, 0xb5aa98, 0xcdb79a, // the darker and more colourful minority of apartment blocks
  ],
  // Chalcis: white and cream blocks as in Athens, more of them painted in warm colours, and red-brown and ochre houses of the merchants by the water
  chalcis: [
    0xf5f1e8, 0xf2ebdc, 0xeee3cb, 0xf6f3ec, 0xecdfc4, 0xf3eddd, 0xe7e2d7, 0xf0e2c2, 0xe6dccb, 0xf2e6d2, 0xe9d8b6, 0xe1dcd2,
    0xdfb06e, 0xa8493c, 0xe8d3a4, 0xd79f8c, 0xb9c6cb, 0xf1e9d8, // old houses: ochre, the red of the Red House, cream, pink, blue-grey, white
    0xe0d2b4, 0xd3c5a8, 0xe5d9bf, 0xcfc4ae, // cut stone
    0xdcb68a, 0xcf9f86, 0xe6c79a, 0xcbc6ba, 0xc2a78c, 0xecd08f, 0xdca98c, 0xd3c3ae, // the darker and more colourful minority of apartment blocks
  ],
  // Serres: cream, white and pale ochre, a good deal of salmon and peach, and tobacco stores and schools in stronger ochre
  serres: [
    0xf2ead9, 0xeee2c8, 0xf4f0e6, 0xe9dcc0, 0xf1e3cb, 0xe6dfd0, 0xefe0bd, 0xf5efe2, 0xe4d5b6, 0xebe6da, 0xf0dcc4, 0xe2dbcd,
    0xe2be80, 0xd99f7c, 0xe9d09a, 0xdfae98, 0xb9c4bd, 0xf0e8d6, // old houses: ochre, brick, straw, salmon, grey-green, white
    0xe6d8ba, 0xdccaa4, 0xeadfc6, 0xd5c6a8, // cut stone and its imitation
    0xdeb68c, 0xe3b79c, 0xd9a886, 0xcfc8ba, 0xe8c98f, 0xc79a78, 0xe6c4a8, 0xd2c0a4, // the darker and more colourful minority of apartment blocks
  ],
  // Trikala, in the plain: cream and yellow plaster, a good deal of peach and salmon, and strong old colours in Varousi
  trikala: [
    0xf3ecdc, 0xf1e3c4, 0xf0dcb0, 0xf4f0e6, 0xeedfc3, 0xf2e6cd, 0xe9e1d0, 0xf0d8b4, 0xe6dfd2, 0xf3e4bd, 0xeccfa8, 0xe4ddd0,
    0xe3b566, 0xc98a6b, 0xe8d3a2, 0xb9695a, 0x9fb4b8, 0xf1ebdc, // old houses: ochre, clay, straw, dark red, grey-blue, whitewash
    0xcdbd9c, 0xbfae8c, 0xd8caa9, 0xb8a98c, // stone from the foothills of Koziakas
    0xe0a77f, 0xe9bd74, 0xd99c7e, 0xd5cba9, 0xc7b79a, 0xe8c994, 0xdcae8d, 0xc9c4b2, // the darker and more colourful minority: salmon, apricot, sand
  ],
  // Alexandroupoli is a white and cream town of the seventies and later, with peach, yellow and salmon among it
  alexandroupoli: [
    0xf6f3ea, 0xf3ecdc, 0xefe6cf, 0xf7f5ef, 0xf1e8d6, 0xf4f1e8, 0xeae6dc, 0xf3e4c4, 0xe9e4d8, 0xf5eedd, 0xeedfc0, 0xe6e4df,
    0xeed9a4, 0xe3b79a, 0xf0e0b8, 0xe2c0ad, 0xcdd6d8, 0xf6f2e6, // old houses: ochre, terracotta, sand, pink, pale blue, white
    0xe0d3b8, 0xd6c9ac, 0xe5dac2, 0xd0c5ae, // stone, as of the cathedral
    0xe9c69a, 0xe2ae8c, 0xf0d58e, 0xd3cfc4, 0xe6b8a0, 0xf0d9a6, 0xd9b48e, 0xc9d2cc, // the more colourful minority of apartment blocks
  ],
  // Xanthi, "the town of a thousand colours": pale flats like everywhere, but the houses of the old town are painted, no two alike
  xanthi: [
    0xf0ebdf, 0xece2cd, 0xe8dcc0, 0xf3efe6, 0xe9d9ba, 0xe5e1d8, 0xf0e4c9, 0xe6d2b4, 0xdedad0, 0xf1e8d6, 0xe4d5bd, 0xe9e6dc,
    0xddb670, 0xc27e64, 0x9ab4c2, 0xd4998f, 0xf1ebdd, 0xb0bb96, // old houses: ochre, red clay, blue, pink, white, green
    0xc9c2b4, 0xb9b1a2, 0xd6c9ae, 0xc2b8a4, // cut stone: the grey granite of the hills
    0xd9b27c, 0xcfa28a, 0xc5cdd0, 0xd9a58c, 0xbfb6a6, 0xe5c98f, 0xb8c3ab, 0xcbb198, // the darker and more colourful minority of apartment blocks
  ],
  // Kalamata: white and cream blocks built after 1986, and town houses of ochre, rose, sky blue and brick red with white trimmings
  kalamata: [
    0xf5f2ea, 0xf1ebdc, 0xeee4cc, 0xf6f3ec, 0xefe6d0, 0xf3efe6, 0xe9e3d6, 0xf0e2c0, 0xe8e2d4, 0xf4ead2, 0xebdcbc, 0xe6e2d8,
    0xe6bf72, 0xd59a80, 0xebd18f, 0xdcaea2, 0xb3c6d2, 0xf3ece0, // old houses: ochre, brick rose, yellow, pink, light blue, white
    0xe0d2b4, 0xd5c6a4, 0xe5d9c0, 0xcfc3aa, // the stone of the older ones
    0xe2c294, 0xd8a98c, 0xecce8e, 0xc8cfd0, 0xd9c7ae, 0xe9c79a, 0xdcb49c, 0xd2cab8, // the more colourful of the blocks
  ],
  katerini: [
    0xf3ede0, 0xefe6d0, 0xf1e4c4, 0xf6f3ea, 0xeeddbb, 0xf4eddb, 0xe5e1d8, 0xf0dfc3, 0xe4ddcd, 0xf2ead6, 0xeed9b6, 0xe2dfd7,
    0xe6c58a, 0xd6a184, 0xecdcae, 0xdcb2a0, 0xc3cdd0, 0xf2ebdc, // old houses: ochre, brick, straw, dusty pink, grey-blue, white
    0xe0d4b8, 0xd8c9a8, 0xe6dabf, 0xcfc5b2, // cut stone and its imitation
    0xe6bf8c, 0xdba98a, 0xeccf90, 0xc9cbc4, 0xc7b79e, 0xf0d29a, 0xd99f7c, 0xd6d9c4, // the darker and more colourful minority: apricot, salmon, yellow
  ],
  // Agrinio: white and cream blocks as everywhere, and between them the ochre, indigo and white of the tobacco years and the grey-green sandstone they were built of
  agrinio: [
    0xf3efe5, 0xefe8d8, 0xeae1cc, 0xf5f2ea, 0xf0e6cf, 0xe6e2d8, 0xeee3c8, 0xe3dccb, 0xf2ece0, 0xe9dcbf, 0xe0ddd4, 0xf1e9d6,
    0xdfbb7c, 0x9fb3c9, 0xf0eadc, 0xe6cf9c, 0xd9a98e, 0xe8d6b0, // old houses: ochre, indigo washed out, white, pale ochre, brick rose, cream
    0xb9b7a0, 0xaeb09c, 0xc9c3ac, 0xbdb6a0, // the sandstone of the place, grey going on green
    0xd8bd8e, 0xc8b9a2, 0xe4c79a, 0xc3c8c4, 0xd0a98a, 0xe8d29e, 0xbdc6cc, 0xd6c7ae, // the darker and more colourful minority of apartment blocks
  ],
  // Rhodes is white and cream outside the walls and the colour of honey within them: its sandstone is in everything that the knights and the Italians built
  rhodes: [
    0xf7f5ef, 0xf5f1e6, 0xf2ecdd, 0xf8f7f3, 0xefe8d8, 0xf6f2e8, 0xf1efe9, 0xf4ead5, 0xece5d6, 0xf5efe2, 0xeee3cc, 0xeae7e0,
    0xdcc194, 0xd2b283, 0xe3cda3, 0xd8ba8c, 0xe8d6b2, 0xcdae80, // old houses: sandstone, bare or washed over
    0xe0c594, 0xd8b981, 0xe6cfa3, 0xd3b47f, // cut stone and its imitation
    0xe8d0a0, 0xe4bfa0, 0xd9dcd8, 0xefdcb4, 0xdcd3c2, 0xe9c99a, 0xc9d6dc, 0xe6d5bd, // the darker and more colourful minority of apartment blocks
  ],
  // Chania: white and cream in the new town; behind the harbour the plaster is ochre, saffron, brick red and rose
  chania: [
    0xf5f2ea, 0xf1ece0, 0xf7f5ef, 0xede5d3, 0xf3eddf, 0xf6f1e4, 0xe9e2d2, 0xf2e8d2, 0xe6e2d8, 0xefe6d6, 0xf4eee0, 0xe5dcc8,
    0xe2b36a, 0xd58f62, 0xecd3a0, 0xd9a48c, 0xc9785a, 0xf0e4cb, // old houses: ochre, terracotta, saffron, rose, brick red, cream
    0xdcc59c, 0xcfb78e, 0xe3cfa9, 0xc9b492, // the soft golden stone of the Venetians
    0xe8cf9c, 0xdcb48a, 0xe9d9b8, 0xc7d2d3, 0xd8d0c0, 0xefd9a8, 0xe0b79f, 0xd3c4a8, // the darker and more colourful minority of apartment blocks
  ],
  kavala: [
    0xf3ecdc, 0xefe3c9, 0xf6f2e8, 0xead9b9, 0xf1e6cf, 0xe9dfca, 0xf4efe4, 0xecd9b0, 0xe5dccb, 0xf0dfc0, 0xe8d3ae, 0xe9e5db,
    0xe3b878, 0xd08d76, 0xe9cf98, 0xdba79c, 0x9fbccb, 0xf3eddf, // the houses of Panagia: ochre, clay red, yellow, pink, sea blue, white
    0xd9c6a2, 0xcdb68f, 0xe0d0b0, 0xc6b08c, // stone and plaster of the tobacco merchants
    0xdca878, 0xc98f74, 0xe6bd86, 0xcfc0a8, 0xc58a62, 0xe9c987, 0xd9a48c, 0xb9c4c2, // the darker and more colourful minority of apartment blocks
  ],
  // Komotini paints its houses: cream, yellow and white blocks of four and five floors, and strong washes in the Turkish quarters
  komotini: [
    0xf1ead8, 0xf4f0e6, 0xeee0bf, 0xf0e6cd, 0xe9dcc0, 0xf5f2ea, 0xefd9ab, 0xe5ddcd, 0xf0e2c8, 0xe8d8b6, 0xe6e2d8, 0xf2e7d0,
    0xf3efe4, 0xe2bd74, 0xa9c3cf, 0xd99c80, 0xb9c9a6, 0xe8d3a4, // old houses: whitewash, ochre, washed-out blue, brick pink, pale green, sand
    0xd8cbae, 0xcdbf9f, 0xe0d4ba, 0xc8bba2, // cut stone and its imitation
    0xe0b26a, 0xd79f7c, 0xc7a58a, 0xe6c07c, 0xb7c4bf, 0xcf8f6d, 0xc9bda6, 0xdcae8c, // the darker and more colourful minority
  ],
  // Lamia: white and cream blocks with a good deal of yellow and salmon among them, old houses in ochre and rose
  lamia: [
    0xf3efe6, 0xefe7d6, 0xf5f2ea, 0xeadfc8, 0xf1e6cc, 0xe9e4da, 0xf4ecd9, 0xe6dac2, 0xf0ead9, 0xe4dfd4, 0xefdfbf, 0xf6f3ed,
    0xe6bf78, 0xd99c84, 0xe9d3a2, 0xdfae9c, 0xf0e6d0, 0xd8b98a, // old houses: ochre, terracotta, sand, rose, white, tan
    0xe0d5c0, 0xd5c8ae, 0xe6dcc8, 0xcfc4b0, // cut stone
    0xe8cb8e, 0xe0ac8a, 0xd9b48c, 0xc9cdc6, 0xe9c9a8, 0xcbbfae, 0xd99f86, 0xdfd0a4, // the darker and more colourful minority of apartment blocks
  ],
});
export const tintIndex = (seed, style) =>
  style === 1 ? 12 + Math.floor(rnd(seed, 40) * 6) : style === 4 ? 5 : style === 7 ? 18 + Math.floor(rnd(seed, 42) * 4) : rnd(seed, 43) < 0.2 ? 22 + Math.floor(rnd(seed, 44) * 8) : Math.floor(rnd(seed, 41) * 12);

// People on the pavement: sampled every STRIDE metres along a street, at these distances from the kerb.
export const STRIDE = 2;
export const STEPS = [0.45, 0.7, 1, 1.4, 1.9, 2.5, 3.2];
/** Squares, quays and the avenue of Kalamata, which are paved all over: x, z, metres. Elsewhere there is earth between the houses. */
export const KALAMATA_PAVED = [[0, 0, 190], [40, -230, 110], [30, -420, 80], [445, -665, 75], [200, -570, 85], [-130, 55, 70], [395, -905, 95], [320, -980, 80], [-20, 1390, 130], [200, 1420, 90], [-370, 1360, 60], [1279, 1510, 50]];
