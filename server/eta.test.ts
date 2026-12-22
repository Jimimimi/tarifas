import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENOUGH, etas, kept } from './eta';

let seed = 7;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** Long-tailed, as such things are: half of them longer than `half` minutes. */
const shift = (half: number, spread = 1.1) => half * Math.exp(spread * Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd()));
const past = (half: number, n = 800) => Array.from({ length: n }, () => shift(half));

/** An evening with a full city, minute by minute: what was promised to whoever joined at the back, and how long it took. */
function evening(half: number, licences: number, queue: number, hours: number) {
  const known = past(half), ends = Array.from({ length: licences }, () => ({ from: 0, to: shift(half) })), line: { at: number; eta: ReturnType<typeof etas>[number] }[] = [], all: { eta: ReturnType<typeof etas>[number]; minutes: number }[] = [];
  for (let t = 0; t < hours * 60; t++) {
    for (const s of ends) if (s.to <= t) {
      const next = line.shift();
      (s.from = t), (s.to = t + shift(half));
      if (next && t > 120) all.push({ eta: next.eta, minutes: t - next.at }); // the first two hours everybody has only just started
    }
    while (line.length < queue && rnd() < 0.7) line.push({ at: t, eta: etas(ends.map((s) => t - s.from), line.length + 1, licences, known, rnd).at(-1)! });
  }
  return all;
}

test('what the queue is told comes true at least 6 times out of 10', () => {
  for (const [half, queue] of [[15, 3], [15, 12], [30, 6], [30, 25]]) {
    const all = evening(half, 20, queue, 18), told = all.filter((a) => a.eta), right = told.filter((a) => kept(a.eta!, a.minutes)).length / told.length;
    assert.ok(told.length > all.length * 0.5, `half ${half}, ${queue} waiting: says something to ${told.length} of ${all.length}`);
    assert.ok(right > 0.6, `half ${half}, ${queue} waiting: right ${Math.round(right * 100)}%`);
    if (process.env.SHOW) console.log(`half ${half}, ${queue} waiting: told ${told.length} of ${all.length}, right ${Math.round(right * 100)}%, for example ${JSON.stringify(told.slice(0, 3))}`);
  }
});
test('it says nothing rather than something vague', () => {
  assert.deepEqual(etas([5, 5], 2, 2, past(15, ENOUGH - 1), rnd), [null, null]); // too little to go by
  assert.deepEqual(etas([], 1, 2, past(15), rnd), [null]);
  assert.equal(etas([1], 1, 1, past(30), rnd)[0], null); // one driver: it could be anything
  for (const e of etas(Array(20).fill(10), 40, 20, past(15), rnd)) if (e) assert.ok(e[0] % 5 === 0 && e[1] % 5 === 0 && e[1] > e[0]);
});
test('nobody further back is told less than somebody in front, and fewer licences mean a longer wait', () => {
  const many = etas(Array(20).fill(12), 30, 20, past(15), rnd), few = etas(Array(20).fill(12), 30, 10, past(15), rnd);
  many.reduce((was, e) => (e && was && assert.ok(e[1] >= was[1]), e || was));
  assert.ok(few[19]![0] > many[19]![1]);
});
