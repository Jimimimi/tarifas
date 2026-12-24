// A rider's shift: an order comes in, one takes it or not, picks it up at the shop and hands it over at a door.
// What makes one order different from the next is what is in the box: coffee spills, pizza goes cold, a cake stands no kerb at all.
import { look } from '../actors/people.js';
import { walk } from '../actors/gait.js';
import { bare } from '../game/way.js';
import { buy, PRICE } from './career.js';
import { FOOD, harm, verdict } from './food.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const euro = (v) => v.toFixed(2).replace('.', ',') + ' €';

const DOORS = ['Το κουδούνι δεν δουλεύει, κατεβαίνω', 'Μη χτυπήσετε, κοιμάται το μωρό', 'Απέναντι από το περίπτερο', 'Έχετε ρέστα από πενηντάρικο;', 'Αν γαβγίζει, δεν δαγκώνει', 'Γρήγορα, αρχίζει ο αγώνας'];
const REACH = 13, STOP = 0.7; // metres and m/s: near enough, and standing
const PACE = 7, SPARE = 75; // m/s that the app counts on, and seconds on top
const PATIENCE = 20; // seconds that an offer stays

export class Orders {
  constructor(game, phone) {
    this.g = game;
    this.phone = phone;
    Object.assign(this, { state: 'idle', wait: 6, order: null, route: false, t: 0 });
  }

  // ---------------------------------------------------------------- where to
  /** A real address so many metres from a place, with the spot on the pavement where somebody waits. */
  door(from, min, max) {
    const { nav, people } = this.g, P = nav.places.addresses;
    for (let k = 0; k < 3000; k++) {
      const [name, number, x, z, i, px, pz] = pick(P), d = Math.hypot(x / 10 - from.x, z / 10 - from.z), e = nav.edges[i];
      if (d < min || d > max || e.cls > 5 || e.cls < 2) continue;
      const hit = nav.nearest(x / 10, z / 10, 25, (o) => o === e);
      if (!hit) continue;
      const [ax, az, dx, dz] = nav.at(e, hit.s, 1), side = (pz / 10 - az) * dx - (px / 10 - ax) * dz > 0 ? 1 : -1, [wx, wz] = people.side(e, hit.s, side, 0.5);
      if (Math.hypot(wx - ax, wz - az) > REACH - 2) continue; // no pavement here: they would be waiting in another street
      return { el: `${bare(nav.names[name][0])} ${number}`, x: wx, z: wz, e, s: hit.s, h: Math.atan2(az - wz, ax - wx) };
    }
    return null;
  }
  /** Metres by road, for bikes the same as for cars. */
  far(from, h, to) {
    const { nav } = this.g, on = nav.nearest(from.x, from.z, 60, (e) => e.main && e.cls < 6), r = on && nav.route(on, h, to);
    return r ? r.dist : null;
  }
  make() {
    const { car } = this.g, grown = Math.min(this.g.fares.drops, 10), food = pick(FOOD.filter((f) => f !== this.last));
    const shop = this.door(car, 120, 380 + grown * 40), home = shop && this.door(shop, 350, 800 + grown * 180);
    if (!home) return null;
    const d1 = this.far(car, car.h, shop), d2 = this.far(shop, 0, home);
    if (!d1 || !d2 || d1 + d2 > 7000) return null;
    this.last = food;
    return { food, shop, home, metres: d1 + d2, pay: Math.round((2 + ((d1 + d2) / 1000) * 1.1) * 20) / 20, time: Math.round((d1 + d2) / PACE + SPARE), note: pick(DOORS), whole: 1, warm: 1, falls: 0 };
  }

  // ---------------------------------------------------------------- the shift
  begin() {
    this.g.hud.stats(this.g.fares);
    this.g.hud.fl.firstChild.textContent = 'Εδώ';
  }
  /** The buttons 1 and 2. */
  answer(i) {
    if (this.state !== 'offer' && this.state !== 'buy') return;
    const { hud, sound, fares } = this.g, O = this.order;
    hud.choices(null);
    if (this.state === 'buy') {
      Object.assign(this, { state: 'idle', wait: 3 });
      if (i || !buy(fares)) return;
      fares.save();
      return location.assign(location.pathname); // the cab is another page
    }
    if (i) return (this.order = null), (this.state = 'idle'), (this.wait = 4);
    sound.meter();
    O.left = O.time;
    this.state = 'pick';
    this.head(O.shop, O.food.shop, `${O.shop.el}. Για παραλαβή: ${O.food.what}`);
  }
  head(to, name, more) {
    const { hud, map, car } = this.g;
    this.to = to;
    this.way = null;
    this.who = { x: to.x, z: to.z, h: to.h, look: look(), wave: 0, phase: 0, stride: 0, umbrella: false };
    this.g.people.actors.push(this.who);
    hud.job({ el: name }, false);
    const i = document.createElement('i');
    i.textContent = more;
    hud.note.append(i);
    map.ride({ x: car.x, z: car.z }, { x: to.x, z: to.z });
  }
  /** The way on the phone's map, or none. */
  arrow() {
    this.route = !this.route;
    this.way = null;
    this.g.hud.toast(this.route ? 'Η διαδρομή φαίνεται στο κινητό' : 'Χωρίς διαδρομή, μόνο η πινέζα');
  }
  leave(p) {
    this.g.people.actors = this.g.people.actors.filter((q) => q !== p);
  }

