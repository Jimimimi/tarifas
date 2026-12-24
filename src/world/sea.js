// The sea before a city, and the quay it washes against. tools/sea.mjs says where the water begins. A river through the town is drawn the same way.
import * as THREE from 'three';
import earcut from 'earcut';
import { X0, Z0, CHUNK, NCX, NCZ } from '../../tools/geo.mjs';
import { here } from '../../tools/cities.mjs';
import { load } from '../files.js';
import { STONE as MASONRY } from './grain.js';
import { mirrored } from './round.js';

const DEEP = -1.6, KERB = 0.14, COPING = 0.55, PIECE = 8; // metres: how far down the quay is built, the edge of the paving, the width of its stones, and how long a piece follows the ground

// The Euripus runs like a river under the old bridge of Chalcis, and about every six hours it turns round. at: where it is fastest; along: the way of the
// strait; far, wide: metres along and across it until it is still. Six hours of the city's clock are five minutes, so one can wait for it.
const STREAM = here({ chalcis: { at: [-276, 80], along: [-0.381, 0.924], far: 330, wide: 90 } });
const TURNS = 600_000, FASTEST = 3.2; // milliseconds from one flood to the next, metres in a second
const stream = { value: new THREE.Vector2() }; // how far the water has come, how fast it is
/** Once for each picture. ms: the clock of the city, so that everybody sees it run the same way. */
export function flow(ms) {
  const a = ((ms % TURNS) / TURNS) * 2 * Math.PI;
  stream.value.set((-Math.cos(a) * FASTEST * TURNS) / 2000 / Math.PI, Math.sin(a));
}
const g2 = ([x, y]) => `vec2(${x.toFixed(4)}, ${y.toFixed(4)})`;
const CURRENT = STREAM && /* glsl */ `
  // long streaks that drift with it, eddies between them, and foam where it is strong
  vec2 way = ${g2(STREAM.along)}, rel = vSea.xz - ${g2(STREAM.at)}; vec2 st = vec2(dot(rel, way), dot(rel, vec2(-way.y, way.x)));
  float swift = abs(uStream.y) * exp(-pow(abs(st.x) / ${STREAM.far.toFixed(1)}, 2.)) * smoothstep(${(STREAM.wide * 1.6).toFixed(1)}, ${(STREAM.wide * 0.5).toFixed(1)}, abs(st.y));
  vec2 run = vec2(st.x - uStream.x, st.y + sin(st.x * .05 + uTime * .3) * 1.6);
  vec4 s1 = texture2D(tNoise, run * vec2(.011, .06)), s2 = texture2D(tNoise, run * vec2(.07, .24) + s1.xy * .16);`;

export const RIPPLES = /* glsl */ `
  // three swells that cross, a finer chop on top, and gusts that roughen one patch and leave the next like glass
  vec2 q = vSea.xz; float far = length(fwidth(q)), gust = texture2D(tNoise, q * .0021 + uTime * .0016).g;
  vec2 o = vec2(.8, .35) * cos(dot(q, vec2(.8, .35)) * .42 + uTime * 1.1) + vec2(-.3, .9) * cos(dot(q, vec2(-.3, .9)) * .63 - uTime * 1.35) + vec2(.55, -.7) * cos(dot(q, vec2(.55, -.7)) * 1.13 + uTime * 1.9);
  o = o * .022 / (1. + far * .8);
  vec2 a = texture2D(tNoise, q * .083 + vec2(uTime * .021, uTime * .013)).rg - .5, b = texture2D(tNoise, q * .031 - vec2(uTime * .012, -uTime * .009)).gb - .5;
  o += (a * .16 + b * .13) * (.35 + 1.3 * gust) / (1. + far * 2.5);
  ${STREAM ? 'o += ((s1.rg - .5) * .2 + (s2.gb - .5) * .34) * swift / (1. + far * 1.6);' : ''}
  normal = normalize((viewMatrix * vec4(o.x, 1., o.y, 0.)).xyz);`;

