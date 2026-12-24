// The scooter: 250 cc, automatic, a rider and a box. It takes the place of the cab's Car and keeps its fields, so traffic, sounds and camera need not know.
// It turns by leaning, gets away from the lights before any car, fits between two of them, and falls over.
import * as THREE from 'three';
import { Car } from '../cab/drive.js';
import { kerb } from '../world/kerb.js';
import { MOTO } from '../game/flow.js';
import { SCOOTER } from './look.js';

const G = 9.81, WHEELBASE = 1.45, clamp = THREE.MathUtils.clamp;
/** What it can do. pull and power: m/s² from a standstill, m²/s³ further up. top: m/s. air and roll: what holds it back, by the square of the speed and always. brakes: m/s². quick: how fast it tips into a bend. Another two-wheeler has its own, see bicycle/velo.js. */
const ABLE = { pull: 5, power: 60, top: 33, air: 0.0021, rub: 0.2, brakes: 8, quick: 6 };
const FEET = 1.3; // m/s: how fast one can push it backwards
const LEAN = 7.4; // m/s² sideways with the bars all the way over: 37 degrees
const LOCK = 0.62; // radians the bars turn at walking pace
const HARD = 6.5; // m/s into something that throws the rider off
const LOST = 0.4, DOWN = 2.8; // seconds of sliding before it goes down, and until it stands again
const LEVEL = 0.5; // how much of the lean the rider's head takes back

/** Seen from outside, see cab/cameras.js. */
const OUTSIDE = {
  look: SCOOTER, back: 4.6, up: 1.95, neck: 1.2, bonnet: new THREE.Vector3(0.85, 1.25, 0),
  names: { seat: 'από τη σέλα', behind: 'πίσω από το σκούτερ', bonnet: 'πάνω από τον τροχό' },
};
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();

export class Bike extends Car {
  constructor(city, nav) {
    super(city, nav);
    this.outside = OUTSIDE;
    this.able = ABLE;
    this.len = 2;
    this.hw = 0.36;
    this.body = { r: 0.36, at: [0.62, 0, -0.62] };
    this.roll = this.bar = 0; // to the right
    this.loose = 0; // seconds that the tyres have been asked for too much
    this.down = 0; // seconds until it is upright again after a fall
    this.falls = 0;
  }
  place(x, z, h) {
    Object.assign(this, { roll: 0, bar: 0, loose: 0, down: 0 });
    super.place(x, z, h);
  }
  update(dt, input, wet, movers) {
    if (this.down > 0) this.down -= dt;
    super.update(dt, this.down > 0 ? { gas: 0, brake: 0, steer: 0, hand: false } : input, wet, movers);
    if (this.hits.some((h) => h.own > HARD)) this.fall();
  }
  fall() {
    if (this.down > 0) return;
    this.down = DOWN;
    this.loose = 0;
    this.falls++;
    this.side = this.yaw = 0;
    this.over = Math.sign(this.roll) || 1;
    this.fell = true; // for whoever wants to know, once
  }