  update(dt) {
    const { car, hud, sound } = this.g, O = this.order;
    this.t += dt;
    if (car.fell) {
      car.fell = false;
      sound.crash(9);
      hud.subtitle(O?.on ? 'Ωχ. Το φαγητό…' : 'Ωχ. Όλα καλά, σηκώνομαι.', 'me');
      if (O?.on) (O.whole -= 0.35 * Math.sqrt(O.food.shaky)), O.falls++;
    }
    if (O?.left !== undefined) O.left -= dt;
    if (O?.on) harm(O, this.g.car, dt);
    this[this.state](dt, O);
    this.walkOff(dt);
    this.phone.update(dt, () => this.screen());
  }
  idle(dt) {
    const { hud, sound } = this.g;
    hud.prompt('');
    if ((this.wait -= dt) > 0 || Math.abs(this.g.car.v) > 30) return;
    if (this.wait > -1.2) hud.receipt(null);
    if (this.rich && !this.asked) return this.sale();
    const O = (this.order = this.make());
    if (!O) return (this.wait = 2);
    this.state = 'offer';
    this.stay = PATIENCE;
    sound.tone?.(880, 0.12, 0.12), sound.tone?.(1320, 0.2, 0.12, 'sine', 0.13);
    hud.choices([['Δέχομαι'], ['Άσ’ το']]);
  }
  /** Enough for a cab, and none yet. */
  get rich() {
    const { fares } = this.g;
    return !fares.taxi && fares.money >= PRICE;
  }
  /** Asked once a shift; after that the menu still sells it. */
  sale() {
    const { hud, sound } = this.g;
    this.asked = true;
    this.state = 'buy';
    this.stay = PATIENCE * 2;
    sound.cash();
    hud.choices([['Αγοράζω το ταξί'], ['Μένω στο σκούτερ']]);
  }
  buy(dt) {
    this.g.hud.prompt(`Μαζέψατε ${euro(PRICE)}: φτάνουν για δικό σας ταξί`);
    if ((this.stay -= dt) < 0) this.answer(1);
  }
  offer(dt, O) {
    const { hud } = this.g;
    hud.prompt(`${O.food.what}: ${euro(O.pay)}, ${(O.metres / 1000).toFixed(1).replace('.', ',')} χλμ`);
    if ((this.stay -= dt) < 0) this.answer(1);
  }
  pick(dt, O) {
    if (!this.meet(dt, 'Σταματήστε στο μαγαζί')) return;
    O.on = true;
    this.g.sound.door();
    this.state = 'drop';
    this.off();
    this.g.hud.subtitle(O.food.shaky > 1.5 ? 'Σιγά στα φρένα με αυτό, ε;' : 'Έτοιμο. Καλό δρόμο!', '');
    this.head(O.home, O.home.el, `${O.food.what}. «${O.note}»`);
  }
  drop(dt, O) {
    if (this.meet(dt, 'Σταματήστε στην πόρτα')) this.paid(O);
  }
  /** Somebody stands at the kerb and comes over once the scooter has stopped. True when they are there. */
  meet(dt, says) {
    const { car, hud } = this.g, p = this.who, dx = car.x - p.x, dz = car.z - p.z, d = Math.hypot(dx, dz), near = d < REACH, still = Math.abs(car.v) < STOP && car.down <= 0;
    p.wave += ((d < 70 && !still ? 1 : 0) - p.wave) * Math.min(1, dt * 4);
    hud.prompt(near && !still ? says : near ? 'Μια στιγμή, έρχεται' : '');
    if (d < 40) p.h = Math.atan2(dz, dx);
    if (!near || !still) return walk(p, dt), false;
    if (d > 1.05) (p.x += (dx / d) * Math.min(2.6 * dt, d - 1)), (p.z += (dz / d) * Math.min(2.6 * dt, d - 1));
    walk(p, dt);
    return d <= 1.1;
  }
  off() {
    this.gone = Object.assign(this.who, { h: this.to.h + Math.PI, t: 7, wave: 0, home: this.to });
  }
  walkOff(dt) {
    const p = this.gone;
    if (!p) return;
    const dx = p.home.x - p.x, dz = p.home.z - p.z, d = Math.hypot(dx, dz);
    if (d > 0.3) (p.h = Math.atan2(dz, dx)), (p.x += (dx / d) * 1.4 * dt), (p.z += (dz / d) * 1.4 * dt);
    walk(p, dt);
    if ((p.t -= dt) < 0) this.leave(p), (this.gone = null);
  }
  paid(O) {
    const { hud, sound, map, fares } = this.g, v = verdict(O), row = (a, b) => `<div><span>${a}</span><span>${b}</span></div>`, part = (n) => Math.round(n * 100) + '%';
    this.off();
    fares.money += O.pay + v.tip;
    fares.drops++;
    fares.stars.push(v.stars);
    fares.save();
    hud.stats(fares);
    sound.cash();
    hud.job(null);
    map.ride(null, null);
    hud.subtitle(v.says, '');
    hud.receipt({ to: O.home.el, fare: O.pay, tip: v.tip, cut: 0, half: 0, stars: v.stars });
    const m = Math.floor(v.late / 60), s = String(Math.floor(v.late % 60)).padStart(2, '0');
    hud.rc.innerHTML = `<h2>ΦΤΑΣΑΤΕ</h2><p>${O.food.what}</p><hr>${row('Διαδρομή', euro(O.pay))}${row('Τιπ', euro(v.tip))}<div class="total"><span>ΣΥΝΟΛΟ</span><span>${euro(O.pay + v.tip)}</span></div><hr>
      ${row('Ώρα', v.late ? `${m}:${s} αργά` : 'εγκαίρως')}${row('Ζεστό', part(O.warm))}${row('Όρθιο', part(O.whole))}<p class="stars" aria-label="${v.stars} στα 5">${'★'.repeat(Math.floor(v.stars))}${v.stars % 1 ? '½' : ''}</p>`;
    Object.assign(this, { state: 'idle', order: null, to: null, way: null, wait: 8 });
  }

