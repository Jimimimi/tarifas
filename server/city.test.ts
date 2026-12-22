import assert from 'node:assert/strict';
import { test } from 'node:test';
import { City, FLAG, T, type ToPlayer } from './city';
import { SPAWNS, spawn } from './spawns';

/** A city with a clock we turn by hand. got: everything it told each player. */
function open(licences = 2, from = 0, ready = true) {
  let t = from;
  const got: Record<string, ToPlayer[]> = {}, hung: string[] = [];
  const city = new City({
    now: () => t, send: (id, m) => void (got[id] ??= []).push(m), close: (id) => void hung.push(id), chance: () => 0,
    seal: (what, id) => `${what}|${id}`, open: (k, id) => (k.endsWith(`|${id}`) ? k.slice(0, k.lastIndexOf('|')) : null),
  }, { licences, radio: false });
  const wait = (secs: number) => { for (let i = 0; i < secs; i++) (t += 1000), city.tick(); };
  if (ready) wait(T.grace / 1000);
  const last = <K extends ToPlayer['t']>(id: string, k: K) => got[id]?.findLast((m) => m.t === k) as Extract<ToPlayer, { t: K }> | undefined;
  return { city, got, hung, wait, last, state: (id: string) => city.people.get(id)?.state, drive: (...ids: string[]) => ids.forEach((id) => (city.join(id), city.take(id))), get t() { return t; } };
}

