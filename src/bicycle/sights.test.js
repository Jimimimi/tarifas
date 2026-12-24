import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { Nav } from '../game/nav.js';
import { apply } from './plan.js';
import { SIGHTS, Ways } from './sights.js';

let nav, ways;
before(() => {
  nav = apply(new Nav().read(JSON.parse(readFileSync(new URL('../../public/map/graph.json', import.meta.url), 'utf8')), null));
  ways = SIGHTS.map((S) => new Ways(nav, S.at));
});

test('from every sight there is a way to every other one, without a gap and without cars', () => {
  ways.forEach((W, i) => ways.forEach((V, j) => {
    if (i === j) return;
    const say = `${SIGHTS[i].el} to ${SIGHTS[j].el}`, r = V.from(W.goal.x, W.goal.z);
    assert.ok(r, say);
    const straight = Math.hypot(W.goal.x - V.goal.x, W.goal.z - V.goal.z), last = r.pts.at(-1);
    assert.ok(r.dist >= straight - 1 && r.dist < straight * 2.5 + 200, `${say}: ${r.dist} m, ${straight} m as birds fly`);
    assert.ok(Math.hypot(last[0] - V.goal.x, last[1] - V.goal.z) < 1, say);
    for (let k = 1; k < r.pts.length; k++) assert.ok(Math.hypot(r.pts[k][0] - r.pts[k - 1][0], r.pts[k][1] - r.pts[k - 1][1]) < 10.5, `${say}: a gap`);
    for (const [x, z] of r.pts) assert.ok(nav.nearest(x, z, 1, (e) => e.calm), `${say}: leaves the centre at ${x} ${z}`);
  }));
});
test('each way ends near its sight', () => ways.forEach((W, i) => {
  const [x, z] = SIGHTS[i].at, d = Math.hypot(W.goal.x - x, W.goal.z - z);
  assert.ok(d < 120, `${SIGHTS[i].el}: ${d} m off`);
}));
test('nobody is shown a way from outside', () => assert.equal(ways[0].from(2500, -2500), null));
