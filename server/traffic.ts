// The other cars, one and the same for everybody. They drive as in src/game/flow.js, and every driver is told about those nearby.
import { readFileSync } from 'node:fs';
import { hourAt, skyAt } from '../src/game/clock.js';
import { Round, Trail } from '../src/game/errands.js';
import { Flow, USUAL } from '../src/game/flow.js';
import { Nav } from '../src/game/nav.js';
import { LIT, pack, REACH } from '../src/game/wire.js';

/** Somebody at the wheel, or about to be. here: their cab stands in the street, and is in the way. */
export type Driver = { id: string; x: number; z: number; h: number; v: number; gaze?: number; here: boolean };
type Car = { id: number; kind: number; look: number; x: number; z: number; h: number; v: number; brake: number; blink: number; struck: number; honk?: number; tail?: boolean; gone?: boolean; hops?: number; away?: boolean };
type Told = { x: number; z: number; h: number; v: number; lit: number };
type Page = Driver & { fresh: boolean; begun: boolean; has: number; told: Map<number, Told> | null; trail: Trail; round: Round; tail: { n: number; c: Car; said: string } | null; walkers: { x: number; z: number; h: number; v: number; on: true }[]; walked: number };

const JUMP = 150; // metres at once: somewhere else altogether
const CLOSE = 140; // metres: every piece of news about these cars, and every third about the rest
const TOUCH = 14; // metres: nobody runs into a car that is further away
const CROSSING = 700; // milliseconds that we believe in somebody on a zebra without hearing of them again
const HONK = 300; // milliseconds that a horn is passed on

