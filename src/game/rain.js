// Rain as heard from the driver's seat: single drops on the tin roof and the windscreen over a soft, dark murmur.
// Everything is drawn once into short loops; nothing is computed while driving.
const LONG = 7; // seconds; long enough for the ear not to find the loop

/** One stereo loop with `n` drops a second. body: how much of the roof rings along; tap: length of the tick in ms. */
function drops(A, n, { low, high, body, tap, near }) {
  const R = A.sampleRate, len = Math.floor(LONG * R), b = A.createBuffer(2, len, R), L = b.getChannelData(0), Q = b.getChannelData(1);
  for (let i = 0; i < n * LONG; i++) {
    const at = Math.floor(Math.random() * len), size = Math.random() ** near; // many small ones, a few fat ones
    const f = low * (high / low) ** Math.random() * (1.25 - 0.5 * size), ring = (0.008 + 0.026 * size) * R, tick = (tap / 1000) * R;
    const side = 0.15 + 0.7 * Math.random(), gl = Math.cos(side * 1.57) * size, gr = Math.sin(side * 1.57) * size, w = (2 * Math.PI * f) / R;
    let soft = 0;
    for (let k = 0, m = Math.floor(ring * 5); k < m; k++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.28; // a dull tick, not a hiss
      const v = Math.min(1, k / 14) * (body * Math.sin(w * k * (1 - (0.12 * k) / m)) * Math.exp(-k / ring) + soft * 1.5 * Math.exp(-k / tick)), q = (at + k) % len;
      L[q] += v * gl;
      Q[q] += v * gr;
    }
  }
  return level(b);
}

/** Heavy rain far off: brown noise that swells and fades. */
function murmur(A) {
  const R = A.sampleRate, len = Math.floor(LONG * R), b = A.createBuffer(2, len, R), mix = R / 2;
  for (const d of [b.getChannelData(0), b.getChannelData(1)]) {
    let v = 0;
    const p = Math.random() * 6, more = new Float32Array(len + mix);
    for (let i = 0; i < len + mix; i++) (v += (Math.random() * 2 - 1 - v) * 0.045), (more[i] = v);
    for (let i = 0; i < len; i++) {
      const k = Math.min(1, i / mix), t = (i / len) * 2 * Math.PI; // the end runs into the beginning
      d[i] = (more[i] * Math.sqrt(k) + (k < 1 ? more[len + i] * Math.sqrt(1 - k) : 0)) * (1 + 0.22 * Math.sin(t * 2 + p) + 0.14 * Math.sin(t * 5 + 2 * p));
    }
  }
  return level(b);
}

/** Same loudness for every loop, so that the mix below means something. */
function level(b) {
  let sum = 0;
  for (let c = 0; c < 2; c++) for (const v of b.getChannelData(c)) sum += v * v;
  const g = 0.1 / Math.sqrt(sum / (2 * b.length));
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= g; }
  return b;
}

export class Rain {
  constructor(A, out) {
    const dark = A.createBiquadFilter(); // the cab keeps the brightness out
    dark.type = 'lowpass';
    dark.frequency.value = 2600;
    dark.connect(out);
    const play = (buffer) => {
      const s = A.createBufferSource(), g = A.createGain();
      Object.assign(s, { buffer, loop: true });
      g.gain.value = 0;
      s.connect(g).connect(dark);
      s.start(0, Math.random() * LONG);
      return g.gain;
    };
    this.few = play(drops(A, 13, { low: 420, high: 1500, body: 0.75, tap: 2.2, near: 2 }));
    this.many = play(drops(A, 95, { low: 260, high: 950, body: 0.55, tap: 3, near: 3 }));
    this.far = play(murmur(A));
  }
  /** amt: 0-1; talk: someone in the cab is speaking. */
  update(set, amt, talk) {
    const k = talk ? 0.45 : 1;
    set(this.few, Math.min(1, amt * 2.2) * 0.062 * k);
    set(this.many, Math.max(0, amt - 0.2) * 0.095 * k);
    set(this.far, amt * 0.05 * k);
  }
}
