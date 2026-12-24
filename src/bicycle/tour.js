// What one does on the bicycle, for now: ride about and look. A note says what kind of street this is, for that is what is different here.
// It takes the place that game.orders has on the scooter.
import { BIKE, depth, TRANSIT } from './plan.js';

const KINDS = {
  [TRANSIT]: ['Λεωφορεία και ποδήλατα', 'Χωρίς αυτοκίνητα. Τα λεωφορεία έχουν τις σκούρες λωρίδες.'],
  [BIKE]: ['Ποδηλατόδρομος', 'Οι πεζοί περπατούν σε όλο τον υπόλοιπο δρόμο.'],
  1: ['Πεζόδρομος', 'Περνάτε, αλλά προτεραιότητα έχουν όσοι περπατούν.'],
  edge: ['Έξω από το κέντρο', 'Εδώ κυκλοφορούν ακόμη αυτοκίνητα.'],
};
const LONG = 1.2; // seconds in another kind of street before the note says so

export class Tour {
  constructor(game) {
    Object.assign(this, { g: game, kind: null, next: null, since: 0, far: 0, look: 0 });
  }
  begin() {
    const { hud } = this.g;
    hud.note.onclick = null;
    this.set(this.here() ?? TRANSIT);
  }
  here() {
    const { nav, car } = this.g;
    if (depth(car.x, car.z) <= 0) return 'edge';
    const hit = nav.nearest(car.x, car.z, 16, (e) => e.calm);
    return hit ? hit.e.calm : null;
  }
  set(kind) {
    this.kind = kind;
    const { hud } = this.g, [name, more] = KINDS[kind];
    hud.job({ el: name }, false);
    const i = document.createElement('i');
    i.textContent = more;
    hud.note.append(i);
  }
  update(dt) {
    const { car, hud } = this.g;
    if (car.fell) (car.fell = false), hud.toast('Πέσατε! Σιγά σιγά…');
    if ((this.look -= dt) > 0) return;
    this.look = 0.3;
    const now = this.here();
    this.since = now !== null && now !== this.kind && now === this.next ? this.since + 0.3 : 0;
    this.next = now;
    if (this.since >= LONG) this.since = 0, this.set(now);
  }
  answer() {}
  arrow() {}
  point() {
    this.g.hud.arrow(null), this.g.hud.flag(null);
  }
}
