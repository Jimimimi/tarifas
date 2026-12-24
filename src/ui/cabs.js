// Cabs on the small map of a city (public/icons/<id>.svg), for the front page and for /admin.
import { CITY } from '../../tools/cities.mjs';

const share = (m, size) => Math.min(99, Math.max(1, (m / size) * 100));

/** Where to put the dots, in percent of the picture. Cabs too close to tell apart share a dot, with their number: everybody sets off from the same square. */
export function dots(cabs, { picture } = CITY, near = 6) {
  const out = [];
  for (const [x, z] of cabs) {
    const dot = { x: share(x - picture.x, picture.size), y: share(z - picture.z, picture.size), n: 1 };
    // a shared dot moves to the middle of its cabs, and may meet another one there
    for (let k; (k = out.findIndex((o) => Math.hypot(o.x - dot.x, o.y - dot.y) < near)) >= 0; ) {
      const [o] = out.splice(k, 1), n = o.n + dot.n;
      dot.x = (o.x * o.n + dot.x * dot.n) / n;
      dot.y = (o.y * o.n + dot.y * dot.n) / n;
      dot.n = n;
    }
    out.push(dot);
  }
  return out;
}
