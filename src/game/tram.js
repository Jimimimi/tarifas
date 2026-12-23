// The tram from Syntagma to the sea. Nobody drives it and nobody sends it: where each one is follows from the time alone, as with the
// traffic lights, so that every page and the city server see the same. No picture in here, that is src/world/tram.js.
//   the whole trip: up from the edge of the map to Syntagma, a rest there, and back down on the other track

export const EVERY = 240; // seconds from one tram to the next
export const PARTS = [7.2, 5.6, 6.4, 5.6, 7.2]; // metres: five parts, joined so that they bend
export const LONG = PARTS.reduce((a, b) => a + b);
const TOP = 11.5, GAIN = 0.95, SLOW = 1.05, SWAY = 0.95; // m/s, m/s² getting faster, getting slower, and sideways in a bend
const DWELL = 19, REST = 75; // seconds at a stop, and at the end of the line
const CLEAR = 2.35, CELL = 24; // metres from the middle of the track to the middle of a car that it just misses, and the size of the squares in which we look for tracks
const LEAD = 9, AMBER = 3; // seconds before a tram that the cars at a crossing get red, and amber first

/** A line on the ground by its length. */
export class Rail {
  constructor(pts) {
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + Math.sqrt((pts[i][0] - pts[i - 1][0]) ** 2 + (pts[i][1] - pts[i - 1][1]) ** 2));
    this.len = this.cum[pts.length - 1];
  }
  find(s) {
    let a = 1, b = this.cum.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (this.cum[m] < s) a = m + 1; else b = m; }
    return a;
  }
  at(s, out = [0, 0, 0, 0]) {
    const k = this.find(s), a = this.pts[k - 1], b = this.pts[k], l = this.cum[k] - this.cum[k - 1] || 1e-6, t = (s - this.cum[k - 1]) / l;
    out[0] = a[0] + (b[0] - a[0]) * t, out[1] = a[1] + (b[1] - a[1]) * t, out[2] = (b[0] - a[0]) / l, out[3] = (b[1] - a[1]) / l;
    return out;
  }
  /** Metres of the bend's radius at s. */
  bend(s) {
    const D = 7, p = this.at(Math.max(0, s - D)), q = this.at(Math.max(0, Math.min(this.len, s))), r = this.at(Math.min(this.len, s + D)), a = Math.atan2(q[1] - p[1], q[0] - p[0]), b = Math.atan2(r[1] - q[1], r[0] - q[0]);
    return D / Math.max(1e-4, Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))));
  }
}

/** One way along a line with stops: which place at which moment. Places are those of the front. */
class Run {
  constructor(rail, stops, from, to, leaves, ends) {
    this.rail = rail;
    this.t = [0], this.s = [from], this.v = [0];
    const halts = [...stops.map((o) => Math.min(o.s + LONG / 2, rail.len)).filter((s) => s > from + 5 && s < to - 5), to];
    this.halts = halts;
    let at = from;
    halts.forEach((h, i) => {
      const n = Math.max(2, Math.ceil((h - at) / 2)), d = (h - at) / n, v = [];
      // what the bends allow under the whole length of it, then what the motors and the brakes can do
      for (let k = 0; k <= n; k++) { let lim = TOP; for (const back of [0, 8, 16, 24, 32]) lim = Math.min(lim, Math.max(2.4, Math.sqrt(SWAY * rail.bend(Math.max(0, at + d * k - back))))); v.push(lim); }
      if (i || leaves) v[0] = 0;
      if (i < halts.length - 1 || ends) v[n] = 0;
      for (let k = 1; k <= n; k++) v[k] = Math.min(v[k], Math.sqrt(v[k - 1] ** 2 + 2 * GAIN * d));
      for (let k = n - 1; k >= 0; k--) v[k] = Math.min(v[k], Math.sqrt(v[k + 1] ** 2 + 2 * SLOW * d));
      if (!i) this.v[0] = v[0];
      for (let k = 1; k <= n; k++) this.t.push(this.t.at(-1) + (2 * d) / (v[k - 1] + v[k])), this.s.push(k === n ? h : at + d * k), this.v.push(v[k]);
      if (i < halts.length - 1) this.t.push(this.t.at(-1) + DWELL), this.s.push(h), this.v.push(0);
      at = h;
    });
    this.time = this.t.at(-1);
  }
  find(list, x) {
    let a = 1, b = list.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (list[m] < x) a = m + 1; else b = m; }
    return a;
  }
  /** [place, speed] at a moment. */
  where(t) {
    const k = this.find(this.t, t), dt = this.t[k] - this.t[k - 1], u = Math.min(Math.max(t - this.t[k - 1], 0), dt), v0 = this.v[k - 1], a = dt ? (this.v[k] - v0) / dt : 0;
    return this.s[k] === this.s[k - 1] || t >= this.time ? [this.s[k], this.s[k] === this.s[k - 1] ? 0 : this.v[k]] : [this.s[k - 1] + v0 * u + (a * u * u) / 2, v0 + a * u];
  }
  /** When the front gets to a place. */
  when(s) {
    const k = this.find(this.s, s), v0 = this.v[k - 1], v1 = this.v[k], d = this.s[k] - this.s[k - 1];
    if (d <= 0) return this.t[k];
    const v = Math.sqrt(Math.max(0, v0 * v0 + ((v1 * v1 - v0 * v0) * Math.min(d, Math.max(0, s - this.s[k - 1]))) / d));
    return this.t[k - 1] + (2 * Math.max(0, s - this.s[k - 1])) / (v0 + v || 1e-6);
  }
}

