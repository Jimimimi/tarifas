import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CITIES } from '../../tools/cities.mjs';
import { choice } from './cities.js';

const shown = (html) => [...html.matchAll(/data-city="([^"]+)" aria-pressed="(true|false)"/g)].map(([, id, on]) => [id, on === 'true']);

test('the menu has every city of the game, and marks the one that runs', () => {
  const all = shown(choice(CITIES, CITIES.thessaloniki));
  assert.deepEqual(all.map(([id]) => id).sort(), Object.keys(CITIES).sort());
  assert.deepEqual(all.filter(([, on]) => on), [['thessaloniki', true]]);
});
test('they are in alphabetical order, whatever the order of the list', () => {
  const list = Object.fromEntries(['Χανιά', 'Άρτα', 'Βόλος', 'Αθήνα'].map((el, i) => [`c${i}`, { id: `c${i}`, el }]));
  assert.deepEqual(shown(choice(list, list.c0)).map(([id]) => list[id].el), ['Αθήνα', 'Άρτα', 'Βόλος', 'Χανιά']);
});
test('every city has its small map for the menu', () => {
  for (const { id } of Object.values(CITIES)) assert.ok(existsSync(new URL(`../../public/icons/${id}.svg`, import.meta.url)), `CITY=${id} node tools/small-map.mjs`);
});
test('no two cities have the same first group of traffic lights', () => {
  const first = Object.values(CITIES).map((c) => c.lights);
  assert.equal(new Set(first).size, first.length);
});
