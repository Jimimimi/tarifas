// The player's bicycle: the scooter of the delivery mode with legs in the place of the engine. A city bike, so one sits upright and is in no hurry.
import * as THREE from 'three';
import { Bike } from '../delivery/bike.js';

const ABLE = { pull: 1.35, power: 4.3, top: 13, air: 0.0055, rub: 0.07, brakes: 4.6, quick: 7 }; // some 27 km/h on the flat, 17 up a street like Skoufa
const GEAR = [1.9, 5.6], CADENCE = 8; // metres for a turn of the pedals, in the lowest gear and in the highest, and radians a second that legs like best
export const BICYCLE = 11; // after the kinds of game/flow.js: none of the traffic is one

const OUTSIDE = {
  look: { kind: BICYCLE, look: 0, taxi: false, len: 1.8, hw: 0.3, paint: new THREE.Color(0x1f5357) }, back: 4.1, up: 1.95, neck: 1.25, bonnet: new THREE.Vector3(0.75, 1.2, 0),
  names: { seat: 'από τη σέλα', behind: 'πίσω από το ποδήλατο', bonnet: 'πάνω από τον τροχό' },
};

export class Velo extends Bike {
  constructor(city, nav) {
    super(city, nav);
    this.outside = OUTSIDE;
    this.able = ABLE;
    this.silent = true;
    this.len = 1.8;
    this.hw = 0.3;
    this.body = { r: 0.32, at: [0.55, 0, -0.5] };
    this.crank = 0; // how far the pedals have turned
    this.push = 0; // how hard they are pushed, 0 to 1
    this.beat = 0; // radians a second
  }
  update(dt, input, wet, movers) {
    super.update(dt, input, wet, movers);
    const pushing = input.gas > 0.05 && this.down <= 0 && this.v > -0.2;
    this.push += ((pushing ? input.gas : 0) - this.push) * Math.min(1, dt * 6);
    // the gear that lets the legs turn as they like it, as far as there is one
    const gear = Math.min(GEAR[1], Math.max(GEAR[0], (this.v * Math.PI * 2) / CADENCE)), want = pushing ? Math.max(1.6, (Math.max(this.v, 0) * Math.PI * 2) / gear) : 0;
    this.beat += (Math.min(want, 10) - this.beat) * Math.min(1, dt * 5);
    this.crank = (this.crank + this.beat * dt) % (Math.PI * 2);
  }
  /** Upright, with the eyes on the road a few metres ahead. */
  head(local) {
    super.head(local, 0.12);
  }
  settle(dt) {
    super.settle(dt);
    // standing on the pedals it swings a little from side to side, most of all when it is slow
    if (this.beat > 0.5 && this.down <= 0) this.quat.multiply(sway.setFromAxisAngle(AHEAD, Math.sin(this.crank) * 0.022 * this.push * Math.max(0.25, 1 - this.v / 9)));
  }
}
const sway = new THREE.Quaternion(), AHEAD = new THREE.Vector3(1, 0, 0);