export function streets() {
  const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/map/${f}.json`, import.meta.url), 'utf8'));
  return new Nav().read(read('graph'), read('places'));
}

export class Streets {
  readonly flow: Flow;
  readonly pages = new Map<string, Page>();
  private last = 0;
  private beat = 0;
  private next = 0;
  private ids = new Set<number>();
  /** say: for the few things that do not go with the rest. */
  constructor(nav: Nav, private say: (id: string, m: object) => void = () => {}) {
    this.flow = new Flow(nav, USUAL);
    this.flow.onHonk = (c: Car) => (c.honk = this.last);
  }

  /** One step of the whole traffic, ten times a second. */
  tick(now: number, drivers: Driver[]) {
    const { flow } = this, dt = Math.min(0.25, (now - this.last) / 1000), hour = hourAt(now), seen = new Set(drivers.map((d) => d.id));
    this.last = now;
    this.beat++;
    for (const id of this.pages.keys()) if (!seen.has(id)) this.pages.delete(id);
    for (const d of drivers) {
      let p = this.pages.get(d.id);
      if (!p) this.pages.set(d.id, (p = { ...d, fresh: true, begun: false, has: 0, told: null, trail: new Trail(flow), round: new Round(flow), tail: null, walkers: [], walked: 0 }));
      else if (Math.hypot(d.x - p.x, d.z - p.z) > JUMP) p.fresh = true;
      Object.assign(p, d);
      if (d.here && !p.begun) (p.begun = true), this.clear(d);
    }
    const all = [...this.pages.values()];
    flow.time = now / 1000;
    flow.cabs = all.filter((p) => p.here);
    flow.people = { walkers: all.flatMap((p) => (now - p.walked < CROSSING ? p.walkers : [])) };
    flow.fill(all, hour);
    if (all.length) flow.step(dt, all, skyAt(now).rain);
    for (const p of all) {
      if (this.beat % 3 === 0) p.trail.update(p), this.report(p);
      p.round.update(dt, p, hour, all);
    }
    // numbers for whoever is new, and back from whoever has left
    const used = new Set<number>();
    for (const c of flow.cars as Car[]) {
      if (c.id === undefined) {
        while (this.ids.has(this.next)) this.next = (this.next + 1) & 65535;
        this.ids.add((c.id = this.next));
        this.next = (this.next + 1) & 65535; // the one just given back is the last to be given again
      }
      used.add(c.id);
    }
    this.ids = used;
  }

  /** A cab has just come into the street: whoever drove through that spot until now is not there. */
  private clear({ x, z, h }: Driver) {
    const c = Math.cos(h), s = Math.sin(h);
    for (const o of [...(this.flow.cars as Car[])]) if (Math.abs((o.x - x) * c + (o.z - z) * s) < 5 && Math.abs((o.z - z) * c - (o.x - x) * s) < 1.8) this.flow.remove(o);
  }

  /** What this page has not heard yet, or null. */
  frame(id: string): Uint8Array | null {
    const p = this.pages.get(id);
    if (!p) return null;
    const all = !p.told, told = (p.told ??= new Map());
    const gone: number[] = [], fresh: Car[] = [], moved: (Told & { id: number })[] = [], here = new Set<number>();
    for (const c of this.flow.cars as Car[]) {
      const d = Math.max(Math.abs(c.x - p.x), Math.abs(c.z - p.z)), was = told.get(c.id);
      if (d > (was ? REACH + 5 : REACH - 10)) continue;
      here.add(c.id);
      if (!was) fresh.push(c);
      const lit = (c.brake && LIT.brake) | (c.blink < 0 ? LIT.left : c.blink > 0 ? LIT.right : 0) | (c.honk && this.last - c.honk < HONK ? LIT.horn : 0);
      if (was && was.x === c.x && was.z === c.z && was.v === c.v && was.lit === lit) continue; // still standing there
      if (was && d > CLOSE && c.v && (this.beat + c.id) % 3) continue;
      const now = { x: c.x, z: c.z, h: c.h, v: c.v, lit };
      told.set(c.id, now);
      moved.push({ id: c.id, ...now });
    }
    for (const c of told.keys()) if (!here.has(c)) told.delete(c), gone.push(c);
    return pack(this.last, p.x, p.z, gone, fresh, moved, all);
  }
  /** Another connection: it knows nothing yet. */
  forget(id: string) {
    const p = this.pages.get(id);
    if (p) p.told = null;
  }

  private find(id: number) {
    return (this.flow.cars as Car[]).find((c) => c.id === id);
  }
  /** Somebody has run into a car, on their own page. It stands still for everybody. */
  hit(id: string, car: number) {
    const p = this.pages.get(id), c = p?.here && this.find(car);
    if (c && Math.hypot(c.x - p.x, c.z - p.z) < TOUCH) c.struck = 2.5;
  }

  /** Who is crossing the road on this page. Nobody else sees them, but a car that stops at a zebra surprises nobody. */
  walk(id: string, at: unknown) {
    const p = this.pages.get(id);
    if (!p || !Array.isArray(at)) return;
    p.walked = this.last;
    p.walkers = at.slice(0, 8).filter((w) => Array.isArray(w) && w.length === 4 && w.every(Number.isFinite) && Math.hypot(w[0] - p.x, w[1] - p.z) < 90).map(([x, z, h, v]) => ({ x, z, h, v, on: true }));
  }

  // ---- the black saloon: a story of one passenger, but everybody sees it
  /** n: the page's own number for this request. */
  tail(id: string, n: number, back: number) {
    const p = this.pages.get(id);
    if (!p?.here) return this.say(id, { t: 'tail', n, gone: true });
    const c = p.trail.tail(p, Math.min(120, Math.max(40, back))) as Car | null, old = p.tail?.c;
    if (!c) return this.say(id, { t: 'tail', n, gone: true });
    if (old) this.dismiss(id);
    p.tail = { n, c, said: '' };
  }
  /** It has an errand elsewhere. */
  dismiss(id: string) {
    const t = this.pages.get(id)?.tail;
    if (t) t.c.tail = false;
  }
  private report(p: Page) {
    if (!p.tail) return;
    const { n, c } = p.tail, m = { t: 'tail', n, car: c.id, hops: c.hops || 0, away: !!c.away, gone: !!c.gone }, said = JSON.stringify(m);
    if (c.id !== undefined && said !== p.tail.said) (p.tail.said = said), this.say(p.id, m);
    if (c.gone) p.tail = null;
  }
}