/** It mirrors the sky alone: the light that is kept for streets ends a few steps from the quay. */
function water(rings, mats) {
  const pos = [], idx = [];
  // islands turn the other way round
  const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };
  const outer = rings.filter((r) => area(r) > 0), holes = rings.filter((r) => area(r) <= 0);
  const within = ([x, z], r) => { let odd = false; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd; };
  for (const r of outer) {
    const mine = holes.filter((h) => within(h[0], r)), all = [r, ...mine], flat = all.flat(2), from = pos.length / 3, starts = [];
    let n = 0;
    for (const p of all.slice(0, -1)) starts.push((n += p.length));
    const t = earcut(flat, starts);
    for (let i = 0; i < flat.length; i += 2) pos.push(flat[i], 0, flat[i + 1]);
    for (let i = 0; i < t.length; i += 3) {
      const [a, b, c] = [t[i], t[i + 1], t[i + 2]], up = (flat[b * 2] - flat[a * 2]) * (flat[c * 2 + 1] - flat[a * 2 + 1]) - (flat[b * 2 + 1] - flat[a * 2 + 1]) * (flat[c * 2] - flat[a * 2]) < 0;
      idx.push(from + a, from + (up ? b : c), from + (up ? c : b));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mats.lit('sea', new THREE.MeshStandardMaterial({ color: here({ larissa: 0x343d2a }) ?? 0x16353f, roughness: 0.13, metalness: 0.02, defines: { STANDARD: '', AMBIENT_READ: '' } }), (s) => {
    if (STREAM) s.uniforms.uStream = stream;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D tNoise; varying vec3 vSea;' + (STREAM ? '\nuniform vec2 uStream;' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(.72, .8, .86), vec3(1.2, 1.16, 1.05), texture2D(tNoise, vSea.xz * .0013).r);' + (STREAM ? `${CURRENT}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .7, .7), swift * .45 * smoothstep(.65, .92, s2.r * .7 + s1.g * .42)) + vec3(.0, .012, .014) * swift;` : ''))
      // waves too small to be seen one by one still scatter the light
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness + .16 * smoothstep(.02, 1.2, length(fwidth(vSea.xz)));')
      .replace('#include <normal_fragment_maps>', RIPPLES);
  }));
  m.receiveShadow = true;
  m.name = 'sea';
  return m;
}

/** A stone wall down into the water, and big pale stones along its top. closed: rings, or lines with the water on the same side. */
function quay(rings, H, mats, closed) {
  const pos = [], nrm = [], col = [], idx = [], wall = new THREE.Color(0x9a9284), wet = new THREE.Color(0x3d4038), stone = new THREE.Color(0xcfc8b8), X1 = X0 + NCX * CHUNK, Z1 = Z0 + NCZ * CHUNK;
  const quad = (P, n, c) => { const k = pos.length / 3; P.forEach((p, i) => (pos.push(...p), nrm.push(...n), col.push(c[i].r, c[i].g, c[i].b))); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (const r of rings) r.forEach((A, i) => {
    if (!closed && i === r.length - 1) return;
    const B = r[(i + 1) % r.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l, n = Math.max(1, Math.ceil(l / PIECE)); // nx, nz: towards the land
    if (l < 0.02 || ![A, B].every(([x, z]) => x > X0 && x < X1 && z > Z0 && z < Z1)) return;
    for (let k = 0; k < n; k++) {
      const [a, b] = [k / n, (k + 1) / n].map((t) => { const x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t; return { x, z, y: H(x, z) + KERB + 0.1 }; }), at = (p, o, y) => [p.x + nx * o, y, p.z + nz * o], out = -0.12;
      quad([at(b, 0, DEEP), at(a, 0, DEEP), at(a, 0, 0.35), at(b, 0, 0.35)], [-nx, 0, -nz], [wet, wet, wet, wet]);
      quad([at(b, 0, 0.35), at(a, 0, 0.35), at(a, 0, a.y), at(b, 0, b.y)], [-nx, 0, -nz], [wet, wet, wall, wall]);
      quad([at(b, out, b.y - 0.3), at(a, out, a.y - 0.3), at(a, out, a.y), at(b, out, b.y)], [-nx, 0, -nz], [stone, stone, stone, stone]);
      quad([at(b, out, b.y), at(a, out, a.y), at(a, COPING, a.y), at(b, COPING, b.y)], [0, 1, 0], [stone, stone, stone, stone]);
      quad([at(a, COPING, a.y - 0.4), at(b, COPING, b.y - 0.4), at(b, COPING, b.y), at(a, COPING, a.y)], [nx, 0, nz], [stone, stone, stone, stone]);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mats.lit('quay', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.8, 0.3, 0.35] }));
  m.receiveShadow = true;
  return m;
}

export async function addSea(scene, city, mats) {
  const file = await load('map/sea.json', 'json'), points = (list) => list.map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2] / 10, r[i * 2 + 1] / 10]));
  // a city with beaches says where it has a quay as well
  const rings = points(file.water || file);
  scene.add(water(rings, mats), mirrored(quay(file.quay ? points(file.quay) : rings, city.H, mats, !file.quay)));
}
