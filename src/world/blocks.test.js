import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERWAR, age, erker, floors, ground, lived } from './blocks.js';

const storey = (b) => (b.height - ground(b.style)) / (b.levels - 1);

test('no storey is taller or lower than people build them, whatever the map says', () => {
  for (const style of [0, 1, 2, 5, 7]) for (let levels = 1; levels < 12; levels++) for (let height = 7; height < 45; height += 0.7) {
    const b = floors({ style, levels, height, seed: 1 });
    assert.ok(b.height === height && b.levels > 1 && storey(b) > 1.8 && storey(b) < 5.2, `${style} ${levels} ${height}: ${b.levels}`);
  }
  // what fits stays as it is
  const b = floors({ style: 0, levels: 6, height: 19.6, seed: 1 });
  assert.equal(b.levels, 6);
});

test('an old house as tall as a block of flats is one', () => {
  assert.equal(floors({ style: 1, levels: 2, height: 22, seed: 1 }).style, 0);
  assert.equal(floors({ style: 1, levels: 3, height: 11.5, seed: 1 }).style, 1);
});

test('blocks from before the war stand in their own quarters, and only they have bays over the pavement', () => {
  const share = (x, z) => { let n = 0; for (let seed = 0; seed < 4000; seed++) n += age({ style: 0, levels: 6, seed }, x, z) === INTERWAR; return n / 4000; };
  assert.ok(share(560, -2650) > 0.2);
  assert.ok(share(-2500, -4500) < 0.06);
  for (let seed = 0; seed < 300; seed++) for (let n = 1; n < 12; n++) {
    const e = erker({ age: INTERWAR, seed }, n);
    n < 3 ? assert.equal(e, null) : assert.ok(e[0] >= 0 && e[1] <= n && e[1] > e[0]);
    assert.equal(erker({ age: INTERWAR + 1, seed }, n), null);
  }
});

test('nobody lives behind a shop window, and few on a busy street', () => {
  let quiet = 0;
  for (let seed = 0; seed < 1000; seed++) {
    const b = { style: 0, levels: 5, seed };
    quiet += lived(b, 0, false);
    assert.ok(!lived(b, 0, true) && !lived(b, 3, false));
  }
  assert.ok(quiet > 650 && quiet < 830);
});
