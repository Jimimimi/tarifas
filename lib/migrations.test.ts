import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const LAST = '0008'; // the ones up to here are from before there were two versions online at a time
const BREAKS = [/\bdrop\s+(table|column|type|view|default|constraint)\b/i, /\brename\b/i, /\bset\s+data\s+type\b/i, /\bset\s+not\s+null\b/i, /\badd\s+column\b(?=[^;]*\bnot\s+null\b)(?![^;]*\bdefault\b)/i, /\btruncate\b/i];
const breaks = (text: string) => BREAKS.some((b) => b.test(text.replace(/^--(?!> ).*$/gm, '')));

test('the version before can live with every change of the database: it still runs while the new one starts, and `up.sh back` leads to it', () => {
  for (const f of readdirSync('db/migrations').filter((f) => f.endsWith('.sql') && f.slice(0, 4) > LAST)) {
    const text = readFileSync(`db/migrations/${f}`, 'utf8');
    // what nobody has used since the last deploy may go. Say so in the file: -- unused since: <commit>
    assert.ok(!breaks(text) || /^-- unused since: \w{7}/m.test(text), `${f} takes something away that the version before may use: see «Zero downtime» in docs/multiplayer.md`);
  }
});
test('and it can tell', () => {
  for (const t of ['DROP TABLE "a";', 'ALTER TABLE "a" DROP COLUMN "b";', 'ALTER TABLE "a" RENAME COLUMN "b" TO "c";', 'ALTER TABLE "a" ALTER COLUMN "b" SET DATA TYPE text;', 'ALTER TABLE "a" ALTER COLUMN "b" SET NOT NULL;', 'ALTER TABLE "a" ADD COLUMN "b" text NOT NULL;'])
    assert.ok(breaks(t), t);
  for (const t of ['ALTER TABLE "a" ADD COLUMN "b" text;', 'ALTER TABLE "a" ADD COLUMN "b" text DEFAULT \'\' NOT NULL;', 'CREATE TABLE "a" ("b" text NOT NULL);', '-- drop table a\nCREATE INDEX "i" ON "a" ("b");'])
    assert.ok(!breaks(t), t);
});
