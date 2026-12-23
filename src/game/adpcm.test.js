import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Coder, Gate, RATE, Stretch, decode } from './adpcm.js';

const tone = (hz, loud = 0.4, secs = 1) => Int16Array.from({ length: 16000 * secs }, (_, i) => loud * 32767 * Math.sin((2 * Math.PI * hz * i) / 16000));
/** There and back, in tenths of a second. */
function send(pcm) {
  const c = new Coder(), out = [];
  let bytes = 0;
  for (let i = 0; i < pcm.length; i += 1600) { const b = c.code(pcm.subarray(i, i + 1600)); bytes = Math.max(bytes, b.length); out.push(...decode(b.buffer)); }
  return { out, bytes };
}
/** How much of it is this one tone, and how loud everything is together. */
function heard(x, hz, rate = 8000) {
  let a = 0, b = 0, e = 0;
  x.forEach((v, i) => { const w = (2 * Math.PI * hz * i) / rate; a += v * Math.cos(w), (b += v * Math.sin(w)), (e += v * v); });
  return { tone: (2 * Math.hypot(a, b)) / x.length, rms: Math.sqrt(e / x.length) };
}

test('a voice gets through, in 4 KB a second', () => {
  for (const hz of [300, 1000, 2500]) {
    const { out, bytes } = send(tone(hz)), { tone: t, rms } = heard(out.slice(800), hz), noise = Math.sqrt(Math.max(0, rms ** 2 - t ** 2 / 2));
    assert.equal(bytes, 404);
    assert.ok(20 * Math.log10(t / Math.SQRT2 / noise) > 15, `${hz} Hz: ${(20 * Math.log10(t / Math.SQRT2 / noise)).toFixed(1)} dB above the noise`);
  }
});
test('what 8 kHz cannot hold does not come back as something else', () => assert.ok(heard(send(tone(6000)).out.slice(800), 2000).rms < 0.03));
test('a quiet microphone is as loud as a good one, and silence stays silent', () => {
  const loud = heard(send(tone(800, 0.5)).out.slice(1600), 800).rms, quiet = heard(send(tone(800, 0.1)).out.slice(1600), 800).rms;
  assert.ok(quiet / loud > 0.6, `${quiet.toFixed(2)} and ${loud.toFixed(2)}`);
  assert.ok(heard(send(new Int16Array(16000)).out, 100).rms < 0.001);
});
test('pieces of any length, also after one was lost', () => {
  const c = new Coder(), x = tone(700);
  assert.equal(decode(c.code(x.subarray(0, 354)).buffer).length, 177);
  assert.equal(decode(c.code(x.subarray(354, 354)).buffer).length, 0);
  c.code(x.subarray(354, 1954)); // never arrives
  const y = decode(c.code(x.subarray(1954, 3554)).buffer);
  assert.ok(Math.max(...y.map(Math.abs)) < 0.95);
});
test('no seams at any loudspeaker', () => {
  for (const rate of [44100, 48000]) {
    const s = new Stretch(rate), out = [];
    for (let k = 0; k < 10; k++) out.push(...s.more(Float32Array.from({ length: 800 }, (_, i) => Math.sin((2 * Math.PI * 200 * (k * 800 + i)) / 8000))));
    assert.ok(Math.abs(out.length - rate) <= 1);
    let jump = 0;
    for (let i = 1; i < out.length; i++) jump = Math.max(jump, Math.abs(out[i] - out[i - 1]));
    assert.ok(jump < 0.03, `${rate}: ${jump}`);
  }
});
test('between the words it goes down, soft sounds stay, and a new voice is measured anew', () => {
  const N = RATE / 10, tone = (loud) => Float32Array.from({ length: N }, (_, i) => Math.sin(i * 0.9) * loud), rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length), gate = new Gate();
  const by = (loud) => rms(gate.through(tone(loud))) / rms(tone(loud));
  assert.ok(by(0.5) > 0.99);
  assert.ok(by(0.05) > 0.99); // an s, a tenth of the voice
  for (let i = 0; i < 5; i++) by(0.005); // the room
  assert.ok(by(0.005) < 0.1);
  assert.ok(by(0.5) > 0.9); // the word is there from its beginning
  gate.reset();
  assert.ok(by(0.03) > 0.99); // somebody who whispers
});
test('the quietest microphone is made as loud as the best', () => {
  const top = (peak) => {
    const c = new Coder();
    let m = 0;
    for (let k = 0; k < 10; k++) for (const v of decode(c.code(Int16Array.from({ length: 1600 }, (_, i) => Math.sin((i + k * 1600) * 0.2) * peak * 32767)))) m = Math.max(m, Math.abs(v));
    return m;
  };
  assert.ok(Math.abs(top(0.03) - top(0.6)) < 0.1);
  assert.ok(top(1) < 1);
});
