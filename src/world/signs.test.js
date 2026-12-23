import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bayOf, lookOf, trade } from './signs.js';

test('the boards hang over the shops that the wall shader draws', () => {
  const glsl = fs.readFileSync(new URL('./materials.js', import.meta.url), 'utf8'), sum = (name) => glsl.match(new RegExp(`\\n\\s+${name} = (mod\\(.*100\\.);`))[1].replaceAll('c.x', 'k');
  const run = (name) => new Function('k', 'seed', 'mod', `return ${sum(name)}`), cell = run('cell'), bld = run('bld'), mod = (a, b) => a - b * Math.floor(a / b);
  const seen = new Set();
  for (let seed = 0; seed < 256; seed++) for (let k = 0; k < 9; k++) {
    // as in pickLayer, for a block of flats without a front door on this side
    const h = cell(k, seed, mod), want = bld(k, seed, mod) >= 0.76 ? '' : h < 0.34 ? 'w' : h < 0.54 ? 't' : h < 0.88 ? 's' : 'b';
    assert.equal(bayOf({ seed, style: 0, levels: 5 }, { n: 9, door: 0 }, k, true), want);
    seen.add(want);
  }
  assert.equal(seen.size, 5);
});

test('there is a trade for every sort of front, and never the same as next door', () => {
  for (const on of 'wtsb') for (let s = 0; s < 200; s++) {
    const r = (k) => ((s * 37 + k * 61) % 101) / 101, a = trade(on, r, []), b = trade(on, r, [a.t]);
    assert.ok(a.word && a.col && lookOf(a, r) >= 0);
    assert.notEqual(a.t, b.t);
  }
});
