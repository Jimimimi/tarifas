// The phone on the bars, with the app of «Φτάνω», which nobody has ever ordered from: it does not exist. Its map shows the streets, the rider and the pin.
// The way there only when the rider asks for it.
import * as THREE from 'three';

export const LIME = '#c6f135', INK = '#14201c';
const W = 480, H = 872, EVERY = 0.12; // pixels, and seconds between two pictures
const ROAD = [11, 10, 8.5, 7, 5, 4, 2];

export class Phone {
  constructor() {
    const c = document.createElement('canvas');
    (c.width = W), (c.height = H);
    this.g = c.getContext('2d');
    this.texture = new THREE.CanvasTexture(c);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.wait = 0;
    this.draw({ head: 'Φτάνω', big: '', small: '' });
  }
  /** s: { head, big, small, tint, bars: [[name, from 0 to 1]], map: { nav, car, to, way } }, or a function that makes it. */
  update(dt, s) {
    if ((this.wait -= dt) > 0) return;
    this.wait = EVERY;
    this.draw(s());
  }
  /** Text that gets smaller until it fits. */
  text(t, x, y, size, most, weight = 800) {
    const { g } = this;
    do g.font = `${weight} ${size}px Commissioner, "Avenir Next", Arial`;
    while (g.measureText(t).width > most && (size -= 2) > 16);
    g.fillText(t, x, y);
  }
  draw({ head, big, small, bars, map }) {
    const { g } = this;
    (g.fillStyle = '#b9c4ba'), g.fillRect(0, 0, W, H);
    if (map) this.map(map, 238, H);
    (g.fillStyle = INK), g.fillRect(0, 0, W, 238);
    (g.textAlign = 'left'), (g.fillStyle = LIME), this.text(head, 26, 60, 46, W - 52);
    (g.fillStyle = '#fff'), this.text(big, 26, 136, 74, W - 52, 900);
    (g.fillStyle = '#cfd8d2'), this.text(small, 26, 194, 38, W - 52, 600);
    if (bars) bars.forEach(([name, v], i) => {
      const y = H - 74 * (bars.length - i), w = W - 210;
      (g.fillStyle = INK), g.fillRect(0, y, W, 74);
      (g.fillStyle = '#fff'), this.text(name, 26, y + 47, 32, 140, 700);
      (g.fillStyle = '#34443e'), g.fillRect(180, y + 26, w, 24);
      (g.fillStyle = v > 0.6 ? LIME : v > 0.3 ? '#ffb52e' : '#ff5a3c'), g.fillRect(180, y + 26, w * v, 24);
    });
    this.texture.needsUpdate = true;
  }
  map({ nav, car, to, way }, top, bottom) {
    const { g } = this, far = to ? Math.hypot(to.x - car.x, to.z - car.z) : 200, k = THREE.MathUtils.clamp(300 / far, 0.55, 1.7), R = 420 / k;
    const cx = W / 2, cy = top + (bottom - top) * 0.6, c = Math.cos(car.h), s = Math.sin(car.h);
    const at = (x, z) => [cx + ((z - car.z) * c - (x - car.x) * s) * k, cy - ((x - car.x) * c + (z - car.z) * s) * k]; // ahead is up
    g.save();
    g.beginPath(), g.rect(0, top, W, bottom - top), g.clip();
    g.lineCap = g.lineJoin = 'round';
    const roads = [...new Set([...nav.hash.query(car.x - R, car.z - R, car.x + R, car.z + R)].map((o) => o.e))].filter((e) => e.cls < 6).sort((a, b) => b.cls - a.cls);
    const line = (pts) => (g.beginPath(), pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...at(p[0], p[1]))), g.stroke());
    for (const e of roads) (g.lineWidth = ROAD[e.cls] * Math.max(1.3, k * 1.5)), (g.strokeStyle = e.cls < 3 ? '#ffd98a' : '#fff'), line(e.pts);
    if (way) (g.lineWidth = 15), (g.strokeStyle = '#2b6cff'), line(way);
    if (to) {
      let [x, y] = at(to.x, to.z);
      const out = x < 36 || x > W - 36 || y < top + 62 || y > bottom - 180;
      if (out) { // a pin at the edge says which way
        const dx = x - cx, dy = y - cy, f = Math.min((cx - 36) / Math.abs(dx || 1e-6), (dy < 0 ? cy - top - 62 : bottom - 180 - cy) / Math.abs(dy || 1e-6));
        (x = cx + dx * f), (y = cy + dy * f);
      }
      (g.fillStyle = '#e2361c'), (g.strokeStyle = '#fff'), (g.lineWidth = 6);
      g.beginPath(), out ? g.arc(x, y, 22, 0, 7) : (g.arc(x, y - 36, 24, 2.5, 0.64), g.lineTo(x, y), g.closePath());
      g.stroke(), g.fill();
    }
    (g.fillStyle = INK), (g.strokeStyle = LIME), (g.lineWidth = 7);
    g.beginPath(), g.moveTo(cx, cy - 32), g.lineTo(cx + 23, cy + 24), g.lineTo(cx, cy + 11), g.lineTo(cx - 23, cy + 24), g.closePath(), g.stroke(), g.fill();
    g.restore();
  }
}
