// What sort of house stands where: the age of a block of flats, what it has at street level, and how many floors it really has.
// The proportions are those of Athens: rows of blocks from 1960 to 1980, some older ones with bays of glass over the pavement
// in Exarchia, Kolonaki, Kypseli and Pagrati, a few newer ones, and flats on the ground floor wherever there is little traffic.
import { here } from '../../tools/cities.mjs';
import { pointInRing, rnd } from '../../tools/geo.mjs';

export const INTERWAR = 0, FIFTIES = 1, SEVENTIES = 2, RECENT = 3;
export const TIMBER = 4; // an old house of the upper town of Thessaloniki, or of old Xanthi: a wooden frame, an upper floor that stands out over the street, and wide eaves
export const STONE = 5; // a house inside the walls of Rhodes: cut sandstone, a flat roof, now and then a wooden bay over the lane

// where people built blocks of flats before the war: x, z, how far around, in metres from the middle of the map
const EARLY = here({
  athens: [[80, -1150, 620], [820, -420, 620], [560, -2650, 700], [-150, -2000, 520], [1000, 850, 560]],
  lamia: [[-90, -110, 330]], // round the four squares
  thessaloniki: [[350, 60, 620], [150, -350, 520], [800, 150, 450], [1250, 1900, 420]], // the centre that was built again after the fire of 1917
  patras: [[-60, -80, 480], [150, -420, 380], [-150, 420, 380]],
  heraklion: [[230, 40, 420], [80, -280, 220]], // Dikaiosynis and Eleftherias Square, and the merchants by the harbour
  larissa: [[60, -60, 240]], // little of it stood after the earthquake and the bombs of 1941
  volos: [[60, -60, 420], [-800, -450, 260]],
  ioannina: [[100, -250, 350]],
  chalcis: [[60, -120, 260], [330, -380, 320]],
  serres: [[-60, 60, 380], [150, -200, 300], [-250, 420, 320]], // and here after that of 1913
  trikala: [[40, -110, 380], [-30, 140, 260]], // round the market and along Asklipiou
  alexandroupoli: [],
  xanthi: [[-20, 60, 380]],
  kalamata: [[60, -230, 330], [250, -640, 300], [10, 1200, 260]], // Aristomenous, the old town and the streets by the port
  katerini: [], // blocks of flats came late: what was there before the war had one floor or two
  agrinio: [[0, 60, 300]], // the few of the thirties round the square
  rhodes: [],
  chania: [], // houses, until the concrete came
  kavala: [[-420, -110, 420], [-150, -170, 380], [60, -60, 260]], // what the tobacco paid for
  komotini: [[-60, -60, 320]],
});

/** Floor to floor, in metres. */
export const ground = (style) => (style === 7 ? 4.9 : 4.1);
const storey = (b) => (b.height - ground(b.style)) / (b.levels - 1);

/** The map knows the height of some houses and the floors of others, and the rest was a guess: where the two do not fit, the height is right. */
export function floors(b) {
  if (b.style === 3 || b.style === 4 || b.style === 6) return b;
  // old houses have three floors at most: what is as tall as a block of flats is one
  if (b.style === 1 && (b.height > 14.5 || b.levels > 4)) b.style = 0;
  const most = b.style === 1 ? 4.7 : 4, tall = b.levels < 2 ? b.height > 6.2 : storey(b) > most || storey(b) < 2.55;
  if (tall) {
    const up = b.height - ground(b.style); // what is left above the ground floor
    b.levels = 1 + Math.max(0, Math.round(up / (b.style === 1 ? 3.8 : 3.1)), Math.ceil(up / most - 0.001));
  }
  return b;
}

// where those stand: inside the old walls of Thessaloniki, above the streets that burned in 1917; in Ioannina inside the castle, in Trikala in Varousi below the fortress, in Xanthi in the old town and Samakov, in Kavala in the upper town, Panagia
const HILL = here({ athens: null, lamia: null, thessaloniki: [60, -620, 1900, -1420], patras: null, heraklion: null, larissa: null, volos: [1750, -700, 3000, -3750], ioannina: [372, -400, 760, -990], chalcis: null, serres: null, trikala: [-385, -180, -165, -520], alexandroupoli: null, xanthi: [-520, -60, 580, -910], kalamata: null, katerini: null, agrinio: null, rhodes: null, chania: null, kavala: [165, 620, 620, 40], komotini: [-150, -250, 760, -1190] });
// and the stone ones: a ring just inside the walls
export const WALLED = here({ athens: null, thessaloniki: null, rhodes: [[-245, 400], [-230, 300], [0, 300], [20, 255], [150, 270], [138, 400], [185, 520], [260, 580], [360, 610], [500, 550], [575, 535], [555, 690], [515, 760], [440, 860], [330, 900], [200, 960], [20, 910], [-190, 905], [-250, 830], [-335, 730], [-345, 400]] });

/** x, z: where the house stands. Of all others than blocks of flats only those two sorts have an age. */
export function age(b, x, z) {
  if (HILL && b.style === 1 && x > HILL[0] && z < HILL[1] && x < HILL[2] && z > HILL[3]) return TIMBER;
  if (WALLED && b.style === 1 && pointInRing(x, z, WALLED)) return STONE;
  if (b.style !== 0) return SEVENTIES;
  let early = 0.03;
  for (const [ex, ez, r] of EARLY) early = Math.max(early, 0.3 * Math.exp(-(((x - ex) ** 2 + (z - ez) ** 2) / r ** 2)));
  const r = rnd(b.seed, 90), out = Math.min(1, Math.hypot(x, z) / 4500);
  if (r < early && b.levels > 3 && b.levels < 9) return INTERWAR;
  if (r > 0.93 - 0.08 * out) return RECENT;
  return rnd(b.seed, 91) < (b.levels < 5 ? 0.62 : 0.3) ? FIFTIES : SEVENTIES;
}

/** Flats at street level instead of shops. busy: the busiest street before it, 0 to 3; shop: the map has one here. */
export const lived = (b, busy, shop) => b.style === 0 && b.levels > 1 && !shop && rnd(b.seed, 92) < [0.74, 0.34, 0.05, 0][busy];

/** Bays of glass and plaster that stand out over the pavement from the first floor to the last but one: from bay e0 to bay e1 of a street front with n. */
export function erker(b, n) {
  if (b.age >= TIMBER) {
    if (b.levels < 2 || n < 2 || rnd(b.seed, 97) > (b.age === STONE ? 0.16 : 0.78)) return null;
    const wide = Math.max(1, n > 3 ? n - 2 : n - 1), e0 = n > 3 ? 1 : rnd(b.seed, 93) < 0.5 ? 0 : n - wide;
    return [e0, e0 + wide];
  }
  if (b.age !== INTERWAR || n < 3) return null;
  const wide = n > 5 ? 2 : 1, r = rnd(b.seed, 93), e0 = n > 4 && r > 0.6 ? (n - wide) >> 1 : r < 0.3 ? 0 : n - wide;
  return [e0, e0 + wide];
}
export const REACH = 0.85; // how far they stand out
/** How many floors of the wall on the street they take up: in a timber house the top one as well. */
export const bayFloors = (b) => b.floors - (b.age >= TIMBER ? 1 : 2);
