// The bicycle seen by whoever rides it: bars, hands, a bell, and a basket of bitter oranges, which grow in every other street here.
// As with the scooter, it is the cab's Cabin without the cab: the light, the materials, the hands and the sleeves are the same.
import * as THREE from 'three';
import { Cabin } from '../cab/cabin.js';
import { curve, panel, puff, rbox, tube, V } from '../cab/kit.js';

export const EYE = V(-0.33, 1.52, 0); // a little behind the rider's own eyes, or the bars would be out of the picture
const HEAD = V(0.34, 1.05, 0), RAKE = 0.3; // where the bars turn, and how far that axis leans back
const GRIP = 0.27; // metres from the middle to a hand

export class Saddle extends Cabin {
  constructor(view) {
    super(view);
    view.blind = true; // no mirrors
    const S = this.scene, M = this.mat, [left, right] = this.hands, keep = new Set([...this.arms, this.sun.target]);
    for (const o of [...S.children]) if (!o.isLight && !keep.has(o)) S.remove(o);
    this.hideRear = [];
    const fork = new THREE.Group(), bars = (this.bars = new THREE.Group());
    fork.position.copy(HEAD);
    fork.rotation.z = RAKE;
    fork.add(bars), S.add(fork);
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = bars) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const paint = new THREE.MeshPhysicalMaterial({ color: 0x2f6f73, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }), cork = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.85 }), wicker = new THREE.MeshStandardMaterial({ color: 0x9a7040, roughness: 0.8 });
    const orange = new THREE.MeshPhysicalMaterial({ color: 0xe0700c, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2c4a1c, roughness: 0.6, side: THREE.DoubleSide });

    // ---- all of this turns with the front wheel
    add(tube(curve([[-0.13, 0.075, -0.33], [-0.1, 0.08, -0.24], [-0.02, 0.055, -0.13], [0.012, 0.02, -0.04], [0.012, 0.02, 0.04], [-0.02, 0.055, 0.13], [-0.1, 0.08, 0.24], [-0.13, 0.075, 0.33]], 50), 0.0111, 70, false, 14), M.chrome);
    add(new THREE.CylinderGeometry(0.0125, 0.0125, 0.16, 20), M.chrome, 0, -0.05, 0);
    add(rbox(0.045, 0.042, 0.055, 0.012), M.satin, 0.01, 0.02, 0);
    add(new THREE.CylinderGeometry(0.019, 0.021, 0.12, 24), paint, 0, -0.16, 0);
    for (const s of [-1, 1]) {
      const g = add(new THREE.CylinderGeometry(0.0165, 0.0165, 0.115, 24).rotateX(Math.PI / 2), cork, -0.116, 0.078, s * (GRIP + 0.012));
      g.rotation.y = s * 0.3;
      add(rbox(0.024, 0.026, 0.022, 0.006), M.satin, -0.075, 0.076, s * 0.205);
      add(tube([[-0.066, 0.068, s * 0.2], [-0.05, 0.06, s * 0.23], [-0.068, 0.054, s * 0.32]], 0.0048, 20), M.satin);
      add(tube([[-0.066, 0.072, s * 0.2], [0.03, 0.1, s * 0.14], [0.07, 0.03, s * 0.04], [0.05, -0.12, s * 0.012]], 0.0026, 24), M.rubber); // cable
    }
    // a bell by the left thumb
    const bell = add(new THREE.SphereGeometry(0.026, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.chrome, -0.045, 0.088, -0.165);
    add(new THREE.CylinderGeometry(0.027, 0.027, 0.004, 28), M.satin, 0, 0, 0, bell), add(puff(0.004, 0.003, 0.012, 0.6, 0.6, 12, 8), M.satin, -0.03, 0.004, 0.012, bell);
    this.bell = bell;
    // how fast, on the stem
    const c = document.createElement('canvas');
    (c.width = 256), (c.height = 128);
    this.face = { g: c.getContext('2d'), t: new THREE.CanvasTexture(c) };
    this.face.t.colorSpace = THREE.SRGBColorSpace;
    this.faceMat = new THREE.MeshStandardMaterial({ map: this.face.t, emissiveMap: this.face.t, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.3 });
    const dial = new THREE.Group();
    dial.position.set(0.0, 0.05, 0);
    dial.rotation.set(0, -Math.PI / 2, 0, 'YXZ'), dial.rotateX(-1.0);
    bars.add(dial);
    add(rbox(0.062, 0.036, 0.012, 0.006), M.plastic, 0, 0, -0.007, dial), (add(panel(0.054, 0.028, 0.004), this.faceMat, 0, 0, 0.0004, dial).castShadow = false);
    // the lamp, and the basket over it
    add(puff(0.04, 0.036, 0.036, 0.8, 0.8), M.chrome, 0.1, -0.13, 0);
    this.basket(add, wicker, orange, leaf);
    // the guard and the tyre under it, as far as one sees past the basket
    const down = new THREE.Group();
    down.rotation.z = -RAKE, bars.add(down);
    add(new THREE.TorusGeometry(0.32, 0.02, 12, 60), M.rubber, 0.2, -0.65, 0, down);
    add(new THREE.TorusGeometry(0.352, 0.028, 10, 40, 1.9).rotateZ(0.6), paint, 0.2, -0.65, 0, down);
    // the hands were made for a wheel: along the grips instead of along the rim, with the thumbs inwards
    for (const [hand, s] of [[left, -1], [right, 1]]) {
      hand.position.set(-0.116, 0.078, s * GRIP);
      hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, s, 0), V(0, 0, -s), V(-1, 0, 0)));
      hand.rotateOnAxis(V(0, 1, 0), s * 0.35);
      bars.add(hand);
    }
    bars.traverse((o) => (o.userData.loose = true));
    // the top tube under the rider
    add(tube([[0.35, 0.86, 0], [0.08, 0.77, 0], [-0.18, 0.7, 0]], 0.017, 20, false, 14), paint, 0, 0, 0, S);
  }
  basket(add, wicker, orange, leaf) {
    const B = new THREE.Group();
    B.position.set(0.24, 0.0, 0), (B.rotation.z = -RAKE), this.bars.add(B);
    const W = 0.17, D = 0.115, T = 0.2, ring = (y, k, r, wave = 0) => tube(curve(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2, q = (v) => Math.sign(v) * Math.abs(v) ** 0.6; return [q(Math.cos(a)) * D * k, y + Math.sin(a * 20) * wave, q(Math.sin(a)) * W * k]; }), 160, true), r, 160, true, 6);
    const wide = (t) => 0.8 + 0.2 * t; // t: 0 the bottom, 1 the rim
    for (let k = 0; k <= 9; k++) add(ring(-T + (T * k) / 9, wide(k / 9), k === 9 ? 0.0075 : 0.0042, k === 9 ? 0 : 0.002), wicker, 0, 0, 0, B);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2, q = (v) => Math.sign(v) * Math.abs(v) ** 0.6, x = q(Math.cos(a)) * D, z = q(Math.sin(a)) * W;
      add(tube([[x * 0.8, -T, z * 0.8], [x * 0.9, -T / 2, z * 0.9], [x, 0, z]], 0.0032, 4, false, 5), wicker, 0, 0, 0, B);
    }
    add(rbox(D * 1.6, 0.006, W * 1.6, 0.003), wicker, 0, -T, 0, B);
    [[-0.05, -0.155, -0.08], [0.03, -0.16, -0.095], [-0.04, -0.155, 0], [0.045, -0.158, -0.01], [-0.05, -0.155, 0.085], [0.035, -0.158, 0.08], [-0.01, -0.09, -0.05], [0.0, -0.092, 0.04], [0.06, -0.095, 0.05], [-0.065, -0.095, 0.03]].forEach(([x, y, z], i) => {
      add(new THREE.SphereGeometry(0.036 + (i % 3) * 0.002, 24, 18).scale(1, 0.94, 1), orange, x, y, z, B);
      if (i > 5 && i % 2) for (const t of [0, 2.2]) add(new THREE.PlaneGeometry(0.045, 0.02).rotateX(-1.2).rotateY(t + i), leaf, x + Math.cos(t + i) * 0.02, y + 0.036, z - Math.sin(t + i) * 0.02, B);
    });
  }
  elbow(s) {
    return V(-0.3, 1.0, s * 0.36);
  }
  update(dt, s, sky) {
    if (!this.bars) return;
    this.bars.rotation.y = -s.steer;
    this.scene.updateMatrixWorld(true);
    super.update(dt, { ...s, wheelAngle: s.steer * 3, rain: 0 }, sky); // no glass, no wipers
  }
  drawMeter() {}
  drawRadio() {}
  drawDials(speed) {
    const kmh = Math.round(speed);
    if (kmh === this.kmh) return;
    this.kmh = kmh;
    const { g, t } = this.face;
    (g.fillStyle = '#aab39a'), g.fillRect(0, 0, 256, 128);
    (g.fillStyle = '#161a14'), (g.textAlign = 'right'), (g.font = '700 104px Commissioner, Arial'), g.fillText(String(kmh), 152, 100);
    (g.textAlign = 'left'), (g.font = '600 32px Commissioner, Arial'), g.fillText('χλμ/ώ', 162, 98);
    t.needsUpdate = true;
  }
}