  // ---------------------------------------------------------------- what one sees
  screen() {
    const { car, nav } = this.g, O = this.order, { to } = this, time = (t) => `${t < 0 ? '−' : ''}${Math.floor(Math.abs(t) / 60)}:${String(Math.floor(Math.abs(t) % 60)).padStart(2, '0')}`;
    if (this.state === 'idle' || this.state === 'buy') return { head: 'Φτάνω', big: 'Σε αναμονή', small: 'Ψάχνουμε παραγγελία', map: { nav, car } };
    if (this.state === 'offer') return { head: O.food.shop, big: euro(O.pay), small: `${O.food.what}, ${time(O.time)}`, map: { nav, car, to: O.shop } };
    const d = Math.hypot(to.x - car.x, to.z - car.z), m = d < 1000 ? `${Math.round(d / 10) * 10} μ.` : `${(d / 1000).toFixed(1).replace('.', ',')} χλμ`;
    if (this.route) this.plan();
    return { head: `${time(O.left)}   ${m}`, big: this.state === 'pick' ? O.food.shop : to.el, small: this.state === 'pick' ? to.el : O.food.what, map: { nav, car, to, way: this.route && this.way }, bars: O.on && [[O.food.cold ? 'Κρύο' : 'Ζεστό', O.warm], ['Όρθιο', O.whole]] };
  }
  /** The route as points, worked out again now and then, and whenever the rider has left it. */
  plan() {
    const { car, nav } = this.g, off = !this.way || !this.way.some(([x, z]) => Math.hypot(x - car.x, z - car.z) < 30);
    if (!off && this.t - this.planned < 5) return;
    if (this.t - this.planned < 1) return;
    this.planned = this.t;
    const on = nav.nearest(car.x, car.z, 60, (e) => e.main && e.cls < 6), r = on && nav.route(on, car.h, this.to);
    if (!r) return;
    const pts = [];
    r.legs.forEach((l, k) => {
      const last = k === r.legs.length - 1, a = k ? 0 : l.dir > 0 ? on.s : l.e.len - on.s, b = last ? (l.dir > 0 ? this.to.s : l.e.len - this.to.s) : l.e.len;
      for (let s = a; s < b; s += 12) pts.push(nav.at(l.e, s, l.dir));
      pts.push(nav.at(l.e, b, l.dir));
    });
    this.way = pts;
  }
  /** A flag over whoever waits, once they are near enough to be seen. */
  point(camera) {
    const { hud, city, car } = this.g, p = (this.state === 'pick' || this.state === 'drop') && this.who;
    hud.arrow(null);
    if (!p || Math.hypot(p.x - car.x, p.z - car.z) > 110) return hud.flag(null);
    const m = camera.matrixWorld.elements, l = camera.projectionMatrix.elements, x = p.x - camera.position.x, y = city.H(p.x, p.z) + 2.35 - camera.position.y, z = p.z - camera.position.z, ahead = -(x * m[8] + y * m[9] + z * m[10]);
    if (ahead < 1) return hud.flag(null);
    hud.flag(((x * m[0] + y * m[1] + z * m[2]) / ahead) * l[0], ((x * m[4] + y * m[5] + z * m[6]) / ahead) * l[5]);
  }
}
