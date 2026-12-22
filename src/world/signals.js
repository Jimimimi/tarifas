import * as THREE from 'three';
import { casts, CLOSE, MIDDLE } from './rings.js';
import { lightState } from '../game/nav.js';

const ON = [new THREE.Color(0.15, 5, 1.6), new THREE.Color(6, 2.6, 0.1), new THREE.Color(7, 0.22, 0.1)];
const OFF = [new THREE.Color(0.005, 0.03, 0.015), new THREE.Color(0.035, 0.02, 0.003), new THREE.Color(0.04, 0.004, 0.003)];

/** Traffic lights near the player. */
export class Signals {
  constructor(scene, city, mats) {
    this.city = city;
    this.max = 160;
    const g = city.signal;
    this.pole = new THREE.InstancedMesh(g.metal, mats.metal, this.max);
    // lens order in the geometry: red, amber, green
    this.lens = g.lens.map((geo) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), this.max);
      m.setColorAt(0, ON[0]);
      return m;
    });
    for (const m of [this.pole, ...this.lens]) {
      m.frustumCulled = false;
      m.count = 0;
      scene.add(m);
    }
    casts(this.pole, CLOSE | MIDDLE);
    this.key = '';
  }
  update(time) {
    const key = [...this.city.signals.keys()].join();
    if (key !== this.key) {
      this.key = key;
      this.list = [...this.city.signals.values()].flat().slice(0, this.max);
      const m = new THREE.Matrix4();
      this.list.forEach(([x, y, z, a], i) => {
        m.makeRotationY(-a).setPosition(x, y, z);
        for (const q of [this.pole, ...this.lens]) q.setMatrixAt(i, m);
      });
      for (const q of [this.pole, ...this.lens]) (q.count = this.list.length), (q.instanceMatrix.needsUpdate = true);
      this.last = null;
    }
    if (!this.list?.length) return;
    const now = this.list.map((s) => lightState(s[4], s[5], time)).join('');
    if (now === this.last) return;
    this.last = now;
    for (let k = 0; k < 3; k++) {
      const st = 2 - k; // lens 0 is red (state 2)
      this.list.forEach((_, i) => this.lens[k].setColorAt(i, +now[i] === st ? ON[st] : OFF[st]));
      this.lens[k].instanceColor.needsUpdate = true;
    }
  }
}
