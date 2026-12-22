// Tells our own server how a shift goes: how long, which rides, what was said. See app/play. The game never waits for it, except
// that nobody can talk before the shift has been written down (`ready`), and nothing goes wrong here if it fails.
const uuid = () => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
const send = async (what, data) => {
  const r = await fetch('play/' + what, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  if (!r.ok) throw new Error(what + ' ' + r.status);
  return r.json();
};
const quiet = (p) => void p.catch((e) => console.warn('[record]', e.message));

export class Record {
  constructor(stats) {
    this.stats = stats;
    this.ready = new Promise((ok) => (this.go = ok));
    this.secs = this.km = this.at = 0;
    this.input = performance.now(); // when somebody last touched anything
    quiet(send('open', {}));
    for (const n of ['pointerdown', 'pointermove', 'keydown', 'touchstart']) addEventListener(n, () => (this.input = performance.now()), { passive: true });
    // the last chance to say anything, also when a phone puts the page away
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && this.beat(true));
    addEventListener('pagehide', () => (this.beat(true), this.ride && this.end(this.ride, 'left', null, true)));
  }
  /** car: where it is goes along with every word about the shift. */
  async start(data, car) {
    this.car = car;
    for (const pause of [1000, 3000, 0]) {
      try {
        this.session = (await send('start', { ...data, ...this.place })).session;
        break;
      } catch (e) {
        console.warn('[record]', e.message);
        if (/ 4(03|29)$/.test(e.message)) break; // no use asking again
        await new Promise((ok) => setTimeout(ok, pause));
      }
    }
    this.go(!!this.session);
  }
  /** Every frame of a shift. Only time that somebody is really there counts. */
  tick(dt, metres) {
    const now = performance.now();
    if (now - this.input > 180e3) return;
    this.secs += dt;
    this.km += metres / 1000;
    if (now - this.at > 30e3) this.beat();
  }
  beat(last) {
    this.at = performance.now();
    if (!this.session || (last && this.secs < 1)) return;
    const data = { session: this.session, seconds: this.secs, km: this.km, frameMs: this.stats.ms, ...this.place };
    this.secs = this.km = 0;
    this.pass('beat', data, last);
  }
  get place() {
    return { x: this.car.x, z: this.car.z };
  }
  pass(what, data, last) {
    if (last && navigator.sendBeacon?.('play/' + what, new Blob([JSON.stringify(data)], { type: 'application/json' }))) return;
    quiet(send(what, data));
  }

  // ---- a ride. R.key is its name on the server, R.talk what was said.
  board(R) {
    this.ride = R;
    R.key = uuid();
    this.ready.then((on) => on && quiet(send('board', { session: this.session, ride: R.key, passenger: R.person?.name || '', voice: R.p.voice || '', tourist: !!R.tourist, destination: R.dest.el })));
  }
  end(R, outcome, paid, last) {
    this.ride = null;
    if (!this.session || !R.key) return;
    this.pass('ride', { session: this.session, ride: R.key, outcome, seconds: R.t, km: R.km, talk: (R.talk || []).slice(-200), ...(paid && { paid }) }, last);
  }
}
