import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST, POSTERS, hang, quarter, shown } from './posters.js';

const OWN = POSTERS.map((p) => p.id), at = (on, n, side = 0, where = 0) => { const h = hang(on); return h.layers[shown(n, side, where, h)]; };
test('every advert gets its share of the panels, on either side, and no shelter shows the same one twice', () => {
  for (const on of [OWN, OWN.slice(3), [...OWN, 'a1'], [...OWN, 'a1', 'a2'], ['a1', 'a2', 'a3'], ['a1', 'a2']]) {
    const turns = on.filter((id) => id !== 'tzogo').sort();
    for (const side of [0, 1]) {
      const n = {};
      for (let s = 0; s < 917; s++) n[at(on, s, side)] = (n[at(on, s, side)] || 0) + 1;
      assert.deepEqual(Object.keys(n).sort(), turns);
      assert.ok(Math.max(...Object.values(n)) - Math.min(...Object.values(n)) <= 1);
    }
    for (let s = 0; s < 917; s++) assert.notEqual(at(on, s, 0), at(on, s, 1));
  }
});
test('Syntagma has the government and Exarchia their drink, for as long as they are on', () => {
  assert.deepEqual([quarter(76, 20, 0), quarter(60, -1000, 1), quarter(60, -600, 0), quarter(60, -600, 1), quarter(2000, 0, 0)], [1, 2, 2, 0, 0]);
  for (let s = 0; s < 40; s++) assert.deepEqual([at(OWN, s, 0, 1), at(OWN, s, 1, 2)], ['tzogo', 'exarchiada']);
  const without = OWN.filter((id) => id !== 'tzogo' && id !== 'exarchiada');
  for (const where of [1, 2]) assert.equal(new Set([...Array(40).keys()].map((s) => at(without, s, 0, where))).size, 10);
});
test('an empty panel, a single advert, and more of them than there is room for', () => {
  assert.deepEqual([at([], 5), at([], 5, 1), at([], 5, 0, 1), at([], 5, 1, 2)], ['', '', '', '']);
  assert.deepEqual([at(['tzogo'], 5), at(['tzogo'], 5, 1, 1), at(['a1'], 7, 1)], ['tzogo', 'tzogo', 'a1']);
  assert.equal(hang([...OWN, ...Array(30).keys()]).layers.length, MOST);
});
