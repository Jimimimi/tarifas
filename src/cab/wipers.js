// Two wipers in step: arms on spindles in the scuttle, blades that bend with the glass and park along its lower edge.
import * as THREE from 'three';
import { WIPE } from './glass.js';
import { curve, lerp, skin, sm, V } from './kit.js';

const UP = V(0.56, 0.83, 0).normalize(); // away from the glass

/** screenAt(x, y): place on the glass, x and y in the glass shader's own metres. */
export function buildWipers(scene, mat, screenAt) {
  const pairs = WIPE.blades.map(({ at, r0, r1 }) => {
    const mid = lerp(r0, r1, 0.47), H = WIPE.off;
    // rest shapes in [along the arm, across it, off the glass]
    const arm = skin(curve([[-0.022, 0, 0.034], [0, 0, 0.037], [0.05, 0.004, 0.036], [0.075, 0.008, 0.041], [mid * 0.62, H * 0.62, 0.036], [mid - 0.02, H - 0.004, 0.023], [mid + 0.012, H, 0.02]], 17).map(([r, h, u], i) => {
      const t = i / 16, w = lerp(0.0115, 0.0048, sm(0.05, 0.6, t)) * (i % 16 ? 1 : 0.3), k = i % 16 ? 0.0045 : 0.001;
      return [[-w, -k], [-w, k * 0.4], [-w * 0.6, k], [w * 0.6, k], [w, k * 0.4], [w, -k], [-w, -k]].map(([a, b]) => [r, h + a, u + b]);
    }));
    const blade = skin(Array.from({ length: 15 }, (_, i) => {
      const t = i / 14, e = Math.min(t, 1 - t), k = sm(-0.01, 0.06, e), tall = 0.0075 + 0.0055 * sm(0, 0.45, e);
      return [[-0.0012, 0.0002], [-0.0016, 0.006], [-0.0062, 0.0085], [-0.0055, tall * 0.8 + 0.004], [0.0015, tall + 0.0055], [0.0062, 0.0085], [0.0016, 0.006], [0.0012, 0.0002], [-0.0012, 0.0002]].map(([a, b]) => [lerp(r0, r1, t), H + a * k, b * (0.4 + 0.6 * k)]);
    }));
    return [arm, blade].map((g) => {
      const m = new THREE.Mesh(g, mat);
      m.castShadow = false;
      m.receiveShadow = true;
      m.frustumCulled = false;
      Object.assign(m.userData, { loose: true, at, p: g.attributes.position.array.slice(), n: g.attributes.normal.array.slice() });
      scene.add(m);
      return m;
    });
  }).flat();
  let last;
  const R = V(), A = V(), N = V(), P = V(), Q = V();
  /** a: how far the arms have swung from rest. */
  pairs.pose = (a) => {
    if (a === last) return;
    last = a;
    const c = Math.cos(a + WIPE.base), s = Math.sin(a + WIPE.base);
    for (const m of pairs) {
      const { at, p, n } = m.userData, pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal;
      const put = (r, h, u, o) => screenAt(at[0] + c * r - s * h, at[1] + s * r + c * h, o).addScaledVector(UP, u);
      // one frame of axes for the whole arm: the glass bends too little to turn its light
      put(0.3, 0, 0, P);
      R.copy(put(0.32, 0, 0, Q)).sub(P).normalize();
      A.copy(put(0.3, 0.02, 0, Q)).sub(P).normalize();
      for (let i = 0; i < pos.count; i++) {
        put(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], P);
        pos.setXYZ(i, P.x, P.y, P.z);
        N.set(0, 0, 0).addScaledVector(R, n[i * 3]).addScaledVector(A, n[i * 3 + 1]).addScaledVector(UP, n[i * 3 + 2]).normalize();
        nor.setXYZ(i, N.x, N.y, N.z);
      }
      pos.needsUpdate = nor.needsUpdate = true;
    }
  };
  pairs.pose(0);
  return pairs;
}
