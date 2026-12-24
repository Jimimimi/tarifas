// Bridges with something underneath. City.H knows one height for every place; whoever may be up on a bridge asks City.stand instead.
// tools/decks.mjs says where they are.
import { Hash } from '../../tools/geo.mjs';

const LEVEL = 1.2; // metres: where a deck is no higher than this above the ground, one drives onto it. Elsewhere one is under it, or was on it before

export class Decks {
  /** list: decks.json. H: the height of the ground. */
  constructor(list, H) {
    this.H = H;
    this.hash = new Hash(20);
    this.walls = new Hash(12); // the parapets, as in the chunks
    this.list = list.map(({ pts: flat, ...d }) => {
      const pts = [];
      for (let k = 0; k < flat.length; k += 3) pts.push([flat[k] / 10, flat[k + 1] / 10, flat[k + 2] / 10]);
      const side = d.hw + d.walk;
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
        this.hash.insert(Math.min(a[0], b[0]) - side, Math.min(a[2], b[2]) - side, Math.max(a[0], b[0]) + side, Math.max(a[2], b[2]) + side, { a, b, side, way: Math.atan2(b[2] - a[2], b[0] - a[0]) });
        for (const s of [-side, side]) {
          const w = [a[0] + n[0] * s, a[2] + n[1] * s, b[0] + n[0] * s, b[2] + n[1] * s, Math.max(a[1], b[1]) + 1.2];
          this.walls.insert(Math.min(w[0], w[2]), Math.min(w[1], w[3]), Math.max(w[0], w[2]), Math.max(w[1], w[3]), w);
        }
      }
      return { ...d, pts };
    });
  }

  /** The deck over a place, or null: { y, way }. */
  at(x, z) {
    let hit = null, best = Infinity;
    for (const { a, b, side, way } of this.hash.query(x, z, x, z)) {
      const dx = b[0] - a[0], dz = b[2] - a[2], u = ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1), t = Math.min(1, Math.max(0, u)), d = Math.hypot(a[0] + dx * t - x, a[2] + dz * t - z);
      if (d < best && d <= side + 0.3) (best = d), (hit = { y: a[1] + (b[1] - a[1]) * t, way });
    }
    return hit;
  }

  /** Says whether o is up there (o.aloft), from where it was a moment ago. fresh: it has just been put here, and only its way tells. */
  follow(o, fresh) {
    const d = this.at(o.x, o.z);
    if (!d) return (o.aloft = false);
    if (Math.abs(d.y - this.H(o.x, o.z)) < LEVEL) return (o.aloft = true);
    if (fresh || o.aloft === undefined) o.aloft = Math.abs(Math.cos(d.way - o.h)) > 0.75;
    return o.aloft;
  }
  /** The height at (x, z) for somebody who is up there, or is not. */
  height(up, x, z) {
    const d = up ? this.at(x, z) : null;
    return d ? d.y : this.H(x, z);
  }
}
