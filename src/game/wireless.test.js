import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.location ??= new URL('http://localhost/'); // the line asks for it at once
const { default: Wireless } = await import('./wireless.js');

test('the passenger and the radio come back only when the last word on the wireless has been heard', async () => {
  const said = [], w = { on: true, mine: false, theirs: 7, speaker: { next: 10.05 }, g: { sound: { ctx: { currentTime: 10 }, wireless: (on) => said.push(on) } } }, hush = () => Wireless.prototype.hush.call(w);
  hush();
  w.theirs = null, hush();
  assert.deepEqual(said, [true]); // what they said is still on its way
  w.theirs = 8, hush(); // and somebody answers at once
  await new Promise((ok) => setTimeout(ok, 90));
  assert.deepEqual(said, [true, true]);
  w.theirs = null, hush();
  await new Promise((ok) => setTimeout(ok, 90));
  assert.deepEqual(said, [true, true, false]);
  w.mine = 1, hush(); // the driver's own turn as well
  w.mine = false, w.speaker = null, hush();
  w.theirs = 7, w.on = false, hush(); // the set is off: nothing to hear
  assert.deepEqual(said, [true, true, false, true, false, false]);
});
