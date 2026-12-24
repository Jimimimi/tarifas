// Olympus, and the Pierian mountains beside it, from Katerini. The coarse grid of City.addBackdrop drowns in the haze long before 25 km,
// and on a clear day here that is the whole view to the south-west. So this part of the horizon has a finer grid (range.bin, see
// tools/build-map.mjs) and air of its own: the plain fades like everything else, the summits stand out over it, unless there are clouds.
import * as THREE from 'three';
import { CITY } from '../../tools/cities.mjs';
import { CHUNK, NCZ, noise, X0, Z0 } from '../../tools/geo.mjs';
import { load } from '../files.js';
import { dayAt } from '../game/season.js';

const SNOW = [1500, 1500, 1650, 1900, 2350, 2900, 3200, 3200, 3200, 2700, 2100, 1700]; // from how high up there is snow, month by month
const FIELDS = 0x82805e, HILLS = 0x74734f, WOODS = 0x4a5340, ROCK = 0x8b877f, WHITE = 0xf3f6fb;

/** Does the square kilometre's quarter at x, z of the coarse grid belong to the fine one? Not under the town, and not to the north and east of it. */
export function finer(x, z) {
  const r = CITY.range, i = Math.floor(x / 500) * 500, j = Math.floor(z / 500) * 500;
  return i >= r.x && j >= r.z && i + 500 <= r.x + (r.nx - 1) * r.step && j + 500 <= r.z + (r.nz - 1) * r.step && (i + 500 <= X0 - 1000 || j >= Z0 + NCZ * CHUNK + 1000);
}

export async function addOlympus(scene, clock) {
  const h = new Int16Array(await load('map/range.bin')), { x, z, step, nx, nz } = CITY.range;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), idx = [], line = SNOW[dayAt(clock.now).m - 1], c = new THREE.Color(), to = new THREE.Color();
  const at = (i, j) => h[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
  for (let j = 0, k = 0; j < nz; j++)
    for (let i = 0; i < nx; i++, k++) {
      const X = x + i * step, Z = z + j * step, y = h[k], n = noise(X, Z, 700, 3) - 0.5, steep = Math.hypot(at(i + 1, j) - at(i - 1, j), at(i, j + 1) - at(i, j - 1)) / (2 * step);
      const mix = (colour, from, over) => c.lerp(to.set(colour), THREE.MathUtils.smoothstep(y + n * 260, from, from + over));
      pos.set([X, y, Z], k * 3);
      c.set(FIELDS), mix(HILLS, 160, 200), mix(WOODS, 420, 300), mix(ROCK, 1900, 350);
      // on the steepest walls it does not stay
      mix(WHITE, line, 380), c.lerp(to.set(ROCK), y > line ? THREE.MathUtils.smoothstep(steep, 0.75, 1.3) * 0.75 : 0);
      c.toArray(col, k * 3);
      if (i < nx - 1 && j < nz - 1 && finer(X, Z)) idx.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)), g.setAttribute('color', new THREE.BufferAttribute(col, 3)), g.setIndex(idx), g.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <fog_fragment>', `
      float air = exp(-fogDensity * fogDensity * vFogDepth * vFogDepth), clear = exp(-vFogDepth * (1. / 36000. + max(0., fogDensity - .00013) * .3));
      gl_FragColor.rgb = mix(fogColor, gl_FragColor.rgb, max(air, clear * smoothstep(120., 1300., vUp)));`);
  };
  scene.add(new THREE.Mesh(g, mat));
}
