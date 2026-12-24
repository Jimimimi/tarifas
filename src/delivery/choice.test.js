import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks?.({ load: (url, c, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, c)) });
const { choice, way } = await import('./choice.js');

test('going over to the scooter and back keeps the rest of the address', () => {
  assert.equal(way(true, ''), '/?delivery');
  assert.equal(way(true, '?city=thessaloniki&touch'), '/?delivery&city=thessaloniki&touch');
  assert.equal(way(false, '?delivery&city=thessaloniki'), '/?city=thessaloniki');
  assert.equal(way(false, '?delivery'), '/');
});
test('a code or a payment is not handed in twice', () => assert.equal(way(true, '?pay=cs_1&code=AB'), '/?delivery'));
