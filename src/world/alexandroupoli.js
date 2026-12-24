// What stands in the open in Alexandroupoli: the fountain at the foot of the lighthouse and the light on its top, benches and globes along
// the sea front, the busts and the memorials. Where they stand is from OpenStreetMap, their shapes are our own.
import * as THREE from 'three';
import { STONE as MASONRY } from './grain.js';
import { U } from './materials.js';
import { solid } from './monuments.js';
import { Kit } from './syntagma.js';

const MARBLE = 0xe4dfd2, PALE = 0xf0ece2, BRONZE = 0x45443a, IRON = 0x23292a, WOOD = 0x8a6440;
const LIGHT = [-81.05, 372.3], LAMP = 16.25; // the lighthouse, and how high its lamp is over the ground

/** A place to stand, for one who looks towards yaw (0 is east, a quarter turn north). */
const place = (x, y, z, yaw, k = 1) => new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z);

/** Head and shoulders, looking along +x. */
function bust(k, m, col) {
  k.tube([0, 0, 0], [0, 0.22, 0], 0.13, 0.17, col, m, 14), k.ball(0, 0.3, 0, 0.17, 0.17, 0.3, col, m);
  k.tube([0, 0.4, 0], [0.02, 0.58, 0], 0.075, 0.07, col, m), k.ball(0.03, 0.71, 0, 0.115, 0.15, 0.1, col, m), k.ball(0.14, 0.69, 0, 0.03, 0.04, 0.025, col, m), k.ball(0.09, 0.61, 0, 0.06, 0.05, 0.06, col, m);
}
/** Someone upright, looking along +x; lift: how high the right hand is. */
function figure(k, m, col, lift) {
  for (const s of [-1, 1]) {
    k.tube([s * 0.14, 0.05, s * 0.1], [0, 0.95, s * 0.09], 0.065, 0.1, col, m), k.ball(s * 0.14 + 0.08, 0.05, s * 0.1, 0.14, 0.05, 0.06, col, m);
    const hand = s < 0 ? [0.2, 0.95, -0.34] : [0.3, lift, 0.34], elbow = [0.06, (hand[1] + 1.4) / 2 - 0.05, s * 0.34];
    k.tube([0, 1.42, s * 0.2], elbow, 0.075, 0.06, col, m), k.tube(elbow, hand, 0.06, 0.045, col, m), k.ball(...hand, 0.055, 0.06, 0.045, col, m);
  }
  k.tube([0, 0.62, 0], [0, 1.05, 0], 0.23, 0.18, col, m, 14), k.tube([0, 0.9, 0], [0, 1.45, 0], 0.17, 0.2, col, m, 14), k.ball(0, 1.44, 0, 0.13, 0.09, 0.25, col, m);
  k.tube([0, 1.45, 0], [0.01, 1.58, 0], 0.06, 0.055, col, m), k.ball(0.02, 1.68, 0, 0.105, 0.135, 0.09, col, m);
}

