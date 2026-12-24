// Where the picture is taken from: the driver's seat, or one of a few places outside the cab. V goes on to the next one.
import * as THREE from 'three';
import { TUNES } from './drive.js';

export const CAMERAS = [
  { id: 'seat', el: 'από τη θέση του οδηγού' },
  { id: 'behind', el: 'πίσω από το ταξί' },
  { id: 'bonnet', el: 'πάνω από το καπό' },
  { id: 'above', el: 'από ψηλά' },
];
const STORE = 'tarifas-camera';
/** What one drives, seen from outside. car.outside says it for anything else than the cab. look: as traffic.js draws it. back, up, neck: metres behind it, above the ground, and the height that is looked at. bonnet: where the camera at the front sits. */
const CAB = { look: { kind: 0, taxi: true, len: 4.68, hw: 0.9 }, back: 6.9, up: 2.1, neck: 1.25, bonnet: new THREE.Vector3(0.95, 1.3, 0) };
const HIGH = 31, OFF = [13, 9, 5, 1.5]; // the one above: how high, and how far behind if no house is in the way
const CLEAR = 0.45; // metres between the lens and a wall
const LEAST = 1.6; // metres: nearer than that it would be inside the cab's own roof
const TALL = 5.5, TOP = 3.5; // metres: whoever is longer than that is also too high to look over
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const { clamp } = THREE.MathUtils;

/** How much of the way from a to b, both [x, y, z], one can see before the first wall: 1 for all of it. walls: [x0, z0, x1, z1, top] each. */
export function sight(a, b, walls) {
  const dx = b[0] - a[0], dz = b[2] - a[2];
  let best = 1;
  for (const [x0, z0, x1, z1, top] of walls) {
    const ex = x1 - x0, ez = z1 - z0, den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((x0 - a[0]) * ez - (z0 - a[2]) * ex) / den, u = ((x0 - a[0]) * dz - (z0 - a[2]) * dx) / den;
    if (t > 0 && t < best && u >= 0 && u <= 1 && a[1] + (b[1] - a[1]) * t < top) best = t;
  }
  return best;
}
/** The four sides of something that stands or drives in the street, as walls. */
export function sides({ x, z, h, len, hw = 1.27 }, top) {
  const c = Math.cos(h), s = Math.sin(h), l = len / 2, P = [[l, hw], [-l, hw], [-l, -hw], [l, -hw]].map(([f, r]) => [x + c * f - s * r, z + s * f + c * r]);
  return P.map((p, i) => [...p, ...P[(i + 1) % 4], top]);
}

export class Cameras {
  constructor({ car, city, traffic, trams, others, fares, paint }) {
    Object.assign(this, { car, city, traffic, trams, others, fares });
    this.k = 0;
    try {
      this.k = Math.max(0, CAMERAS.findIndex((c) => c.id === localStorage.getItem(STORE)));
    } catch {}
    this.shown = 'seat';
    this.far = CAB.back;
    this.h = 0;
    this.off = OFF[0];
    this.own = { paint, spin: 0, brake: 0, blink: 0, lights: 0 }; // our own cab, as the others see it
    this.look = new THREE.Vector3();
    this.turn = new THREE.Euler(0, 0, 0, 'YXZ');
  }
  get now() {
    return CAMERAS[this.k];
  }
  next() {
    this.k = (this.k + 1) % CAMERAS.length;
    try {
      localStorage.setItem(STORE, this.now.id);
    } catch {}
    return this.now;
  }
  get shape() {
    return this.car.outside || CAB;
  }
  /** The cab to draw in the street, or null for whoever sits in it. */
  cab(playing) {
    this.id = playing ? this.now.id : 'seat'; // the menu and the queue are laid out over the view from the seat
    if (this.id === 'seat') return null;
    const { car, own, fares, others } = this, turn = Math.abs(car.steer) > 0.2 && Math.abs(car.v) < 9 ? Math.sign(car.steer) : 0; // as game/licence.js tells the others
    return Object.assign(own, this.shape.look, { x: car.x, z: car.z, h: car.h, pos: car.pos, quat: car.quat, spin: -car.travel / 0.32, brake: car.braking ? 1 : 0, blink: turn, licence: others.mine || 0, busy: !!fares.ride, fine: car.tune === TUNES.fine });
  }

