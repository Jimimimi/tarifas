// The heart of the map gets extra care: the fountain and lamps of Syntagma, and the Unknown Soldier with his Evzones.
import * as THREE from 'three';
import { STONE as MASONRY, WEAVE } from './grain.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { U } from './materials.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Collects simple solids with a colour each, in a frame turned by `yaw` around (x, z). */
export class Kit {
  constructor() { this.parts = []; }
  add(g, colour, m) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    if (m) g.applyMatrix4(m);
    const c = new THREE.Color(colour), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.parts.push(g);
  }
  box(w, h, d, x, y, z, c, m) { this.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c, m); }
  tube(a, b, r0, r1, c, m, seg = 10) {
    const d = V(...b).sub(V(...a)), len = d.length();
    this.add(new THREE.CylinderGeometry(r1, r0, len, seg).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c, m);
  }
  ball(x, y, z, sx, sy, sz, c, m) { this.add(new THREE.SphereGeometry(1, 14, 10).scale(sx, sy, sz).translate(x, y, z), c, m); }
  lathe(profile, c, m, seg = 48) { this.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg), c, m); }
  mesh(mat) {
    const mesh = new THREE.Mesh(mergeGeometries(this.parts), mat);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

/** One of the guards, facing +x: kilt, fez with its long tassel, red clogs with pompoms, rifle at the shoulder. */
function evzone(k, m) {
  const WHITE = 0xf2efe6, NAVY = 0x18213c, RED = 0x9c1a1c, SKIN = 0xc9966f, BLACK = 0x131313;
  for (const s of [-1, 1]) {
    k.tube([0, 0.08, s * 0.09], [0, 0.95, s * 0.085], 0.056, 0.085, WHITE, m);
    k.ball(0.06, 0.05, s * 0.09, 0.15, 0.05, 0.055, RED, m), k.ball(0.19, 0.1, s * 0.09, 0.045, 0.045, 0.045, BLACK, m);
    k.tube([0, 0.42, s * 0.09], [0, 0.46, s * 0.09], 0.072, 0.072, BLACK, m); // garter
    k.tube([0, 1.42, s * 0.2], [s > 0 ? 0.03 : 0, 1.13, s * 0.26], 0.075, 0.1, WHITE, m), k.tube([0, 1.13, s * 0.26], [s > 0 ? 0.22 : 0.02, s > 0 ? 1.12 : 0.88, s > 0 ? 0.2 : 0.25], 0.05, 0.035, NAVY, m);
    k.ball(s > 0 ? 0.25 : 0.02, s > 0 ? 1.12 : 0.83, s > 0 ? 0.19 : 0.25, 0.035, 0.05, 0.035, SKIN, m);
  }
  // four hundred pleats, roughly
  const kilt = new THREE.CylinderGeometry(0.17, 0.4, 0.46, 72, 1, true), p = kilt.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const f = i % 2 ? 1 : 0.86; p.setX(i, p.getX(i) * f), p.setZ(i, p.getZ(i) * f); }
  kilt.computeVertexNormals();
  k.add(kilt.translate(0, 0.83, 0), WHITE, m);
  k.tube([0, 1.0, 0], [0, 1.46, 0], 0.165, 0.19, NAVY, m, 16), k.tube([0, 1.03, 0], [0, 1.1, 0], 0.172, 0.172, RED, m, 16);
  k.box(0.02, 0.36, 0.05, 0.17, 1.08, 0.07, 0xc9a24a, m), k.box(0.02, 0.36, 0.05, 0.17, 1.08, -0.07, 0xc9a24a, m);
  k.tube([0, 1.45, 0], [0.01, 1.56, 0], 0.055, 0.05, SKIN, m), k.ball(0.02, 1.65, 0, 0.1, 0.125, 0.085, SKIN, m);
  k.tube([-0.005, 1.7, 0], [-0.03, 1.81, 0], 0.1, 0.085, RED, m, 18), k.tube([-0.04, 1.8, 0.03], [-0.1, 1.2, 0.17], 0.012, 0.03, BLACK, m, 6);
  k.tube([0.2, 0.98, 0.2], [-0.05, 1.98, 0.17], 0.018, 0.012, 0x3a2616, m), k.tube([-0.05, 1.98, 0.17], [-0.12, 2.26, 0.16], 0.006, 0.003, 0xb9bdc0, m);
}

