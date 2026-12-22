// Small noises from the pavement, all synthesised: near ones louder, on their own side, and none while the driver talks.
export class Sounds {
  constructor(sound) {
    this.s = sound;
    this.loops = {};
    this.want = {};
  }
  /** Audio exists only after the first click, so everything here is made when first needed. */
  get A() {
    const { s } = this, A = s.ctx;
    if (!A || A.state !== 'running') return null;
    if (!this.bus) {
      this.bus = A.createGain();
      this.glass = A.createBiquadFilter(); // heard from inside the cab
      this.glass.type = 'lowpass';
      this.glass.frequency.value = 5200;
      this.bus.connect(this.glass).connect(s.out);
    }
    return A;
  }
  update(dt, car) {
    this.car = car;
    if (!this.A) return;
    const quiet = this.s.listening ? 0 : 1;
    if (quiet !== this.quiet) this.bus.gain.setTargetAtTime((this.quiet = quiet), this.A.currentTime, 0.06);
    if ((this.wait = (this.wait ?? 0) - dt) > 0) return;
    this.wait = 0.15;
    for (const k in this.want) {
      const w = this.want[k], l = w.v > 0.002 ? this.loop(k) : this.loops[k];
      if (!l) continue;
      l.g.gain.setTargetAtTime(w.v, this.A.currentTime, 0.2);
      l.p.pan.setTargetAtTime(w.p, this.A.currentTime, 0.2);
      if (k === 'march' && w.v > 0.002 && this.A.currentTime > this.next - 0.9) this.beat();
      w.v = 0;
    }
  }
  where(x, z, vol, reach = 9) {
    const dx = x - this.car.x, dz = z - this.car.z, d = Math.hypot(dx, dz), side = Math.sin(Math.atan2(dz, dx) - (this.car.gaze ?? this.car.h));
    return [vol / (1 + (d / reach) ** 1.6), side * Math.min(0.85, d / 6)];
  }
  /** Something that goes on for as long as it is asked for: crowd, sizzle, march, scrap. */
  keep(name, x, z, vol, reach) {
    if (!this.car) return;
    const [v, p] = this.where(x, z, vol, reach), w = (this.want[name] ??= { v: 0, p: 0 });
    if (v > w.v) (w.v = v), (w.p = p);
  }
  loop(name) {
    if (this.loops[name]) return this.loops[name];
    const A = this.A, g = A.createGain(), p = A.createStereoPanner();
    g.gain.value = 0;
    g.connect(p).connect(this.bus);
    const noise = (freq, q, vol, type = 'bandpass', rate = 1) => {
      const s = A.createBufferSource(), f = A.createBiquadFilter(), v = A.createGain();
      s.buffer = this.s.noise, s.loop = true, s.playbackRate.value = rate;
      f.type = type, f.frequency.value = freq, f.Q.value = q, v.gain.value = vol;
      s.connect(f).connect(v).connect(g);
      s.start(0, Math.random() * 2);
      return { f, v };
    };
    const wobble = (param, hz, depth) => {
      const o = A.createOscillator(), v = A.createGain();
      o.frequency.value = hz, v.gain.value = depth;
      o.connect(v).connect(param), o.start();
    };
    if (name === 'sizzle') noise(6200, 0.6, 0.5), noise(2400, 1.4, 0.22);
    if (name === 'crowd') for (const [f, hz] of [[430, 2.7], [620, 3.9], [980, 3.1], [1500, 5.3]]) {
      const n = noise(f, 5, 0.6, 'bandpass', 0.5 + f / 2200);
      wobble(n.v.gain, hz, 0.5), wobble(n.f.frequency, hz * 0.37, f * 0.16);
    }
    if (name === 'march') {
      // a drum, and many people who agree with it
      const drum = noise(95, 1.6, 0, 'lowpass'), roar = [[noise(560, 3.4, 0, 'bandpass', 0.8), 1.5], [noise(1050, 4, 0, 'bandpass', 0.9), 0.7]];
      this.next = 0;
      this.beat = () => {
        const t = Math.max(A.currentTime + 0.02, this.next);
        for (const [k, v] of [[0, 3.4], [0.44, 2.2], [0.88, 3.4], [1.1, 2], [1.32, 3]]) drum.v.gain.setValueAtTime(v, t + k), drum.v.gain.exponentialRampToValueAtTime(0.01, t + k + 0.17);
        for (const [n, v] of roar) for (const k of [0, 0.44, 0.88, 1.32]) n.v.gain.setTargetAtTime(v, t + k, 0.04), n.v.gain.setTargetAtTime(0.12, t + k + 0.26, 0.05);
        this.next = t + 1.76;
      };
    }
    if (name === 'scrap') {
      // the loudspeaker: hum, crackle, and a drawn-out call with the words worn off
      noise(3100, 2, 0.05);
      const o = A.createOscillator(), v = A.createGain(), mouth = [700, 1150].map((f) => {
        const b = A.createBiquadFilter();
        b.type = 'bandpass', b.frequency.value = f, b.Q.value = 7;
        o.connect(b).connect(v);
        return b;
      });
      o.type = 'sawtooth', v.gain.value = 0;
      v.connect(g), o.start();
      this.call = () => {
        const t = A.currentTime + 0.05;
        for (const [k, f, a, b] of [[0, 196, 620, 1100], [0.35, 220, 480, 1700], [0.7, 247, 700, 1200], [1.5, 220, 420, 800], [2.0, 196, 640, 1150], [2.9, 165, 420, 900]]) o.frequency.setTargetAtTime(f, t + k, 0.05), mouth[0].frequency.setTargetAtTime(a, t + k, 0.05), mouth[1].frequency.setTargetAtTime(b, t + k, 0.05);
        v.gain.setTargetAtTime(1.5, t, 0.05), v.gain.setTargetAtTime(0.4, t + 1.35, 0.03), v.gain.setTargetAtTime(1.5, t + 1.5, 0.04), v.gain.setTargetAtTime(0, t + 3.6, 0.12);
      };
    }
    return (this.loops[name] = { g, p });
  }
  /** One short noise at a place. make(A, t, out) connects its sources to out. */
  once(x, z, vol, make, reach) {
    const A = this.A;
    if (!A || !this.car || this.s.listening) return;
    const [v, pan] = this.where(x, z, vol, reach);
    if (v < 0.0015) return;
    const g = A.createGain(), p = A.createStereoPanner();
    g.gain.value = v, p.pan.value = pan;
    g.connect(p).connect(this.bus);
    make(A, A.currentTime + 0.01, g);
  }
  puff(A, t, out, freq, q, dur, vol, type = 'bandpass', to = freq) {
    const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain();
    s.buffer = this.s.noise, f.type = type, f.Q.value = q;
    f.frequency.setValueAtTime(freq, t), f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t), g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 2, dur + 0.05);
  }
  note(A, t, out, freq, dur, vol, type = 'sine', to = freq, attack = 0.008) {
    const o = A.createOscillator(), g = A.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t), o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t), g.gain.linearRampToValueAtTime(vol, t + attack), g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    o.connect(g).connect(out);
    o.start(t), o.stop(t + dur + 0.03);
  }
  wings(x, z) { this.once(x, z, 0.5, (A, t, o) => { for (let i = 0; i < 16; i++) this.puff(A, t + i * 0.055 + Math.random() * 0.03, o, 900 + Math.random() * 900, 0.8, 0.05, 0.5 * (1 - i / 18)); }); }
  coo(x, z) { this.once(x, z, 0.05, (A, t, o) => { for (const [k, f, d] of [[0, 330, 0.22], [0.27, 390, 0.42], [0.74, 340, 0.3]]) for (let i = 0; i < d * 26; i++) this.note(A, t + k + i / 26, o, f + i * 2, 0.045, 0.8); }); }
  meow(x, z) { this.once(x, z, 0.05, (A, t, o) => { this.note(A, t, o, 560, 0.34, 0.5, 'sawtooth', 820, 0.09), this.note(A, t + 0.26, o, 800, 0.45, 0.4, 'triangle', 430, 0.05); }); }
  bell(x, z, k) { this.once(x, z, 0.16, (A, t, o) => { for (const [m, v, d] of [[0.5, 0.5, 4], [1, 1, 3.4], [1.19, 0.5, 2.6], [1.5, 0.35, 2], [2, 0.5, 1.6], [2.74, 0.25, 0.9], [4.1, 0.14, 0.5]]) this.note(A, t + k, o, 372 * m, d, v * 0.5); }, 120); }
  whistle(x, z) { this.once(x, z, 0.09, (A, t, o) => { for (const [k, d] of [[0, 0.16], [0.24, 0.7]]) for (let i = 0; i < d * 34; i++) this.note(A, t + k + i / 34, o, i % 2 ? 2950 : 2680, 0.036, 0.8, 'triangle'); }, 14); }
  ring(x, z) { this.once(x, z, 0.09, (A, t, o) => { for (const k of [0, 1.6]) for (let i = 0; i < 18; i++) this.note(A, t + k + i * 0.05, o, i % 2 ? 1180 : 1420, 0.09, 0.6); }, 12); }
  clank(x, z) { this.once(x, z, 0.2, (A, t, o) => { for (const [f, d] of [[212, 0.5], [523, 0.35], [861, 0.22], [1490, 0.14]]) this.note(A, t, o, f, d, 0.4, 'triangle'); this.puff(A, t, o, 1800, 0.7, 0.07, 0.6), this.puff(A, t + 0.1, o, 500, 0.6, 0.9, 0.12, 'bandpass', 260); }); }
  clunk(x, z) { this.once(x, z, 0.24, (A, t, o) => { this.puff(A, t, o, 700, 1, 0.09, 1), this.note(A, t, o, 96, 0.3, 0.8, 'square', 48), this.note(A, t + 0.05, o, 100, 1.4, 0.18, 'sawtooth', 34); }, 16); }
  pop(x, z) { this.once(x, z, 0.07, (A, t, o) => { this.puff(A, t, o, 2600, 2, 0.05, 0.9), this.note(A, t, o, 240, 0.12, 0.4, 'triangle', 90); }, 14); }
  hover(x, z) { this.once(x, z, 0.035, (A, t, o) => { for (let i = 0; i < 9; i++) this.note(A, t + i * 0.24, o, 520 + 170 * Math.sin(i * 1.1), 0.36, 0.5, 'sine', 520 + 170 * Math.sin(i * 1.1 + 1.1), 0.1); }, 60); }
  jet(x, z) { this.once(x, z, 0.12, (A, t, o) => this.puff(A, t, o, 340, 0.4, 7, 0.7, 'lowpass', 120), 400); }
  rustle(x, z) { this.once(x, z, 0.09, (A, t, o) => { for (let i = 0; i < 6; i++) this.puff(A, t + i * 0.11 + Math.random() * 0.06, o, 4200, 0.9, 0.08, 0.4); }); }
  boo(x, z) { this.once(x, z, 0.04, (A, t, o) => { this.note(A, t, o, 420, 1.1, 0.6, 'sine', 300, 0.25), this.note(A, t, o, 424, 1.1, 0.4, 'triangle', 298, 0.25); }, 14); }
}
