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
test('the bicycle is in Athens, whatever was chosen for the cab', async () => {
  const in_ = async (search) => {
    Object.assign(globalThis, { document: {}, location: { search }, localStorage: { getItem: () => 'thessaloniki' } });
    try {
      return (await import('../../tools/cities.mjs?' + search.slice(1))).CITY.id;
    } finally {
      for (const k of ['document', 'location', 'localStorage']) delete globalThis[k];
    }
  };
  assert.equal(await in_('?delivery'), 'thessaloniki');
  assert.equal(await in_('?bicycle'), 'athens');
  assert.equal(await in_('?bicycle&city=thessaloniki'), 'athens');
});
