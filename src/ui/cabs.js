// Cabs on the small map of Athens (public/icons/athens.svg), for the front page and for /admin.

/** The square of the game's Athens that the picture shows, in metres from Syntagma. */
export const BOX = { x: -5200, z: -7200, size: 11100 };

const share = (m) => Math.min(99, Math.max(1, (m / BOX.size) * 100));

/** Where to put the dots, in percent of the picture. Cabs too close to tell apart share a dot, with their number: everybody sets off from Syntagma. */
export function dots(cabs, near = 6) {
  const out = [];
  for (const [x, z] of cabs) {
    const dot = { x: share(x - BOX.x), y: share(z - BOX.z), n: 1 };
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
