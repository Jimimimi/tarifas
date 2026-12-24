// Bicycles and whoever sits on them, as one sees them in the street: the other cyclists, and ourselves from the cameras outside.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { distant, flush, pool, standing, write } from '../actors/people.js';
import { tube } from '../cab/kit.js';
import { follow } from '../picture/motion.js';
import { casts, CLOSE, MIDDLE } from '../world/rings.js';

// metres, x ahead and y up, from the ground halfway between the wheels
export const WHEEL = 0.34, REAR = [-0.5, WHEEL], FRONT = [0.56, WHEEL], PEDALS = [-0.06, 0.29], ARM = 0.165, GRIP = [0.28, 1.08, 0.26];
const HIP = [-0.2, 0.985], TILT = 0.2; // where they sit, and how far they lean over the bars
const UPPER = 0.27, LOWER = 0.3, SHOULDER = 0.46, THIGH = 0.44, SHIN = 0.41; // of the figure in actors/people.js
const PAINT = 0xffffff, BLACK = 0x131313, STEEL = 0x9a9ea2, LEATHER = 0x5a3219, WICKER = 0x6b4a28, LAMP = 0xd8d4c4;
const FULL = 30; // metres: beyond that the figures are the simple ones

const col = (g, hex) => {
  const c = new THREE.Color(hex), n = g.attributes.position.count;
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => c.getComponent?.(i % 3) ?? [c.r, c.g, c.b][i % 3]), 3));
  g.deleteAttribute('uv');
  return g.index ? g : g.setIndex(Array.from({ length: n }, (_, i) => i));
};
const rod = (a, b, r, hex, sides = 7) => {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), sides, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(...A.addScaledVector(d, 0.5).toArray());
  return col(g, hex);
};
/** The guard over a wheel, from one angle to another. */
const guard = ([x, y], from, to) => {
  const n = 12, p = [], idx = [];
  for (let i = 0; i <= n; i++) for (const [z, r] of [[-0.03, 0.362], [0, 0.374], [0.03, 0.362]]) { const a = from + ((to - from) * i) / n; p.push(x + Math.cos(a) * r, y + Math.sin(a) * r, z); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a, a + 3, a + 1, a + 1, a + 3, a + 4); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), g.setIndex(idx), g.computeVertexNormals();
  return col(g, PAINT);
};
export function frame() {
  const [bx, by] = PEDALS, parts = [
    rod([bx, by, 0], [-0.225, 0.8, 0], 0.017, PAINT), rod([-0.225, 0.8, 0], [-0.245, 0.93, 0], 0.013, STEEL),
    rod([0.425, 0.68, 0], [0.365, 0.92, 0], 0.021, PAINT), rod([0.415, 0.72, 0], [bx, by, 0], 0.019, PAINT), rod([0.385, 0.84, 0], [-0.19, 0.67, 0], 0.017, PAINT),
    rod([0.365, 0.92, 0], [0.35, 1.03, 0], 0.013, STEEL),
    col(tube([[GRIP[0] - 0.05, GRIP[1], -0.28], [0.3, GRIP[1], -0.22], [0.37, 1.045, -0.08], [0.37, 1.04, 0], [0.37, 1.045, 0.08], [0.3, GRIP[1], 0.22], [GRIP[0] - 0.05, GRIP[1], 0.28]], 0.011, 22, false, 6), STEEL),
    col(new THREE.SphereGeometry(0.1, 12, 8).scale(1.35, 0.34, 0.95).translate(-0.25, 0.945, 0), LEATHER),
    col(new THREE.SphereGeometry(0.038, 10, 8).translate(0.47, 0.86, 0), LAMP),
    guard(REAR, 0.35, 2.9), guard(FRONT, 0.75, 2.75),
    rod([0.38, 0.88, 0], [0.55, 0.86, 0], 0.008, STEEL), rod([-0.2, 0.72, 0], [-0.68, 0.735, 0], 0.008, BLACK), rod([bx, by, 0.045], [REAR[0], REAR[1], 0.045], 0.03, BLACK, 5), // rack, and the chain in its case
    col(new THREE.CylinderGeometry(0.17, 0.13, 0.22, 14, 1, true).scale(0.8, 1, 1.05).translate(0.6, 0.96, 0), WICKER), col(new THREE.CircleGeometry(0.13, 14).rotateX(-Math.PI / 2).scale(0.8, 1, 1.05).translate(0.6, 0.86, 0), WICKER),
  ];
  for (const s of [-1, 1]) parts.push(
    rod([bx, by, s * 0.03], [REAR[0], REAR[1], s * 0.055], 0.009, PAINT, 5), rod([-0.2, 0.7, s * 0.02], [REAR[0], REAR[1], s * 0.055], 0.008, PAINT, 5), rod([0.425, 0.69, s * 0.035], [FRONT[0], FRONT[1], s * 0.05], 0.012, PAINT, 6),
    rod([GRIP[0] + 0.05, GRIP[1], s * 0.235], [GRIP[0] - 0.06, GRIP[1], s * 0.285], 0.017, BLACK),
  );
  return mergeGeometries(parts);
}
export function wheel(fine = 28) {
  const parts = [col(new THREE.TorusGeometry(WHEEL - 0.02, 0.02, 7, fine), BLACK), col(new THREE.TorusGeometry(WHEEL - 0.045, 0.009, 5, fine), STEEL), col(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 8).rotateX(Math.PI / 2), STEEL)];
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, r = WHEEL - 0.045; parts.push(rod([0, 0, k % 2 ? 0.03 : -0.03], [Math.cos(a) * r, Math.sin(a) * r, 0], 0.0022, STEEL, 3)); }
  return mergeGeometries(parts);
}
export function cranks() {
  const parts = [col(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 16).rotateX(Math.PI / 2).translate(0, 0, 0.05), STEEL)];
  for (const s of [-1, 1]) parts.push(rod([0, 0, s * 0.07], [s * ARM, 0, s * 0.085], 0.011, STEEL), col(new THREE.BoxGeometry(0.09, 0.022, 0.085).translate(s * ARM, 0, s * 0.13), BLACK));
  return mergeGeometries(parts);
}

