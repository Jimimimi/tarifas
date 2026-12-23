// Which buildings of the map the driver takes for a church.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { churches } from '../../tools/churches.mjs';

const box = (x, z, half) => [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => ({ lon: x + a * half, lat: z + b * half }));
const list = (...all) => churches(new Map(all.map((e, i) => [i, { type: e.geometry ? 'way' : 'node', ...e }])), (p) => [p.lon, p.lat]).map((c) => c[3]);

test('churches and chapels count, other faiths and ruins do not', () => {
  assert.deepEqual(list(
    { geometry: box(0, 0, 12), tags: { building: 'church', religion: 'christian', name: 'Αγία Ειρήνη' } },
    { geometry: box(300, 0, 5), tags: { building: 'chapel', name: 'Άγιος Ελισσαίος' } },
    { geometry: box(600, 0, 14), tags: { building: 'yes', amenity: 'place_of_worship', religion: 'muslim', name: 'Τέμενος' } },
    { geometry: box(900, 0, 14), tags: { building: 'church', religion: 'christian', historic: 'ruins', name: 'Βασιλική' } },
    { geometry: box(1200, 0, 14), tags: { building: 'yes', amenity: 'place_of_worship', name: 'Αίθουσα' } },
    { lon: 1500, lat: 0, tags: { amenity: 'place_of_worship', religion: 'christian', name: 'Άγιος Νικόλαος' } },
  ), ['Αγία Ειρήνη', 'Άγιος Ελισσαίος', 'Άγιος Νικόλαος']);
});

test('the point on the map and the building round it are one church', () => {
  assert.deepEqual(list(
    { lon: 4, lat: 3, tags: { amenity: 'place_of_worship', religion: 'christian', name: 'Σημείο' } },
    { geometry: box(0, 0, 12), tags: { building: 'church', name: 'Κτίριο' } },
  ), ['Κτίριο']);
});
