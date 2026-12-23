import test from 'node:test';
import assert from 'node:assert/strict';
import { COIN, lasts, may, mouth, SAY, SONGS, sung } from './carols.js';

test('a song takes ten to fifteen seconds and stays where children can sing it', () => {
  for (const [name, s] of Object.entries(SONGS)) {
    const l = sung(s);
    assert.ok(lasts(s) > 10 && lasts(s) < 15, name + ' ' + lasts(s));
    for (const { s: word, d, f } of l) assert.ok(d > 0.15 && f.every(([, hz]) => hz > 250 && hz < 700), word);
    for (let i = 1; i < l.length; i++) assert.ok(l[i].t >= l[i - 1].t + l[i - 1].d - 1e-9, name + ': ' + l[i].s);
    // the second line of the words begins with a syllable, and it is the right one
    const at = l.find((n) => Math.abs(n.t - s.words[1][0] * s.quaver) < 1e-6);
    assert.ok(at, name + ': no syllable where the second line begins');
    assert.equal(at.s[0].toLowerCase(), s.words[1][1][0].toLowerCase(), name);
  }
});

test('every syllable opens the mouth for its own vowel', () => {
  assert.equal(mouth('μέ').vowel, 'e'), assert.equal(mouth('Χρι').vowel, 'i'), assert.equal(mouth('μου').vowel, 'u'), assert.equal(mouth('ναι').vowel, 'e'), assert.equal(mouth('θεί').vowel, 'i');
  assert.equal(mouth('σμός').vowel, 'o'), assert.equal(mouth('σμός').hiss, 1), assert.equal(mouth('τα').hiss, 0.5), assert.equal(mouth('λή').hiss, 0);
  for (const s of Object.values(SONGS)) for (const n of sung(s)) assert.ok(mouth(n.s).vowel, n.s);
});

const calm = { carol: 'birth', hour: 12, rain: 0, still: 4, since: 1e9, shift: 500, done: 2, learning: false, busy: false, state: 'free', ride: 0, left: 1e9, hailer: 1e9 };
test('children come only when nothing else is going on', () => {
  assert.equal(may(calm), '');
  assert.equal(may({ ...calm, state: 'ride', ride: 60, left: 900 }), '');
  for (const no of [{ carol: null }, { hour: 7 }, { hour: 21 }, { rain: 0.6 }, { since: 419 }, { shift: 30 }, { done: 0 }, { learning: true }, { still: 1 }, { busy: true }, { hailer: 20 }, { state: 'boarding' }, { state: 'paying' }, { state: 'leaving' }, { state: 'ride', ride: 5, left: 900 }, { state: 'ride', ride: 60, left: 100 }])
    assert.notEqual(may({ ...calm, ...no }), '', JSON.stringify(no));
});

test('what they say is short, and a coin is a coin', () => {
  for (const l of Object.values(SAY).flat()) assert.ok(l.length < 52, l);
  assert.equal(COIN, 1);
});