  step(dt, input, wet, movers) {
    const c = Math.cos(this.h), s = Math.sin(this.h), grip = (0.94 - 0.36 * wet) * G, speed = Math.abs(this.v), lies = this.down > 0, { able } = this;
    this.bar += clamp(input.steer - this.bar, -5 * dt, 5 * dt);

    const grade = (this.city.stand(this, this.x + c, this.z + s) - this.city.stand(this, this.x - c, this.z - s)) / 2;
    let a = -G * grade * 0.7 - able.air * this.v * speed - Math.sign(this.v) * able.rub, brake = 0;
    if (input.gas > 0 && this.v < able.top) a += input.gas * Math.min(able.pull, able.power / (speed + 3));
    if (input.brake > 0) {
      if (this.v > 0.4) (brake = input.brake * Math.min(able.brakes, grip * 0.92)), (this.hold = 0.8);
      else if (input.stay || (this.hold -= dt) > 0) brake = 6;
      else if (this.v > -FEET) a -= input.brake * 1.6;
    } else this.hold = 0;
    if (input.hand) brake = Math.max(brake, 3.5);
    if (lies) brake = 6.5;
    if (!input.gas && !input.brake && speed < 0.5) brake = Math.max(brake, 2.5); // a foot on the ground
    if (brake) {
      const dv = brake * dt;
      if (speed <= dv) (this.v = 0), (a = 0);
      else this.v -= Math.sign(this.v) * dv;
    }
    this.v += a * dt;
    this.braking = brake > 1;

    // at walking pace the bars turn it, above that the lean does
    const most = Math.min((speed * Math.tan(LOCK)) / WHEELBASE, LEAN / Math.max(speed, 1));
    const want = lies ? 0 : this.bar * most * Math.sign(this.v);
    this.yaw += (want - this.yaw) * Math.min(1, (dt * able.quick) / (1 + speed * 0.04)); // it takes a moment to tip it over
    const sideways = this.yaw * this.v, used = Math.hypot(sideways, this.v > 1 ? brake : 0) / grip;
    this.loose = lies || speed < 5 ? 0 : clamp(this.loose + (used > 1.1 ? used - 0.9 : -2) * dt * 2, 0, 1);
    if (this.loose > LOST) this.fall();
    this.side += (-Math.sign(sideways) * this.loose * 2.4 - this.side) * Math.min(1, dt * 6);
    this.slip = lies && speed > 1 ? 1.6 : this.loose * 4 + (brake > 0.85 * grip && speed > 7 ? 0.9 : 0);
    this.h += this.yaw * dt;
    this.steer = this.bar * LOCK / (1 + speed * speed * 0.03);

    this.x += (c * this.v - s * this.side) * dt;
    this.z += (s * this.v + c * this.side) * dt;
    this.travel += this.v * dt;
    this.accel += (a - Math.sign(this.v) * (speed > 0.1 ? brake : 0) - this.accel) * Math.min(1, dt * 9);
    this.lateral += (clamp(sideways, -12, 12) - this.lateral) * Math.min(1, dt * 9);
    this.roll += ((lies ? this.over * 1.2 : Math.atan(sideways / G)) - this.roll) * Math.min(1, dt * (lies ? 6 : 8));

    this.city.decks?.follow(this);
    this.collide(movers);

    // no gears: the engine jumps to where it pulls best and the belt does the rest
    const rev = 1.5 + input.gas * 2.6 + Math.min(2.4, speed * 0.085);
    this.rpm += (rev - this.rpm) * Math.min(1, dt * 4);
  }

  settle(dt) {
    const c = Math.cos(this.h), s = Math.sin(this.h), v = Math.abs(this.v), H = (f, r) => this.city.stand(this, this.x + c * f - s * r, this.z + s * f + c * r), L = this.lean;
    const lift = this.nav?.offRoad(this.x, this.z) ? kerb(this.x, this.z) : 0;
    if (Math.abs(lift - this.lift) > 0.1 && v > 1) {
      L.vy += (lift > this.lift ? 1 : -0.7) * Math.min(1.6, v * 0.16);
      L.vp += (lift > this.lift ? 0.6 : -0.6) * Math.min(1, v * 0.12);
      this.kerb = Math.min(1, v / 8);
    }
    this.lift = lift;
    const f = H(0.7, 0), b = H(-0.7, 0), ty = (f + b) / 2 + lift, d = Math.min(dt, 0.033);
    this.y = dt >= 1 || this.y === undefined ? ty : this.y + (ty - this.y) * Math.min(1, dt * 14);
    if (v > 1) L.vy += (Math.sin(this.travel * 2.7) * 0.5 + Math.sin(this.travel * 7.3 + 1) * 0.5) * 0.018 * Math.min(v, 16) * dt * 6; // small wheels feel every patch in the tar
    L.vp += (-L.p * 90 - L.vp * 9 + this.accel * 0.8) * d;
    L.vy += (-L.y * 130 - L.vy * 10) * d;
    L.p += L.vp * d;
    L.y += L.vy * d;
    const pitch = Math.atan2(f - b, 1.4) + L.p, tip = Math.atan2(H(0, -0.5) - H(0, 0.5), 1) * 0.3 + this.roll + (v < 0.5 && this.down <= 0 ? -0.045 : 0); // it stands on the rider's left foot
    this.quat.setFromEuler(new THREE.Euler(tip, -this.h, pitch, 'YZX'));
    this.pos.set(this.x, this.y + L.y * 0.5, this.z);
  }

  /** The rider keeps the horizon halfway level, looks into the bend, and down a little, over the bars. */
  head(local, phone) {
    local.premultiply(q.setFromAxisAngle(Y, -this.roll * 0.22)).premultiply(q.setFromAxisAngle(X, -this.roll * LEVEL));
    local.multiply(q.setFromAxisAngle(X, -0.09 - phone * 0.33));
  }
}