const open = (flat) => { const pts = []; let x = 0, z = 0; for (let k = 0; k < flat.length; k += 2) (x += flat[k]), (z += flat[k + 1]), pts.push([x / 100, z / 100]); return pts; };

export class Trams {
  /** data: `tram` in graph.json, see tools/tram.mjs. lines: [to Syntagma, back]; stops: [place, name, latin, side of the platform, its length and depth], in dm; gates: [group of lights, line, from, to] in dm; over: see lay. */
  constructor(data) {
    this.lines = data.lines.map((l) => ({ rail: new Rail(open(l.pts)), to: l.to, latin: l.latin, stops: l.stops.map(([s, name, latin, side, long, deep]) => ({ s: s / 10, name, latin, side, long: long / 10, deep: deep / 10 })) }));
    const [a, b] = this.lines;
    a.run = new Run(a.rail, a.stops, LONG, a.rail.len, false, true);
    b.run = new Run(b.rail, b.stops, LONG, b.rail.len, true, false);
    a.from = 0;
    b.from = a.run.time + REST;
    this.trip = b.from + b.run.time;
    this.gates = new Map();
    for (const g of data.gates) this.gate(...g);
  }
  /** A group of lights is red from a little before the front of a tram gets to s0 until its tail has left s1, both in dm. */
  gate(cl, l, s0, s1) {
    const { run, from } = this.lines[l], t0 = from + run.when(Math.max(LONG, s0 / 10)), t1 = from + run.when(Math.min(run.rail.len, s1 / 10 + LONG));
    if (!this.gates.has(cl)) this.gates.set(cl, []);
    this.gates.get(cl).push([t0 - LEAD, t1 - t0 + LEAD]);
  }
  /** Are the cars at these lights to wait for a tram? 0 no, 1 amber, 2 red. Costs next to nothing where no tram ever passes. */
  closed(cl, t) {
    let out = 0;
    const list = this.gates.get(cl);
    if (list) for (const [from, long] of list) {
      const u = (((t - from) % EVERY) + EVERY) % EVERY;
      if (u < long) out = Math.max(out, u < AMBER ? 1 : 2);
    }
    return out;
  }
  /** Where somebody's way runs over the rails: from, to in metres along it, and when a tram is there. pts and cum as in Rail. Two tracks close together count as one place: nobody waits in between. */
  across({ pts, cum, len }) {
    if (!this.cells) {
      this.cells = new Map();
      this.lines.forEach(({ rail }, l) => { for (let k = 1; k < rail.pts.length; k++) {
        const [a, b] = [rail.pts[k - 1], rail.pts[k]], [x0, x1, z0, z1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])].map((v, i) => Math.floor((v + (i % 2 ? CLEAR : -CLEAR)) / CELL));
        for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const key = i * 100003 + j; this.cells.has(key) ? this.cells.get(key).push([l, k]) : this.cells.set(key, [[l, k]]); }
      } });
    }
    const spans = [];
    for (let s = 0, i = 1; s <= len; s += 0.5) {
      while (i < pts.length - 1 && cum[i] < s) i++;
      const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, z = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t;
      for (const [l, k] of this.cells.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)) || []) {
        const { rail } = this.lines[l], a = rail.pts[k - 1], b = rail.pts[k], dx = b[0] - a[0], dz = b[1] - a[1], u = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(a[0] + dx * u - x, a[1] + dz * u - z) > CLEAR) continue;
        const at = rail.cum[k - 1] + (rail.cum[k] - rail.cum[k - 1]) * u, o = spans.find((o) => o.l === l && s - o.to < 1.1);
        if (o) (o.to = s), (o.s0 = Math.min(o.s0, at)), (o.s1 = Math.max(o.s1, at));
        else spans.push({ l, from: s, to: s, s0: at, s1: at });
      }
    }
    const out = [];
    for (const { l, from, to, s0, s1 } of spans.sort((a, b) => a.from - b.from)) {
      const { run, from: leaves, rail } = this.lines[l], t0 = leaves + run.when(Math.max(LONG, s0)), when = [t0, leaves + run.when(Math.min(rail.len, s1 + LONG)) - t0], last = out.at(-1);
      if (last && from - last.to < 6) (last.to = Math.max(last.to, to)), last.when.push(when);
      else out.push({ from, to, when: [when] });
    }
    return out.length ? out : null;
  }
  /** Is a tram there, or will be within so many seconds? */
  due({ when }, t, secs) {
    for (const [from, long] of when) { const u = (((t - from) % EVERY) + EVERY) % EVERY; if (u < long || u > EVERY - secs) return true; }
    return false;
  }
  /** Every tram there is at a moment: { id, line, s (its front), v, stop: where it stands, since: for how long, left: until it goes }. */
  at(t) {
    const out = [], [a, b] = this.lines;
    for (let id = Math.floor((t - this.trip) / EVERY) + 1; id <= Math.floor(t / EVERY); id++) {
      const u = t - id * EVERY, back = u >= b.from - REST / 2, line = back ? b : a, { run } = line, w = Math.max(0, u - line.from), [s, v] = run.where(w), o = { id, line: back ? 1 : 0, s, v, stop: null, since: 0, left: 0 };
      if (!v) {
        const k = run.find(run.t, w), end = back ? u < b.from : u > a.run.time;
        o.stop = line.stops.find((p) => Math.abs(Math.min(p.s + LONG / 2, line.rail.len) - s) < 2) || null;
        (o.since = end ? u - a.run.time : w - run.t[k - 1]), (o.left = end ? b.from - u : run.t[k] - w);
      }
      out.push(o);
    }
    return out;
  }
  /** The five parts of a tram: [x, z, heading] of the middle of each, the first one leading. */
  parts({ line, s }) {
    const { rail } = this.lines[line], out = [];
    let p = rail.at(s);
    for (const long of PARTS) {
      s -= long;
      const q = rail.at(Math.max(0, s));
      out.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(p[1] - q[1], p[0] - q[0])]);
      p = q;
    }
    return out;
  }
}

