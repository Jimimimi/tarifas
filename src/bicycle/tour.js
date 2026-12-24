// What one does on the bicycle: ride about and look, or ride to one of the sights. Nobody has to: two are offered now and then, and T asks for others.
// A note says what kind of street this is, for that is what is different here, or how far it still is.
// It takes the place that game.orders has on the scooter.
import { TOUCH } from '../ui/touch.js';
import { BIKE, depth, TRANSIT } from './plan.js';
import { SIGHTS, Ways } from './sights.js';

const KINDS = {
  [TRANSIT]: ['Λεωφορεία και ποδήλατα', 'Χωρίς αυτοκίνητα. Τα λεωφορεία έχουν τις σκούρες λωρίδες.'],
  [BIKE]: ['Ποδηλατόδρομος', 'Οι πεζοί περπατούν σε όλο τον υπόλοιπο δρόμο.'],
  1: ['Πεζόδρομος', 'Περνάτε, αλλά προτεραιότητα έχουν όσοι περπατούν.'],
  edge: ['Έξω από το κέντρο', 'Εδώ κυκλοφορούν ακόμη αυτοκίνητα.'],
};
const LONG = 1.2; // seconds in another kind of street before the note says so
const NEAR = 350, FAR = 3200; // metres: how far away the sights are that are offered
const FIRST = 6, AGAIN = 14, STAYS = 18; // seconds: before the first offer, after an arrival, and how long an offer stays
const THERE = 24, AIM = 28; // metres: near enough, and how far along the way the arrow points
export const far = (d) => (d < 995 ? `${Math.max(10, Math.round(d / 10) * 10)} μ.` : `${(d / 1000).toFixed(1).replace('.', ',')} χλμ.`);

export class Tour {
  constructor(game) {
    Object.assign(this, { g: game, kind: null, next: null, since: 0, look: 0, wait: FIRST, offer: null, to: null, been: [], ways: new Map() });
  }
  begin() {
    this.g.hud.note.onclick = () => this.arrow(); // with a thumb there is no T
    this.set(this.here() ?? TRANSIT);
  }

  // ---------------------------------------------------------------- the streets
  here() {
    const { nav, car } = this.g;
    if (depth(car.x, car.z) <= 0) return 'edge';
    const hit = nav.nearest(car.x, car.z, 16, (e) => e.calm);
    return hit ? hit.e.calm : null;
  }
  set(kind) {
    this.kind = kind;
    if (!this.to) this.note(...KINDS[kind]);
  }
  note(head, more) {
    const { hud } = this.g, i = document.createElement('i');
    hud.job({ el: head }, false);
    i.textContent = more;
    hud.note.append(i);
  }

  // ---------------------------------------------------------------- rides
  way(S) {
    if (!this.ways.has(S)) this.ways.set(S, new Ways(this.g.nav, S.at));
    return this.ways.get(S);
  }
  /** Two sights, neither round the corner nor one of the last. Outside the centre there is no way to any. */
  ask() {
    const { car, hud } = this.g, all = [];
    for (const S of SIGHTS) {
      const r = this.been.slice(-4).includes(S) ? null : this.way(S).from(car.x, car.z);
      if (r && r.dist > NEAR && r.dist < FAR) all.push({ S, dist: r.dist, by: Math.random() });
    }
    if (all.length < 2) return false;
    this.offer = all.sort((a, b) => a.by - b.by).slice(0, 2);
    this.wait = STAYS;
    hud.choices(this.offer.map(({ S, dist }) => [`${S.el}, ${far(dist)}`]));
    return true;
  }
  hush() {
    this.offer = null;
    this.g.hud.choices(null);
  }
  /** The buttons 1 and 2. */
  answer(i) {
    if (!this.offer?.[i]) return;
    const { S } = this.offer[i], { car, map, sound } = this.g;
    this.hush();
    sound.meter();
    this.to = S;
    this.look = 0;
    const { goal } = this.way(S);
    this.follow(); // first the way, which the map draws
    map.ride({ x: car.x, z: car.z }, { x: goal.x, z: goal.z });
  }
  /** T: others to choose from, or enough of this one. */
  arrow() {
    const { hud } = this.g;
    if (this.to) return this.end(), hud.toast('Βόλτα χωρίς προορισμό');
    if (this.offer) this.hush();
    if (!this.ask()) hud.toast('Από εδώ δεν υπάρχει διαδρομή. Γυρίστε στο κέντρο.');
  }
  end() {
    const { map } = this.g;
    this.to = this.path = map.way = null;
    this.wait = Infinity; // not again unless they ask, or get somewhere
    map.ride(null, null);
    this.set(this.here() ?? this.kind);
  }
  follow() {
    const { car, hud, map } = this.g, { goal } = this.way(this.to), r = this.way(this.to).from(car.x, car.z), d = Math.hypot(goal.x - car.x, goal.z - car.z);
    if (d < THERE) {
      const S = this.to;
      this.been.push(S);
      this.end();
      this.wait = AGAIN;
      this.g.sound.bell();
      return hud.toast(`${S.el}. ${S.says}`, 7);
    }
    this.path = map.way = r?.pts ?? null;
    this.note(this.to.el, r ? `Ακόμη ${far(r.dist)} ${TOUCH ? 'Πατήστε εδώ' : 'Με T'} το αφήνετε.` : 'Γυρίστε στο κέντρο για να βρείτε τον δρόμο.');
  }
  update(dt) {
    const { car, hud, map } = this.g;
    if (car.fell) (car.fell = false), hud.toast('Πέσατε! Σιγά σιγά…');
    if (!this.to && !map.open && (this.wait -= dt) <= 0) {
      if (this.offer) this.hush(), (this.wait = Infinity), hud.toast(TOUCH ? 'Πατήστε το σημείωμα για μια διαδρομή, όποτε θέλετε' : 'T για μια διαδρομή, όποτε θέλετε', 4);
      else if (!this.ask()) this.wait = AGAIN;
    }
    if ((this.look -= dt) > 0) return;
    this.look = 0.3;
    if (this.to) return this.follow();
    const now = this.here();
    this.since = now !== null && now !== this.kind && now === this.next ? this.since + 0.3 : 0;
    this.next = now;
    if (this.since >= LONG) this.since = 0, this.set(now);
  }
  /** Where the arrow points: some way along the path, or straight there from where no path begins. */
  aim() {
    const { car } = this.g;
    if (!this.path) return [this.way(this.to).goal.x, this.way(this.to).goal.z];
    return this.path.find(([x, z]) => Math.hypot(x - car.x, z - car.z) > AIM) ?? this.path.at(-1);
  }
  point(camera) {
    const { hud, map } = this.g;
    hud.flag(null);
    if (!this.to || map.open) return hud.arrow(null);
    const [tx, tz] = this.aim(), m = camera.matrixWorld.elements, x = tx - camera.position.x, z = tz - camera.position.z;
    hud.arrow(Math.atan2(x * m[0] + z * m[2], -(x * m[8] + z * m[10]) / (Math.hypot(m[8], m[10]) || 1)));
  }
}