const clamp = (v) => Math.min(1, Math.max(-1, v));
/** Two bones to a point so far away: how much the joint is bent, and how far the first bone is turned off the straight line. */
export const reach = (a, b, d) => {
  const r = Math.min(d, a + b - 0.001);
  return [Math.PI - Math.acos(clamp((a * a + b * b - r * r) / (2 * a * b))), Math.acos(clamp((a * a + r * r - b * b) / (2 * a * r)))];
};
/** What pose() of actors/gait.js says, for somebody on a bicycle. crank: how far the pedals have turned, size: of the figure, foot: 1 for a foot on the ground. */
export function astride(crank, size, foot, out) {
  const c = Math.cos(TILT), s = Math.sin(TILT), own = (x, y) => [(x * c - y * s) / size, (x * s + y * c) / size]; // from the street's upright into the figure's
  for (let k = 0; k < 2; k++) {
    // the left pedal is half a turn behind; the ankle is above and behind the ball of the foot
    const a = -crank + (k ? 0 : Math.PI);
    let x = PEDALS[0] + Math.cos(a) * ARM - 0.09, y = PEDALS[1] + Math.sin(a) * ARM + 0.1;
    if (!k) (x += (-0.02 - x) * foot), (y += (0.09 - y) * foot);
    const [px, py] = own(x - HIP[0], y - HIP[1]), [knee, off] = reach(THIGH, SHIN, Math.hypot(px, py)), thigh = Math.atan2(px, -py) + off;
    (out[k * 2] = thigh), (out[k * 2 + 1] = knee), (out[4 + k] = TILT - 0.12 * Math.cos(a) * (1 - foot) - thigh + knee);
  }
  out[6] = 0;
  const [gx, gy] = own(GRIP[0] - 0.02 - HIP[0], GRIP[1] + 0.01 - HIP[1]), hx = gx, hy = gy - SHOULDER, [elbow, off] = reach(UPPER, LOWER, Math.hypot(hx, hy));
  (out[7] = Math.atan2(hx, -hy) - off), (out[8] = elbow);
  return out;
}

const _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _r = new THREE.Matrix4(), LEANT = new THREE.Matrix4().makeRotationZ(-TILT);
export class Riders {
  constructor(scene, mats, people, most) {
    this.most = most;
    this.list = [];
    this.near = pool(standing(), people.cloth, most), this.far = pool(distant(), people.cloth, most, MIDDLE);
    const mesh = (g, n) => {
      const m = new THREE.InstancedMesh(g, mats.gloss, n);
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      (m.frustumCulled = false), (m.count = 0);
      casts(m, CLOSE | MIDDLE).receiveShadow = true;
      follow(m);
      scene.add(m);
      return m;
    };
    scene.add(this.near.mesh, this.far.mesh);
    Object.assign(this, { frames: mesh(frame(), most), wheels: mesh(wheel(), most * 2), cranks: mesh(cranks(), most) });
  }
  /** at: where the bicycle is, as a matrix. travel: metres it has rolled. */
  add({ at, look, paint, crank, travel, foot = 0, x, z }) {
    if (this.list.length < this.most) this.list.push({ at: at.clone(), look, paint, crank, travel, foot, x, z });
  }
  /** Draws all that have been added since the last picture. */
  show(eye) {
    let near = 0, far = 0;
    this.list.forEach((b, i) => {
      this.frames.setMatrixAt(i, b.at), b.paint.toArray(this.frames.instanceColor.array, i * 3);
      _r.makeRotationZ(-b.travel / WHEEL);
      [REAR, FRONT].forEach(([x, y], k) => this.wheels.setMatrixAt(i * 2 + k, _m.copy(b.at).multiply(_t.makeTranslation(x, y, 0)).multiply(_r)));
      this.cranks.setMatrixAt(i, _m.copy(b.at).multiply(_t.makeTranslation(PEDALS[0], PEDALS[1], 0)).multiply(_r.makeRotationZ(-b.crank)));
      const who = { look: b.look, astride: (m, out) => { const { size } = b.look; m.copy(b.at).multiply(_t.makeTranslation(HIP[0], HIP[1], 0)).multiply(LEANT).multiply(_t.makeScale(size, size, size)).multiply(_t.makeTranslation(0, -0.92, 0)), astride(b.crank, size, b.foot, out); } };
      if ((b.x - eye.x) ** 2 + (b.z - eye.z) ** 2 < FULL * FULL) write(this.near, near++, who);
      else write(this.far, far++, who);
    });
    flush(this.near, near), flush(this.far, far);
    const n = this.list.length;
    (this.frames.count = this.cranks.count = n), (this.wheels.count = n * 2);
    for (const m of [this.frames, this.wheels, this.cranks]) (m.visible = n > 0), (m.instanceMatrix.needsUpdate = true);
    this.frames.instanceColor.needsUpdate = true;
    this.list.length = 0;
  }
}
