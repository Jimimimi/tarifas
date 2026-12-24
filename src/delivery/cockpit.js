// The scooter seen by whoever rides it: bars, hands, mirrors, a dial and the phone with the app. Same space as the cab: x forward, y up, z right.
// It is the cab's Cabin without the cab: the light, the materials, the hands and the sleeves are the same.
import * as THREE from 'three';
import { Cabin } from '../cab/cabin.js';
import { curve, oval, panel, puff, rbox, sweep, tube, V } from '../cab/kit.js';
import { SCOOTER } from './look.js';
import { INK, LIME } from './phone.js';

export const EYE = V(-0.16, 1.52, 0), REAR = V(-1.1, 1.35, 0);
const HEAD = V(0.6, 1.1, 0), RAKE = 0.42; // where the bars turn, and how far that axis leans back
const GRIP = 0.315; // metres from the middle to a hand

const picture = (w, h) => {
  const c = document.createElement('canvas');
  (c.width = w), (c.height = h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { c, g: c.getContext('2d'), t };
};

export class Cockpit extends Cabin {
  /** phone: see phone.js; its picture is the screen between the mirrors. */
  constructor(view, phone) {
    super(view);
    const S = this.scene, M = this.mat, [left, right] = this.hands, keep = new Set([...this.arms, this.sun.target]);
    for (const o of [...S.children]) if (!o.isLight && !keep.has(o)) S.remove(o);
    this.hideRear = [];
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = S) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    /** Local x to the right and local z towards the rider, leaning back by tilt. */
    const facing = (x, y, z, tilt, turn, parent) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.set(0, -Math.PI / 2 - turn, 0, 'YXZ');
      g.rotateX(-tilt);
      parent.add(g);
      return g;
    };
    const paint = new THREE.MeshPhysicalMaterial({ color: SCOOTER.paint, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }), lime = new THREE.MeshStandardMaterial({ color: LIME, roughness: 0.6 });

    // ---- what turns with the front wheel
    const fork = new THREE.Group(), bars = (this.bars = new THREE.Group());
    fork.position.copy(HEAD);
    fork.rotation.z = RAKE;
    fork.add(bars);
    S.add(fork);
    const bar = curve([[-0.09, 0.075, -0.4], [-0.075, 0.075, -0.24], [-0.02, 0.055, -0.13], [0, 0.03, 0], [-0.02, 0.055, 0.13], [-0.075, 0.075, 0.24], [-0.09, 0.075, 0.4]], 40);
    add(tube(bar, 0.0115, 60, false, 12), M.plastic, 0, 0, 0, bars);
    add(puff(0.045, 0.03, 0.15, 0.6, 0.6), paint, 0.02, 0.012, 0, bars); // the shell round the middle of the bars
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.0168, 0.0168, 0.12, 20).rotateX(Math.PI / 2), M.rubber, -0.082, 0.075, s * (GRIP + 0.005), bars);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.018, 20).rotateX(Math.PI / 2), M.chrome, -0.09, 0.075, s * 0.4, bars);
      add(rbox(0.04, 0.036, 0.06, 0.01), M.plastic, -0.07, 0.075, s * 0.215, bars); // switches
      add(tube([[-0.03, 0.07, s * 0.2], [-0.01, 0.068, s * 0.26], [-0.02, 0.06, s * 0.4]], 0.006, 20), M.satin, 0, 0, 0, bars); // brake lever
      // mirrors
      add(tube([[-0.04, 0.09, s * 0.2], [-0.03, 0.2, s * 0.27], [-0.05, 0.262, s * 0.36]], 0.006, 20), M.plastic, 0, 0, 0, bars);
      const m = facing(-0.06, 0.3, s * 0.4, RAKE + 0.1, s * -0.2, bars);
      add(puff(0.082, 0.052, 0.018, 0.5, 0.6, 40, 20), M.plastic, 0, 0, -0.012, m);
      add(panel(0.146, 0.088, 0.035), this.mirrorMaterial(s), 0, 0, 0.0075, m).castShadow = false;
    }
    // the hands were made for a wheel: along the bar instead of along the rim, with the thumbs inwards
    for (const [hand, s] of [[left, -1], [right, 1]]) {
      hand.position.set(-0.082, 0.075, s * GRIP);
      hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, s, 0), V(0, 0, -s), V(-1, 0, 0)));
      hand.rotateOnAxis(V(0, 1, 0), s * 0.5); // knuckles a little forward
      bars.add(hand);
    }
    bars.traverse((o) => (o.userData.loose = true));

    // ---- what does not
    add(sweep(curve([[0.62, 0.99, 0], [0.74, 0.98, 0], [0.88, 0.88, 0], [0.96, 0.72, 0]], 24), (t) => oval(0.2 + 0.03 * Math.sin(t * 3), 0.09 - 0.05 * t, 40, 0.8)), paint);
    add(puff(0.035, 0.09, 0.075, 0.5, 0.5), lime, 0.85, 0.925, 0);
    const shield = new THREE.MeshPhysicalMaterial({ color: 0x20282c, roughness: 0.06, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
    add(sweep(curve([[0.84, 0.97, 0], [0.8, 1.08, 0], [0.755, 1.17, 0]], 14), (t) => {
      const w = 0.17 - 0.05 * t * t;
      return [...Array.from({ length: 13 }, (_, k) => k / 6 - 1), ...Array.from({ length: 13 }, (_, k) => 1 - k / 6)].map((u, k) => [u * w, (k > 12 ? 0.003 : 0) + 0.05 * u * u]);
    }, [-1, 0, 0]), shield).castShadow = false;

    // the dial
    this.speedo = picture(512, 256);
    this.speedoMat = new THREE.MeshStandardMaterial({ map: this.speedo.t, emissiveMap: this.speedo.t, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.3 });
    const dash = facing(0.53, 1.12, 0, 0.8, 0, S);
    add(rbox(0.17, 0.088, 0.025, 0.012), M.plastic, 0, 0, -0.014, dash);
    add(panel(0.156, 0.075, 0.008), this.speedoMat, 0, 0, 0.0005, dash).castShadow = false;

    // the phone, on its arm above the dial
    this.phoneMat = new THREE.MeshStandardMaterial({ map: phone.texture, emissiveMap: phone.texture, emissive: 0xffffff, roughness: 0.18, color: 0x444444 });
    const ph = facing(0.61, 1.25, 0, 0.4, 0, S);
    add(rbox(0.128, 0.226, 0.011, 0.005), M.gloss, 0, 0, -0.0066, ph);
    add(panel(0.12, 0.218, 0.01), this.phoneMat, 0, 0, 0.0004, ph).castShadow = false;
    for (const s of [-1, 1]) add(rbox(0.012, 0.05, 0.022, 0.004), M.rubber, s * 0.068, 0, -0.004, ph);
    add(tube([[0.62, 1.04, 0], [0.655, 1.14, 0], [0.63, 1.22, 0]], 0.009, 16), M.plastic);

    // and the box behind the rider's back, for whoever looks round
    const logo = picture(256, 256), { g } = logo;
    (g.fillStyle = LIME), g.fillRect(0, 0, 256, 256);
    (g.fillStyle = INK), (g.font = '900 62px Commissioner, Arial'), (g.textAlign = 'center'), g.fillText('Φτάνω', 128, 148);
    add(rbox(0.46, 0.46, 0.5, 0.03), new THREE.MeshStandardMaterial({ map: logo.t, roughness: 0.75 }), -0.74, 1.06, 0);
    add(puff(0.4, 0.07, 0.17, 0.5, 0.6), M.leather, -0.3, 0.8, 0);
    this.lean = 0;
  }
  elbow(s) {
    return V(-0.2, 1.0, s * 0.36);
  }
  update(dt, s, sky) {
    if (!this.bars) return;
    this.bars.rotation.y = -s.steer;
    this.scene.updateMatrixWorld(true);
    super.update(dt, { ...s, wheelAngle: s.steer * 3, rain: 0 }, sky); // no glass, no wipers
    this.phoneMat.emissiveIntensity = this.speedoMat.emissiveIntensity = 0.42 - 0.27 * this.glass.night.value;
  }
  drawMeter() {}
  drawRadio() {}
  drawDials(speed, rpm, fuel, { clock, lights }) {
    const kmh = Math.round(speed), key = kmh + clock + lights + Math.round(rpm * 3);
    if (key === this.dialKey) return;
    this.dialKey = key;
    const { g, t } = this.speedo;
    (g.fillStyle = '#0a0d0d'), g.fillRect(0, 0, 512, 256);
    (g.fillStyle = '#e9f1ee'), (g.textAlign = 'right'), (g.font = '700 168px Commissioner, Arial'), g.fillText(String(kmh), 300, 176);
    (g.textAlign = 'left'), (g.font = '600 40px Commissioner, Arial'), g.fillText('χλμ/ώ', 322, 174);
    (g.fillStyle = '#93a19d'), g.fillText(clock, 322, 92);
    if (lights) (g.fillStyle = '#36d67c'), g.beginPath(), g.arc(470, 78, 12, 0, 7), g.fill();
    for (let i = 0; i < 24; i++) (g.fillStyle = i < rpm * 3.6 ? LIME : '#26302e'), g.fillRect(24 + i * 19.6, 212, 14, 22);
    t.needsUpdate = true;
  }
}