/** The lamp of the lighthouse: white, three flashes every fifteen seconds. Three thin beams, close together, that go round once in that time. */
function beacon(scene, y) {
  const uniforms = { uTime: U.time, uNight: U.night }, turning = new THREE.Group(), R = 420, SPREAD = 0.42;
  // each a strip that the shader turns to whoever looks: which beam, how far along it, which edge
  const pos = [];
  for (const k of [-1, 0, 1]) for (let q = 0; q < 12; q++) { const [n, f] = [q / 12, (q + 1) / 12]; for (const [t, e] of [[n, -1], [n, 1], [f, 1], [n, -1], [f, 1], [f, -1]]) pos.push(k * SPREAD, t, e); }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const beams = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: /* glsl */ `uniform float uTime; varying vec2 vA;
      void main(){ float a = uTime * 6.28319 / 15. + position.x, far = position.y * position.y; vA = vec2(far, position.z);
        vec3 way = vec3(cos(a), 0., sin(a)), p = way * mix(1.4, ${R}., far), eye = (inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz;
        p += normalize(cross(way, eye - p) + 1e-5) * position.z * mix(.5, 9., far);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `uniform float uNight; varying vec2 vA;
      void main(){ float e = 1. - vA.y * vA.y, f = pow(1. - vA.x, 3.) * e * e * uNight * .16; if (f < .0004) discard; gl_FragColor = vec4(vec3(1., .95, .82) * f, 1.); }`,
  }));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R + 10);
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial());
  lens.onBeforeRender = (_, __, camera) => {
    // it flashes for whoever a beam is passing
    const e = camera.matrixWorld.elements, a = Math.atan2(e[14] - LIGHT[1], e[12] - LIGHT[0]), now = (U.time.value * Math.PI * 2) / 15;
    const near = Math.min(...[-1, 0, 1].map((k) => Math.abs(Math.atan2(Math.sin(now + k * SPREAD - a), Math.cos(now + k * SPREAD - a)))));
    lens.material.color.setRGB(1, 0.95, 0.82).multiplyScalar(0.7 + U.night.value * (3 + 60 * Math.max(0, 1 - near / 0.09)));
  };
  turning.add(beams, lens);
  turning.position.set(LIGHT[0], y, LIGHT[1]);
  scene.add(turning);
}

export function dressAlexandroupoli(scene, city, mats) {
  const H = (x, z) => city.H(x, z) + 0.14, S = new Kit(), M = new Kit(), G = new Kit(), glows = [];
  const lit = (x, z, r, k = 1) => glows.push(x, H(x, z), z, r, 5.4 * k, 4.4 * k, 2.8 * k);
  /** A block of stone nobody can drive through; its top, in metres above the sea. */
  const plinth = (x, z, yaw, l, w, h, col = MARBLE) => {
    const m = place(x, H(x, z), z, yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a * l) / 2, 0, (b * w) / 2).applyMatrix4(m));
    S.box(l + 0.5, 0.75, w + 0.5, 0, -0.6, 0, col, m), S.box(l, h, w, 0, 0, 0, col, m), S.box(l + 0.14, 0.12, w + 0.14, 0, h - 0.12, 0, PALE, m);
    P.forEach((a, i) => { const b = P[(i + 1) % 4]; solid(city, [a.x, a.z, b.x, b.z, H(x, z) + h]); });
    return H(x, z) + h;
  };

  // ---- the fountain between the lighthouse and the sea: a basin faced with stone, low jets along its middle
  {
    const Q = [[-88.7, 377], [-81.8, 390.6], [-67, 383.2], [-73.9, 369.4]], y = Math.max(...Q.map(([x, z]) => H(x, z))), c = [0, 1].map((k) => Q.reduce((s, p) => s + p[k] / 4, 0));
    const yaw = Math.atan2(-(Q[2][1] - Q[1][1]), Q[2][0] - Q[1][0]), m = place(c[0], y, c[1], yaw), l = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]) - 0.4, w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]) - 0.4;
    S.box(l, 0.7, w, 0, -0.62, 0, 0x7fa3a6, m);
    for (const s of [-1, 1]) S.box(l, 1.1, 0.45, 0, -0.6, s * (w / 2 - 0.22), 0xc9bb9c, m), S.box(0.45, 1.1, w, s * (l / 2 - 0.22), -0.6, 0, 0xc9bb9c, m), S.box(l + 0.1, 0.09, 0.6, 0, 0.5, s * (w / 2 - 0.22), PALE, m), S.box(0.6, 0.09, w + 0.1, s * (l / 2 - 0.22), 0.5, 0, PALE, m);
    Q.forEach((a, i) => { const b = Q[(i + 1) % 4]; solid(city, [...a, ...b, y + 0.6]); });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(l - 0.8, w - 0.8).rotateX(-Math.PI / 2).rotateY(yaw), mats.lit('basin', new THREE.MeshStandardMaterial({ color: 0x2f6f78, roughness: 0.08, metalness: 0.1 })));
    water.position.set(c[0], y + 0.36, c[1]);
    scene.add(water);
    const n = 1500, a = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) a.set([((k % 9) / 8 - 0.5) * (l - 4), ((k * 0.754877) % 1) * 6.2832, (k * 0.56984) % 1, (k * 0.3247) % 1], k * 4);
    const jets = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)).setAttribute('a', new THREE.BufferAttribute(a, 4));
    jets.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.5, 0), 11);
    const spray = new THREE.Points(jets, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uTime: U.time, uNight: U.night, uDay: U.day },
      vertexShader: /* glsl */ `attribute vec4 a; uniform float uTime; varying float vA;
        void main(){ float t = fract(a.z + uTime * .62), up = 2.6 + .5 * cos(a.x * .55) + .4 * a.w; vec3 p = vec3(a.x, 0., 0.);
          p.xz += vec2(cos(a.y), sin(a.y)) * t * .42 * a.w; p.y = .25 + up * 4. * t * (1. - t);
          vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(projectionMatrix[1][1] * 60. * (.4 + t) / -v.z, 1., 40.); vA = .42 * smoothstep(1., .7, t); }`,
      fragmentShader: /* glsl */ `uniform float uNight, uDay; varying float vA;
        void main(){ vec3 c = mix(vec3(.72, .8, .84) * (.25 + .75 * uDay), vec3(.95, .8, .5), uNight * .7); gl_FragColor = vec4(c, vA * smoothstep(.5, .08, length(gl_PointCoord - .5))); }`,
    }));
    spray.applyMatrix4(m);
    scene.add(spray);
    lit(c[0], c[1], 9, 1);
  }
  lit(LIGHT[0] - 3, LIGHT[1] - 5, 7, 1.2);
  beacon(scene, H(...LIGHT) + LAMP);

  // ---- along the square by the sea: benches that look out, and globes on short iron posts
  for (let k = 0; k < 9; k++) {
    const t = k / 8, x = -118 - 168 * t, z = 434 + 71 * t, m = place(x, H(x, z), z, -Math.PI / 2 - 0.39);
    if (k % 2) {
      for (const s of [-0.75, 0.75]) S.box(0.5, 0.42, 0.14, 0, 0, s, 0xb9b2a4, m);
      for (let q = 0; q < 4; q++) S.box(0.1, 0.05, 1.9, -0.2 + q * 0.13, 0.42, 0, WOOD, m);
      for (let q = 0; q < 2; q++) S.box(0.05, 0.12, 1.9, -0.27, 0.6 + q * 0.18, 0, WOOD, m);
    } else {
      M.tube([0, 0, 0], [0, 0.5, 0], 0.13, 0.07, IRON, m), M.tube([0, 0.5, 0], [0, 3.3, 0], 0.055, 0.045, IRON, m), M.tube([0, 3.3, 0], [0, 3.42, 0], 0.045, 0.14, IRON, m), G.ball(0, 3.62, 0, 0.22, 0.22, 0.22, 0xffffff, m);
      lit(x, z, 6, 0.8);
    }
  }

  // ---- busts: Kanaris and Visvizi of the sea fights of 1821, Mazarakis who brought the army in 1920, Zarifis who paid for the academy
  for (const [x, z, yaw, col] of [[4, 333, -1.1, 'marble'], [36, 332, -1.1, 'marble'], [-231, 433, -1.15, 'metal'], [-371, 377, 0.3, 'marble']]) {
    const m = place(x, plinth(x, z, yaw, 0.72, 0.72, 1.75), z, yaw, 1.25);
    col === 'metal' ? bust(M, m, BRONZE) : bust(S, m, PALE);
    lit(x, z, 3, 0.5);
  }
  // ---- the park beside the academy: three of the Resistance in bronze, and the stone of the Russians who drew the streets of the town in 1878
  {
    const x = -292, z = 352, yaw = 0.45, top = plinth(x, z, yaw, 2.2, 3.4, 1.1);
    for (const [u, v, lift, turn] of [[0.2, -0.9, 1.1, 0.2], [0.35, 0, 2.15, 0], [0, 0.95, 1.5, -0.25]]) { const p = new THREE.Vector3(u, 0, v).applyMatrix4(place(x, top, z, yaw)); figure(M, place(p.x, top, p.z, yaw + turn, 1.35), BRONZE, lift); }
    lit(x, z, 5, 0.7);
    const sx = -262, sz = 392, m = place(sx, plinth(sx, sz, 0.45, 1.5, 1.5, 0.6), sz, 0.45);
    S.add(new THREE.CylinderGeometry(0.28, 0.48, 4.2, 4).rotateY(Math.PI / 4).translate(0, 2.1, 0), 0xb7b0a4, m), S.add(new THREE.ConeGeometry(0.28, 0.4, 4).rotateY(Math.PI / 4).translate(0, 4.4, 0), 0xb7b0a4, m);
    lit(sx, sz, 3.5, 0.5);
  }
  // ---- to the fighters of Pontus, by the sea: one with his rifle on a tall block
  {
    const x = -406, z = 557, yaw = -1.1, m = place(x, plinth(x, z, yaw, 1.6, 1.6, 2.1), z, yaw, 1.5);
    figure(M, m, BRONZE, 1.05), M.tube([0.3, 0.1, 0.34], [0.26, 1.75, 0.34], 0.028, 0.018, BRONZE, m, 6);
    lit(x, z, 4.5, 0.7);
  }

  const stone = mats.lit('dressing', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), null, { relief: [MASONRY, 0.9, 0.12, 0.2] });
  const metal = mats.lit('bronze', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.45, side: THREE.DoubleSide }));
  const bulbs = new THREE.MeshBasicMaterial(), globes = G.mesh(bulbs);
  globes.castShadow = false;
  scene.add(S.mesh(stone), M.mesh(metal), globes);
  return { glows, bulbs };
}
