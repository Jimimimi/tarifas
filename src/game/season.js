// What the calendar has on in Athens: Christmas, its songs, and the turn of the year. All of it follows from the city's clock alone, so it is
// the same for everybody, wherever they sit, and nobody has to be told. (?date=2026-12-31T23:59:40 in a debug build sets that clock.)
import { hourAt } from './clock.js';
import { here } from '../../tools/cities.mjs';

const ATHENS = 2 * 3600e3; // the winter hour, and everything here is in winter
const DAY = 24 * 3600e3;

/** The date in Athens. m from 1 to 12. */
export function dayAt(ms) {
  const t = new Date(ms + ATHENS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
/** The boat of the main square, and the garlands of Syntagma: all of December, and until the 7th of January. */
export const decked = (ms) => {
  const { m, d } = dayAt(ms);
  return m === 12 || (m === 1 && d < 8);
};
/** The tree, the lights over the streets and the children: from Christmas Eve to Epiphany. */
export const christmas = (ms) => {
  const { m, d } = dayAt(ms);
  return (m === 12 && d >= 24) || (m === 1 && d < 7);
};
/** Which carol the children sing today, if any. */
export function carol(ms) {
  const { m, d } = dayAt(ms);
  if (m === 12) return d === 31 ? 'year' : d >= 24 ? 'birth' : null;
  return m !== 1 ? null : d === 1 ? 'year' : d === 5 || d === 6 ? 'light' : null;
}

/** The midnight between two years that is nearest. */
export function midnight(ms) {
  const y = dayAt(ms + 182 * DAY).y;
  return Date.UTC(y, 0, 1) - ATHENS;
}
/** Seconds until the year turns, negative after it. */
export const until = (ms) => (midnight(ms) - ms) / 1000;

// ---- fireworks: a first salvo when the year turns, which is late in the afternoon in the city, and the great show in the night after it
export const HILLS = here({ // x, z, and how high the top is
  athens: [[-690, 440, 134], [740, -740, 272]], // the Acropolis and Lycabettus
  lamia: [[150, -530, 178], [-570, -200, 130]], // the castle and Agios Loukas
  thessaloniki: [[330, 560, 4], [1800, -1336, 186]], // a barge off the White Tower and the Eptapyrgio
  patras: [[-420, -330, 4], [600, 120, 100]], // the end of the pier and the castle
  heraklion: [[335, -607, 15], [-222, 740, 52]], // the roof of Koules and the Martinengo bastion
  larissa: [[-45, -385, 24], [-350, -560, 6]], // Frourio, and the river at Alkazar
  volos: [[150, 520, 4], [2480, 600, 176]],
  ioannina: [[1050, -950, 4], [300, -20, 26]], // a barge off the castle and the bastion of Litharitsia
  chalcis: [[-150, -330, 4], [-690, -195, 40]], // a barge before the sea front and Karababa
  serres: [[45, -650, 128], [1402, -586, 78]], // Koulas and the hill of Saint George
  trikala: [[-425, -395, 146], [-317, -988, 172]], // the fortress and the hill of Profitis Ilias
  alexandroupoli: [[-120, 760, 4], [230, 900, 4]], // two barges, off the lighthouse and at the mouth of the port
  xanthi: [[555, -994, 170], [-486, -987, 170]], // the two monasteries over the town
  kalamata: [[545, -850, 78], [560, 1690, 4]], // the castle and the end of the pier
  katerini: [[-40, 0, 42], [-770, 30, 46]], // the roofs round the square and the Municipal Park: there is no hill
  agrinio: [[-57, -800, 96], [1301, -760, 130]], // the park and the old Agios Christoforos on its hill
  rhodes: [[150, -470, 4], [-1330, 900, 90]], // a barge off the mouth of Mandraki, and Monte Smith
  chania: [[-344, -613, 3], [-70, -400, 15]], // the lighthouse and the hill of Kastelli
  kavala: [[320, 230, 62], [-170, 380, 4]], // the castle, and a barge off the port
  komotini: [[300, 90, 45], [-350, -260, 50]], // the park of Agia Paraskevi and the fortress
});
const FIRST = 40, DARK = 20.25; // seconds of the first salvo; the hour in the city when the show begins. It ends at the city's midnight
/** When there is something in the sky, in seconds after midnight: [from, to] twice. */
export const SHOW = (() => {
  const from = hourAt(0), secs = (h) => (h - from) * 50; // an hour in the city is fifty seconds
  return [[0, FIRST], [secs(DARK), secs(24)]];
})();

function random(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const KINDS = ['ball', 'willow', 'ring', 'palm', 'crackle'];
const HUES = [[1, 0.24, 0.16], [1, 0.72, 0.28], [0.3, 1, 0.42], [0.32, 0.55, 1], [0.86, 0.36, 1], [1, 0.42, 0.68], [0.3, 0.95, 1]];
/** Every shell of the night: when it leaves the hill (seconds after midnight), how long it climbs, where it bursts, and what it becomes. Always the same list. */
export const SHELLS = (() => {
  const r = random(2412), out = [], add = (at, k, big = 1) => {
    const [x, z, top] = HILLS[k], up = 1.7 + r() * 0.9, kind = KINDS[Math.floor(r() * KINDS.length)], hue = HUES[Math.floor(r() * HUES.length)];
    const from = [x + (r() - 0.5) * 60, top, z + (r() - 0.5) * 60];
    out.push({ at, up, hill: k, from, to: [from[0] + (r() - 0.5) * 220, top + 130 + r() * 210, from[2] + (r() - 0.5) * 220], kind, hue, hue2: HUES[Math.floor(r() * HUES.length)], size: (82 + r() * 58) * big, seed: r() });
  };
  const [[, a1], [b0, b1]] = SHOW;
  // both hills at once, on the stroke: the first shells have climbed already
  for (const k of [0, 1]) for (let i = 0; i < 3; i++) add(-1.7, k, 1.25), (out.at(-1).up = 1.7);
  for (let t = 1.5; t < a1 - 5; t += 1.1 + r() * 1.3) add(t, Math.floor(r() * 2));
  // the show: it comes in waves, and at the end everything they have left
  for (let t = b0; t < b1 - 22; t += (Math.sin((t - b0) / 9) > 0.2 ? 0.25 : 0.9) + r() * 0.8) add(t, Math.floor(r() * 2), 1 + (r() < 0.15 ? 0.4 : 0));
  for (let t = b1 - 21; t < b1 - 5; t += 0.24 + r() * 0.2) add(t, Math.floor(r() * 2), 1.2);
  return out.sort((a, b) => a.at - b.at).map((s, n) => ({ ...s, n }));
})();
export const LIFE = 4.6; // seconds from the burst until the last spark is out
/** Which shells are in the air or about to be, `now` in seconds after midnight. */
export function aloft(now, ahead = 0) {
  const last = SHELLS.at(-1);
  if (now < SHELLS[0].at - ahead || now > last.at + last.up + LIFE) return [];
  return SHELLS.filter((s) => now > s.at - ahead && now < s.at + s.up + LIFE);
}
