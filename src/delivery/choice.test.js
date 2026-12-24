import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks?.({ load: (url, c, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, c)) });
const { way } = await import('./choice.js');

test('going over to the scooter and back keeps the rest of the address', () => {
  assert.equal(way('delivery', ''), '/?delivery');
  assert.equal(way('delivery', '?city=thessaloniki&touch'), '/?delivery&city=thessaloniki&touch');
  assert.equal(way('', '?delivery&city=thessaloniki'), '/?city=thessaloniki');
  assert.equal(way('', '?delivery'), '/');
});
test('there is only ever one of them in the address', () => assert.equal(way('bicycle', '?delivery&alone'), '/?bicycle&alone'));
test('a code or a payment is not handed in twice', () => assert.equal(way('delivery', '?pay=cs_1&code=AB'), '/?delivery'));
