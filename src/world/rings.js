// Street shadows are drawn in three rings around the player: up to 26, 110 and 420 metres. Drawing everything into each
// of them is the dearest part of a picture, so whatever cannot reach a ring stays out of it.
export const CLOSE = 1, MIDDLE = 2, WIDE = 4;
let now = CLOSE | MIDDLE | WIDE;

export function watchRings(csm) {
  csm.lights.forEach(({ shadow }, i) => {
    const set = shadow.updateMatrices; // the renderer calls this right before it walks through the scene for one ring
    shadow.updateMatrices = function (...a) {
      now = 1 << i;
      return set.apply(this, a);
    };
  });
}

/** Lets a mesh cast its shadow into these rings only. */
export function casts(mesh, rings) {
  return Object.defineProperty(mesh, 'castShadow', { get: () => (rings & now) !== 0, set() {}, configurable: true, enumerable: true });
}