test('whoever comes to a full city waits, and gets the first licence that comes free', () => {
  const c = open();
  c.drive('a', 'b');
  c.city.join('c'), c.city.join('d');
  assert.deepEqual([c.last('c', 'wait'), c.last('d', 'wait')], [{ t: 'wait', place: 1, of: 2 }, { t: 'wait', place: 2, of: 2 }]);
  c.city.leave('a');
  assert.deepEqual(c.last('c', 'offer'), { t: 'offer', licence: 1, secs: 45, spawn: SPAWNS[0] }); // d wants it too
  assert.deepEqual(c.last('d', 'wait'), { t: 'wait', place: 1, of: 1 });
  c.city.take('c');
  assert.equal(c.last('c', 'seat')?.licence, 1);
});
test('an offer runs out only while somebody else waits', () => {
  const c = open(1);
  c.city.join('a');
  assert.equal(c.last('a', 'offer')?.secs, null);
  c.wait(200);
  assert.equal(c.state('a'), 'offer');
  c.city.join('b');
  assert.equal(c.last('a', 'offer')?.secs, 45); // the 45 seconds start now, not 200 seconds ago
  c.wait(44);
  assert.equal(c.state('a'), 'offer');
  c.wait(2);
  assert.deepEqual([c.last('a', 'out')?.why, c.state('b')], ['late', 'offer']);
  c.city.leave('b'), c.city.join('e');
  c.wait(301);
  assert.equal(c.last('e', 'out')?.why, 'late'); // not for ever either
});
test('nobody is put out for having driven long, only for being away while others wait', () => {
  const c = open(1);
  c.drive('a');
  c.city.join('b');
  for (let i = 0; i < 6 * 60; i++) c.wait(60), c.city.alive('a'); // six hours
  assert.equal(c.state('a'), 'drive');
  c.wait(181);
  assert.equal(c.last('a', 'warn')?.secs, 30);
  c.city.alive('a');
  assert.equal(c.last('a', 'warn')?.secs, null);
  c.wait(181 + 31);
  assert.deepEqual([c.last('a', 'out')?.why, c.state('b')], ['idle', 'offer']);
});
test('with nobody waiting an idle driver stays, and a warning is taken back when the queue empties', () => {
  const c = open(1);
  c.drive('a');
  c.wait(3600);
  assert.equal(c.state('a'), 'drive');
  c.city.join('b'), c.wait(1);
  assert.equal(c.last('a', 'warn')?.secs, 30);
  c.city.leave('b'), c.wait(1);
  assert.equal(c.last('a', 'warn')?.secs, null);
});
test('a lost connection keeps its place for a minute', () => {
  const c = open(1);
  c.drive('a');
  c.city.at('a', [80, 45, 1, 3, 0, c.t]);
  c.city.join('b'), c.city.join('c');
  c.city.lost('a'), c.wait(50);
  assert.deepEqual(c.city.cabs(), []); // the others do not see it meanwhile
  c.city.join('a');
  assert.deepEqual(c.last('a', 'back'), { t: 'back', licence: 1, at: [80, 45, 1, 3, 0] });
  c.city.lost('b'), c.city.leave('a');
  assert.equal(c.state('c'), 'offer'); // nobody can be offered anything on a dead line
  c.city.join('b');
  assert.equal(c.last('b', 'wait')?.place, 1);
  c.city.lost('c'), c.wait(62);
  assert.equal(c.state('b'), 'offer');
});
test('a restart loses nobody and lets nobody past the queue', () => {
  const c = open();
  c.drive('a', 'b');
  c.wait(5), c.city.join('c'), c.wait(5), c.city.join('d'), c.wait(100);
  const tickets = Object.fromEntries(['a', 'b', 'c', 'd'].map((id) => [id, c.last(id, 'ticket')!.ticket]));
  const n = open(2, c.t + 4000, false);
  n.city.join('new');
  n.wait(3);
  n.city.join('d', tickets.d), n.city.join('b', tickets.b), n.city.join('c', tickets.c), n.city.join('a', tickets.a);
  assert.deepEqual([n.last('a', 'back')?.licence, n.last('b', 'back')?.licence], [1, 2]);
  assert.deepEqual(['c', 'd', 'new'].map((id) => n.last(id, 'wait')?.place), [1, 2, 3]);
  n.wait(30);
  assert.deepEqual(n.city.counts, { licences: 2, driving: 2, offered: 0, waiting: 3 });
});
test('an offer that nobody has answered yet survives a restart as well', () => {
  const c = open(1);
  c.city.join('a'), c.city.join('b'), c.wait(1);
  const n = open(1, c.t + 2000, false);
  n.city.join('b', c.last('b', 'ticket')!.ticket), n.city.join('a', c.last('a', 'ticket')!.ticket);
  assert.deepEqual([n.last('a', 'offer'), n.last('b', 'wait')?.place], [{ t: 'offer', licence: 1, secs: 45, spawn: SPAWNS[0] }, 1]);
  n.city.take('a');
  assert.equal(n.last('a', 'seat')?.licence, 1);
});
test('a ticket is worth nothing later, for somebody else, or in the life of the server that gave it', () => {
  const c = open(1);
  c.drive('a'), c.wait(70);
  const k = c.last('a', 'ticket')!.ticket;
  const late = open(1, c.t + 1000);
  late.city.join('z'), late.city.join('a', k);
  assert.equal(late.state('a'), 'wait');
  const other = open(1, c.t + 1000, false);
  other.city.join('thief', k);
  assert.equal(other.state('thief'), 'wait');
  const old = open(1, c.t + T.ticket + 60_000, false);
  old.city.join('a', k);
  assert.equal(old.state('a'), 'wait');
});
test('fewer licences throw nobody out', () => {
  const c = open(3);
  c.drive('a', 'b', 'c');
  c.city.join('d');
  c.city.change({ licences: 1, radio: false });
  c.city.leave('a'), c.city.leave('b');
  assert.deepEqual(c.city.counts, { licences: 1, driving: 1, offered: 0, waiting: 1 });
  c.city.leave('c');
  assert.equal(c.state('d'), 'offer');
});
test('when the conversations of the day are used up nobody new gets in and nobody is put out', () => {
  const c = open();
  c.drive('a');
  c.city.change(c.city.settings, true);
  c.city.join('b');
  assert.deepEqual(c.last('b', 'wait'), { t: 'wait', place: 1, of: 1, shut: true });
  c.wait(1000);
  assert.equal(c.state('a'), 'drive');
  c.city.change(c.city.settings, false);
  assert.equal(c.state('b'), 'offer');
});
test('friends, and those with keys of their own, get in also when the conversations are used up', () => {
  const c = open(1);
  c.city.change(c.city.settings, true);
  c.city.join('a'), c.city.join('friend', undefined, true);
  assert.deepEqual([c.state('a'), c.state('friend'), c.last('friend', 'offer')?.secs], ['wait', 'offer', null]); // the one who waits cannot take it anyway
  c.city.take('friend'), c.wait(1000);
  assert.equal(c.state('friend'), 'drive');
  c.city.join('other', undefined, true), c.wait(1);
  assert.equal(c.last('friend', 'warn')?.secs, 30);
  assert.equal(c.last('other', 'wait')?.shut, undefined);
});
test('while the radio is off nothing that is sent mentions it', () => {
  const c = open();
  c.drive('a', 'b'), c.city.join('c'), c.wait(100), c.city.leave('a');
  assert.ok(!/radio|air|talk/i.test(JSON.stringify(c.got)));
  c.city.change({ licences: 2, radio: true });
  assert.deepEqual(c.last('b', 'set'), { t: 'set', licences: 2, radio: true });
});
test('impossible jumps are not passed on, but a cab may be put back on the road', () => {
  const c = open();
  c.drive('a');
  const at = () => c.city.cabs()[0].slice(1, 3);
  c.city.at('a', [80, 45, 0, 3, 255, c.t]);
  assert.deepEqual(c.city.cabs()[0], [1, 80, 45, 0, 3, 127, 0]); // the page cannot say it is a ghost
  c.city.at('a', [900, 900, 0, 0, 0, c.t]);
  assert.deepEqual(at(), [80, 45]);
  for (let i = 0; i < 9; i++) c.city.at('a', [900, 900, 0, 0, 0, c.t]);
  assert.deepEqual(at(), [900, 900]);
  for (const bad of [null, [1, 2], [NaN, 0, 0, 0, 0, 0], ['1', 2, 3, 4, 5, 6], [1e9, 0, 0, 0, 0, 0]]) c.city.at('a', bad);
  assert.deepEqual(at(), [900, 900]);
  c.wait(4);
  assert.equal(c.city.cabs()[0][5] & FLAG.idle, FLAG.idle);
});
test('a place comes with its age, whatever the page says about the time', () => {
  const c = open(), age = (when: number) => (c.city.at('a', [80, 45, 0, 0, 0, when]), c.city.cabs()[0][6]);
  c.drive('a');
  assert.deepEqual([age(c.t - 70), age(c.t + 5000), age(c.t - 60_000), age(0)], [70, 0, 1000, 1000]);
});
test('two who are offered a cab at the same time do not start on top of each other', () => {
  const c = open(3);
  c.city.join('a'), c.city.join('b');
  assert.notDeepEqual(c.last('a', 'offer')?.spawn, c.last('b', 'offer')?.spawn);
  c.city.take('a'), c.city.join('d');
  assert.equal(new Set(['a', 'b', 'd'].map((id) => c.last(id, 'offer')?.spawn[0])).size, 3); // a has not said yet where it is
});
test('a new driver starts near somebody, but not on top of anybody', () => {
  assert.equal(spawn([[80, 45]])[0], 'Ζάππειο'); // Syntagma itself is taken
  assert.equal(spawn([], () => 0.999)[0], 'Μουσείο Ακρόπολης');
  assert.ok(spawn(SPAWNS.map(([, x, z]) => [x, z])));
});
test('a whole evening: never too many, never two with the same licence, first come first served', () => {
  const c = open(20);
  let n = 0, seed = 7;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, asked: string[] = [], came: string[] = [], until = new Map<string, number>();
  for (let s = 0; s < 6 * 3600; s++) {
    if (rnd() < 1 / 40) { const id = `p${n++}`; asked.push(id), c.city.join(id); }
    for (const p of [...c.city.people.values()]) {
      if (p.state === 'offer') c.city.take(p.id), came.push(p.id), until.set(p.id, s + 300 + rnd() * 2400);
      else if (p.state === 'drive') s > until.get(p.id)! ? c.city.leave(p.id) : s % 60 || c.city.alive(p.id);
    }
    c.wait(1);
    const held = [...c.city.people.values()].filter((p) => p.state !== 'wait').map((p) => p.licence);
    assert.ok(held.length <= 20 && new Set(held).size === held.length && held.every((l) => l >= 1 && l <= 20));
  }
  assert.ok(came.length > 100 && c.city.counts.waiting > 0);
  assert.deepEqual(came, asked.slice(0, came.length));
});
test('an admin sees who drives and can take a licence away, which goes to the next one', () => {
  const c = open(2), since = c.t;
  c.drive('a', 'b');
  c.city.join('d');
  c.wait(60), c.city.alive('b'), c.wait(121), c.city.lost('b');
  assert.deepEqual(c.city.drivers, [{ id: 'a', licence: 1, since, idle: true, away: false }, { id: 'b', licence: 2, since, idle: false, away: true }]);
  c.city.out('a', 'admin');
  assert.deepEqual([c.last('a', 'out')?.why, c.last('d', 'offer')?.licence, c.city.drivers.length], ['admin', 1, 1]);
  c.city.out('nobody', 'admin'); // gone already
  assert.equal(c.city.drivers.length, 1);
});
test('the queue is told how long it will take, and afterwards we know whether it was true', () => {
  const c = open(1), waited: unknown[] = [];
  (c.city as unknown as { io: { waited: unknown } }).io.waited = (...a: unknown[]) => waited.push(a);
  c.drive('a');
  c.city.join('b');
  assert.equal(c.last('b', 'wait')?.eta, undefined); // no past shifts to go by
  c.city.leave('b');
  c.city.shifts = Array.from({ length: 300 }, () => 8);
  c.city.join('b');
  assert.deepEqual(c.last('b', 'wait')?.eta, [5, 10]);
  for (let i = 0; i < 7; i++) c.wait(60), c.city.alive('a');
  assert.deepEqual(c.last('b', 'wait')?.eta, [0, 5]);
  c.city.leave('a');
  assert.deepEqual(waited, [[1, [5, 10], 7]]);
  c.city.take('b'), c.city.leave('b'), c.city.join('e');
  assert.equal(waited.length, 1); // walked straight in
});
