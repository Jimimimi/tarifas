// The third way to get about: a bicycle, in a centre of Athens that is closed to private cars. main.js loads this only when it is asked for.
// plan.js says which street becomes what, lanes.js draws it, cyclists.js fills it, velo.js is what one rides.
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { pave } from '../world/kerb.js';
import { Cyclists, dressed, Tracks } from './cyclists.js';
import { Lanes } from './lanes.js';
import { apply, furnish, level } from './plan.js';
import { Riders } from './riders.js';
import { BICYCLE } from './velo.js';

export { menu } from './menu.js';
export { EYE, Saddle } from './saddle.js';
export { Tour } from './tour.js';
export { Velo } from './velo.js';

/** Before the city: what its pieces will be made of. */
export function plan(city, nav) {
  apply(nav);
  pave(level);
  // no tree on the rails
  const rails = new Map(), key = (x, z) => Math.round(x / 4) + '_' + Math.round(z / 4);
  for (const { rail } of nav.trams?.lines || []) for (let s = 0; s < rail.len; s += 1.5) { const [x, z] = rail.at(s), k = key(x, z); (rails.get(k) || rails.set(k, []).get(k)).push([x, z]); }
  const all = furnish(nav, (x, z, r) => {
    for (const a of [-4, 0, 4]) for (const b of [-4, 0, 4]) for (const p of rails.get(key(x + a, z + b)) || []) if (Math.hypot(p[0] - x, p[1] - z) < r + 1.7) return true;
    return false;
  });
  city.extra = (i, j) => {
    const x0 = X0 + i * CHUNK, z0 = Z0 + j * CHUNK, ways = [];
    for (const { e, k } of nav.hash.query(x0 - 20, z0 - 20, x0 + CHUNK + 20, z0 + CHUNK + 20)) if (e.calm) ways.push(...e.pts[k - 1], ...e.pts[k]);
    return { ...(all.get(`${i}_${j}`) || { trees: [], stuff: [] }), ways };
  };
}

/** Everything that is only in this mode, once the rest is there. */
export function fill({ scene, city, mats, nav, people, traffic, trams, car, most }) {
  const lanes = new Lanes(scene, city, mats, nav), riders = new Riders(scene, mats, people, most + 1);
  const cyclists = new Cyclists({ city, nav, people, traffic, trams }, new Tracks(lanes.all), riders, most);
  people.shun = car.hw + 0.8;
  const at = { at: null };
  traffic.pools[BICYCLE] = { place: (c, m) => (cyclists.own = Object.assign(at, { at: m.clone(), look: (at.look ??= dressed()), paint: c.paint, crank: car.crank, travel: car.travel, foot: Math.abs(car.v) < 0.3 ? 1 : 0, x: c.x, z: c.z })) };
  return {
    cyclists,
    update(dt, eye) {
      lanes.update(car.x, car.z);
      cyclists.update(dt, car);
      cyclists.show(eye);
    },
    anew: () => lanes.update(car.x, car.z, 99),
  };
}