  /** Whatever could stand between the cab and a lens within r metres of it. */
  walls(r) {
    const { car, city, traffic, trams } = this, { x, z } = car, out = [];
    for (const W of [city.rocks, ...[...city.around(x, z, 170)].map((c) => c.walls)]) if (W) out.push(...W.query(x - r, z - r, x + r, z + r));
    for (const c of [...traffic.cars, ...trams.solid]) if (c.len > TALL && Math.hypot(c.x - x, c.z - z) < r + c.len / 2) out.push(...sides(c, city.H(c.x, c.z) + TOP));
    return out;
  }

  /** Puts the camera there, unless the driver's own eyes are wanted. gaze: how far the mouse has turned it. Returns whether this picture has nothing to do with the last one. */
  place(camera, gaze, dt) {
    const { car, id, look } = this, cut = id !== this.shown || (id !== 'seat' && Math.hypot(car.x - this.x, car.z - this.z) > 15);
    this.shown = id;
    this.x = car.x;
    this.z = car.z;
    if (id === 'seat') return cut;
    if (id === 'bonnet') {
      camera.position.copy(this.shape.bonnet).applyQuaternion(car.quat).add(car.pos);
      this.turn.set(gaze.pitch, -Math.PI / 2 + clamp(gaze.yaw, -1.5, 1.5), 0);
      camera.quaternion.setFromEuler(this.turn).premultiply(car.quat);
    } else {
      const high = id === 'above';
      this.h = cut ? car.h : this.h + wrap(car.h - this.h) * (1 - Math.exp(-dt * (high ? 2.5 : 5)));
      const a = this.h - gaze.yaw, c = Math.cos(a), s = Math.sin(a);
      if (high) this.over(camera, c, s, cut ? 1 : 1 - Math.exp(-dt * 2));
      else this.behind(camera, c, s, gaze.pitch + 0.06, cut, dt);
      camera.lookAt(look);
    }
    camera.updateMatrixWorld();
    return cut;
  }
  behind(camera, c, s, tip, cut, dt) {
    const { pos } = this.car, { H } = this.city, { back: BACK, up: UP, neck: NECK } = this.shape, eye = [pos.x, pos.y + NECK, pos.z], rise = clamp(Math.atan2(UP - NECK, BACK) - tip, 0.02, 1.2);
    const back = BACK * Math.cos(rise), up = BACK * Math.sin(rise), walls = this.walls(BACK + 1);
    // the lens is not a point: beside it there has to be room as well
    let far = BACK;
    for (const side of [-CLEAR, 0, CLEAR]) {
      const t = sight(eye, [eye[0] - c * back - s * side, eye[1] + up, eye[2] - s * back + c * side], walls);
      if (t < 1) far = Math.min(far, Math.max(LEAST, t * BACK - CLEAR));
    }
    // in at once, or one would see the inside of a house; out again slowly
    this.far = cut || far < this.far ? far : this.far + (far - this.far) * (1 - Math.exp(-dt * 2.5));
    const k = this.far / BACK, x = eye[0] - c * back * k, z = eye[2] - s * back * k;
    camera.position.set(x, Math.max(eye[1] + up * k + (1 - k) * 1.9, H(x, z) + 0.5), z); // when it is close it looks over the roof
    this.look.set(eye[0] + c * 3 * k, eye[1], eye[2] + s * 3 * k);
  }
  over(camera, c, s, ease) {
    const { pos } = this.car, eye = [pos.x, pos.y + this.shape.neck, pos.z], walls = this.walls(OFF[0] + 1);
    const off = OFF.find((d) => sight(eye, [pos.x - c * d, pos.y + HIGH, pos.z - s * d], walls) === 1) ?? OFF.at(-1);
    this.off += (off - this.off) * ease;
    camera.position.set(pos.x - c * this.off, pos.y + HIGH, pos.z - s * this.off);
    this.look.set(pos.x + c * 5, pos.y, pos.z + s * 5);
  }
}
