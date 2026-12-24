// Bridges that one drives over with something else underneath: water, or other streets. Everywhere else the game knows one height for every place.
//   decks.json   [{ id, hw: half the carriageway, walk: the footway beside it, pts: [x, y, z, ...] in dm along the middle, edges: streets of the graph }]
// They are not part of the ground: no chunk has them, src/world/decks.js knows how high they are, and the city that has one builds it.
import * as G from './geo.mjs';
import { TOWN } from './towns.mjs';

const STEP = 5; // metres from one point of a deck to the next
const LAND = 5; // and how far it goes on over firm ground, so that whoever drives onto it is past the edge of the quay

/** For `sea.mjs`: a bridge that is not land. */
export const overhead = (t) => !!TOWN.decks && !!t.highway && !!t.bridge && t.bridge !== 'no';

const near = (p, at) => Math.hypot(p[0] - G.toX(at[1]), p[1] - G.toZ(at[0]));

/** Takes the bridges of TOWN.decks out of the streets that lie on the ground. Marks their edges (deck), returns what decks.json says. */
export function decks({ edges, H, log }) {
  const out = [];
  for (const { id, at, r, rise, hw, walk } of TOWN.decks || []) {
    const mine = new Set(edges.filter((e) => overhead(e.tags) && e.cls < 6 && near(e.pts[e.pts.length >> 1], at) < r));
    // one line out of its pieces
    const all = [...mine], line = [], first = all.find((e) => !all.some((o) => o !== e && (o.b === e.a || (!e.one && o.a === e.a)))) || all[0];
    if (!first) { log('deck', id, 'is not on the map'); continue; }
    line.push(...first.pts), mine.delete(first);
    for (let n = first.b, e; (e = [...mine].find((o) => o.a === n || o.b === n)); mine.delete(e)) {
      line.push(...(e.a === n ? e.pts : e.pts.slice().reverse()).slice(1));
      n = e.a === n ? e.b : e.a;
    }
    if (mine.size) log('deck', id, 'has loose pieces:', mine.size);
    const beyond = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + ((a[0] - b[0]) / l) * LAND, a[1] + ((a[1] - b[1]) / l) * LAND]; };
    line.unshift(beyond(line[0], line[1])), line.push(beyond(line.at(-1), line.at(-2)));
    const cum = [0], pts = [];
    for (let k = 1; k < line.length; k++) cum.push(cum[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
    const L = cum.at(-1), n = Math.ceil(L / STEP), y0 = H(...line[0]), y1 = H(...line.at(-1));
    for (let k = 0, q = 1; k <= n; k++) {
      const s = (L * k) / n;
      while (q < cum.length - 1 && cum[q] < s) q++;
      const [a, b] = [line[q - 1], line[q]], t = (s - cum[q - 1]) / (cum[q] - cum[q - 1] || 1);
      pts.push([a[0] + (b[0] - a[0]) * t, rise(s, L, y0, y1), a[1] + (b[1] - a[1]) * t]);
    }
    for (const e of all) (e.deck = 1), (e.hw = hw), (e.walk = walk), (e.park = 0);
    out.push({ id, hw, walk, pts: pts.flatMap((p) => p.map((v) => Math.round(v * 10))), edges: all.map((e) => e.i) });
    log(`deck ${id}: ${L.toFixed(0)} m, from ${y0.toFixed(1)} over ${Math.max(...pts.map((p) => p[1])).toFixed(1)} to ${y1.toFixed(1)} m`);
  }
  return out;
}