let all = null;
const LONE = 5000; // the crossings that have no traffic lights of their own are numbered from here
/** The street network has been read: here are its tracks, if it has any, and what they change for the cars. */
export function lay(data, nav) {
  nav.trams = all = data ? new Trams(data) : null;
  if (!all) return;
  const { nodes, edges } = nav, wait = (e, dir, s, cl) => nav.stops.push(((e.stop ??= {})[dir] = { e, dir, s, node: dir > 0 ? e.b : e.a, m: 0, zebra: false, way: [[e, dir]], cl, ph: 0 }));
  // [street, line, from, to, and the same for the street]: every spot where the track runs over a street, all in dm
  data.over.forEach(([i, l, s0, s1, e0, e1], k) => {
    const e = edges[i], own = new Set(); // the lights that wait for a tram at this spot
    for (const dir of e.one ? [1] : [1, -1]) {
      const here = dir > 0 ? e0 / 10 : e.len - e1 / 10, n = dir > 0 ? e.a : e.b, from = nodes[n], to = nodes[dir > 0 ? e.b : e.a], s = Math.min(here - 2.6, to.deg > 2 ? e.len - to.hw - 2.9 : 1e9), room = s > (from.deg > 2 ? Math.min(from.hw + 1.4, e.len * 0.36) : 0) + 1, stop = e.stop?.[dir];
      if (stop && stop.s > here - 1.5 && room && here > stop.s - 45) stop.s = s; // nobody waits for the lights on the tracks
      else if (from.cl && here < 30) own.add(from.cl); // nor between the lights of a junction and the tracks: those are red until its tail is off this street as well
      else if (!stop && room) wait(e, dir, s, LONE + k);
      else if (!stop) // the tracks lie right behind the corner: those who may turn in there wait before it
        for (const f of from.all) for (const d of f.one ? [1] : [1, -1]) {
          if (f === e || f.cls > 5 || (d > 0 ? f.b : f.a) !== n) continue;
          if (!f.stop?.[d] && f.len > from.hw + 6) wait(f, d, f.len - from.hw - 2.5, LONE + k);
          if (alone(f.stop?.[d]?.cl)) own.add(f.stop[d].cl);
        }
      if (e.stop?.[dir]?.s < here && alone(e.stop[dir].cl)) own.add(e.stop[dir].cl);
    }
    for (const cl of own) all.gate(cl, l, s0, s1);
  });
}
export const trams = () => all;
export const closed = (cl, t) => (all ? all.closed(cl, t) : 0);
export const alone = (cl) => cl >= LONE;