export function flagMaterial(mats) {
  const c = document.createElement('canvas');
  c.width = 540, c.height = 360;
  const g = c.getContext('2d');
  for (let i = 0; i < 9; i++) (g.fillStyle = i % 2 ? '#f4f5f7' : '#1257a8'), g.fillRect(0, i * 40, 540, 40);
  g.fillStyle = '#1257a8', g.fillRect(0, 0, 200, 200);
  g.fillStyle = '#f4f5f7', g.fillRect(80, 0, 40, 200), g.fillRect(0, 80, 200, 40);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return mats.lit('flag', new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.8 }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float along = uv.x; transformed.z += sin(along * 7. - uTime * 4.2 + modelMatrix[3].x) * .16 * along + sin(along * 13. - uTime * 6.1 + uv.y * 2.) * .05 * along; transformed.y -= along * along * .22;`);
  }, { relief: [WEAVE, 0.12, 0.3, 0.2] });
}

export function dressSyntagma(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.8, 0.22, 0.35] });
  const glows = [], globes = [];
  const MARBLE = 0xddd6c8, IRON = 0x23292a;

  // ---- fountain: a wide basin, two bowls, jets
  const fx = 8, fz = -7, fy = H(fx, fz), f = new Kit();
  f.lathe([[6.6, 0], [6.6, 0.5], [6.75, 0.5], [6.75, 0.62], [6.1, 0.62], [6.1, 0.12], [0, 0.12]], MARBLE);
  f.lathe([[0.9, 0.1], [0.7, 0.5], [0.42, 0.9], [0.45, 1.35], [1.5, 1.62], [2.2, 1.95], [2.28, 2.02], [2.1, 2.02], [1.2, 1.75], [0, 1.72]], MARBLE);
  f.lathe([[0.3, 1.7], [0.2, 2.2], [0.24, 2.7], [0.8, 2.86], [1.1, 3.06], [1.02, 3.08], [0, 2.92]], MARBLE);
  const fountain = f.mesh(stone);
  fountain.position.set(fx, fy, fz);
  scene.add(fountain);
  const water = new THREE.Group();
  const pond = mats.lit('pond', new THREE.MeshStandardMaterial({ color: 0x2c5558, roughness: 0.06, metalness: 0.1 }), (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec3 vP;').replace('#include <normal_fragment_maps>', `
      float r = length(vP.xz); vec2 o = vP.xz / max(r, .1) * cos(r * 9. - uTime * 6.) * .10 + vec2(sin(vP.x * 11. + uTime * 3.), cos(vP.z * 13. - uTime * 2.6)) * .06;
      normal = normalize((viewMatrix * vec4(o.x, 1., o.y, 0.)).xyz);`);
  });
  for (const [r, y] of [[6.1, 0.48], [2.1, 1.98], [1.0, 3.05]]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), pond);
    m.position.y = y;
    m.receiveShadow = true;
    water.add(m);
  }
  const N = 2600, a = new Float32Array(N * 4), p0 = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const kind = i % 10 < 3 ? 0 : i % 10 < 6 ? 1 : 2, t = (Math.floor(Math.random() * (kind === 2 ? 14 : 24)) / (kind === 2 ? 14 : 24)) * 6.2832 + Math.random() * 0.03;
    a.set([kind, t, Math.random(), Math.random()], i * 4);
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p0, 3)).setAttribute('a', new THREE.BufferAttribute(a, 4));
  g.boundingSphere = new THREE.Sphere(V(0, 2, 0), 8);
  const jets = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: U.time, uDay: U.day, uNight: U.night },
    vertexShader: /* glsl */ `attribute vec4 a; uniform float uTime; varying float vA;
      void main(){
        float t = fract(a.z + uTime * (a.x < .5 ? .85 : a.x < 1.5 ? 1.15 : .62)), c = cos(a.y), s = sin(a.y); vec3 p;
        if (a.x < .5) p = vec3(c * (1.1 + t * .75), 3.05 - t * t * 1.05, s * (1.1 + t * .75));          // upper bowl spills into the lower
        else if (a.x < 1.5) p = vec3(c * (2.28 + t * .6), 2.0 - t * t * 1.5, s * (2.28 + t * .6));      // lower bowl into the basin
        else { float r = 5.5 - t * 2.9; p = vec3(c * r, .5 + 9.2 * t * (1. - t), s * r); }               // jets from the rim
        p += (fract(vec3(a.w * 37., a.w * 71., a.w * 113.)) - .5) * (.05 + .16 * t);
        vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(projectionMatrix[1][1] * 26. * (.7 + a.w) / -v.z, 1., 14.); vA = smoothstep(1., .8, t) * .5;
      }`,
    fragmentShader: /* glsl */ `uniform float uDay, uNight; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.95, .98, 1.) * (.9 * uDay + .06) + vec3(1., .86, .62) * .55 * uNight, vA * smoothstep(.5, .15, d)); }`,
  }));
  water.add(jets);
  water.position.copy(fountain.position);
  scene.add(water);
  glows.push(fx, fy, fz, 4.5, 4.2, 3.6, 2.6);

  // ---- old-style lamps: three globes on an iron post
  const L = new Kit(), post = (x, z) => {
    const y = H(x, z), m = new THREE.Matrix4().makeTranslation(x, y, z);
    L.lathe([[0.22, 0], [0.22, 0.2], [0.12, 0.42], [0.075, 0.6], [0.06, 3.3], [0.1, 3.4], [0.04, 3.55], [0, 4.0]], IRON, m, 12);
    for (let k = 0; k < 3; k++) {
      const t = k * 2.094, c = Math.cos(t) * 0.5, s = Math.sin(t) * 0.5;
      L.tube([0, 3.25, 0], [c, 3.42, s], 0.02, 0.02, IRON, m, 6);
      globes.push(new THREE.SphereGeometry(0.17, 14, 10).translate(x + c, y + 3.6, z + s));
    }
    globes.push(new THREE.SphereGeometry(0.19, 14, 10).translate(x, y + 4.12, z));
    glows.push(x, y, z, 3.9, 5.2, 3.9, 2.4);
  };
  for (let k = 0; k < 10; k++) post(fx + Math.cos(k * 0.628 + 0.3) * 15, fz + Math.sin(k * 0.628 + 0.3) * 15);
  for (const x of [-42, -26, 38, 54]) for (const z of [-15, 1]) post(x, z);
  for (const x of [-30, -8, 18, 40]) for (const z of [-46, 32]) post(x, z);

  // ---- the Unknown Soldier: relief wall, sentry boxes, two Evzones (u = towards the Parliament, v = along the wall)
  const mx = 137.5, mz = 16.5, yaw = -0.184, my = H(mx - 4, mz), at = (u, v, y = 0, turn = 0) =>
    new THREE.Matrix4().makeRotationY(yaw).setPosition(mx, my, mz).multiply(new THREE.Matrix4().makeRotationY(turn).setPosition(u, y, v));
  const W = new Kit(), STONE = 0xd8cbb0;
  W.box(1.4, 4.4, 46, 7.4, -0.6, 0, STONE, at(0, 0)), W.box(1.7, 0.35, 46.6, 7.4, 3.8, 0, 0xe4d9c2, at(0, 0));
  W.box(1.9, 5.2, 13, 7.2, -0.6, 0, 0xe0d4bb, at(0, 0)), W.box(2.2, 0.4, 13.6, 7.2, 4.6, 0, 0xe9dfca, at(0, 0));
  for (let k = 0; k < 9; k++) W.box(0.06, 0.05, 45.8, 6.68, 0.25 + k * 0.42, 0, 0xb6a98e, at(0, 0)); // courses
  // fallen hoplite in relief
  W.ball(6.25, 2.3, 0.2, 0.14, 0.34, 1.0, STONE, at(0, 0)), W.ball(6.22, 2.55, -1.35, 0.15, 0.24, 0.22, STONE, at(0, 0)), W.ball(6.25, 2.62, -1.4, 0.13, 0.3, 0.1, STONE, at(0, 0));
  W.tube([6.25, 2.25, 1.0], [6.22, 2.5, 1.8], 0.17, 0.13, STONE, at(0, 0)), W.tube([6.22, 2.5, 1.8], [6.25, 2.0, 2.6], 0.13, 0.08, STONE, at(0, 0)), W.tube([6.25, 2.1, 0.9], [6.25, 1.98, 2.7], 0.16, 0.08, STONE, at(0, 0));
  W.add(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 28).rotateZ(Math.PI / 2).translate(6.2, 2.2, -0.45), 0xcdbf9f, at(0, 0));
  for (let k = 0; k < 14; k++) W.box(0.03, 0.09, 0.28 + ((k * 37) % 5) * 0.06, 6.23, 0.9 + (k % 2) * 0.24, -3 + Math.floor(k / 2) * 1.0, 0x6f6450, at(0, 0)); // names of battles
  for (const s of [-1, 1]) {
    // stairs up to the forecourt
    for (let k = 0; k < 12; k++) W.box(0.42, 0.3, 7, 2.6 + k * 0.42, -0.1 + k * 0.29, s * 27, 0xd5cbb8, at(0, 0));
    W.box(1.05, 2.3, 1.05, 5.4, 0, s * 9.5, 0xeeebe2, at(0, 0)), W.box(0.02, 1.95, 0.72, 4.86, 0.05, s * 9.5, 0x1a1d22, at(0, 0));
    W.box(0.03, 2.3, 0.12, 4.86, 0, s * 9.5 - 0.46, 0x1d5aa6, at(0, 0)), W.box(0.03, 2.3, 0.12, 4.86, 0, s * 9.5 + 0.46, 0x1d5aa6, at(0, 0));
    W.add(new THREE.ConeGeometry(0.86, 0.55, 4).rotateY(Math.PI / 4).translate(5.4, 2.57, s * 9.5), 0x1d5aa6, at(0, 0));
    evzone(W, at(3.9, s * 7.4, 0, Math.PI));
    W.tube([6, 0, s * 15], [6, 8.5, s * 15], 0.06, 0.045, 0xd9dcdc, at(0, 0));
    const spot = V(0, 0, 0).applyMatrix4(at(4, s * 8));
    glows.push(spot.x, my, spot.z, 4.5, 5.4, 4.4, 2.8);
  }
  const wall = W.mesh(stone);
  scene.add(L.mesh(stone), wall);
  const flag = new THREE.PlaneGeometry(2.7, 1.8, 18, 6).translate(1.4, 0, 0), fm = flagMaterial(mats);
  const fly = (pos, k = 1) => {
    const m = new THREE.Mesh(flag, fm);
    m.position.copy(pos);
    m.rotation.y = 0.9;
    m.scale.setScalar(k);
    m.castShadow = true;
    scene.add(m);
  };
  for (const s of [-1, 1]) fly(V(0, 0, 0).applyMatrix4(at(6, s * 15, 7.5)));
  const bulbs = new THREE.Mesh(mergeGeometries(globes), new THREE.MeshBasicMaterial());
  scene.add(bulbs);
  return { glows, bulbs: bulbs.material };
}
