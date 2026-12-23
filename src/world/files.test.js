import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, test } from 'node:test';

const asked = {};
const server = createServer((req, res) => {
  const path = req.url.split('?')[0].slice(1), n = (asked[path] = (asked[path] || 0) + 1);
  if (path === 'silent') return res.writeHead(200), void res.write('one'); // and never another word
  if (path === 'slow') {
    res.writeHead(200);
    for (let k = 0; k < 6; k++) setTimeout(() => (res.write('x'), k === 5 && res.end()), k * 60);
    return;
  }
  if (path === 'broken.json') return res.end(n === 1 ? '{"a":' : '{"a":1}');
  if (path === 'short.bin') return res.end(Buffer.from(n === 1 ? [1, 2] : [1, 2, 3, 4]));
  res.writeHead(404).end();
});
await new Promise((ok) => server.listen(0, ok));
process.env.NEXT_PUBLIC_FILES = `http://localhost:${server.address().port}`;
const { load, whole } = await import('../files.js'), at = (p) => `${process.env.NEXT_PUBLIC_FILES}/${p}`;
after(() => (server.closeAllConnections(), server.close()));

test('a connection that goes silent counts as broken', async () => {
  await assert.rejects(whole(at('silent'), {}, 150), /silent for 0.15 s/);
});
test('a slow one does not, as long as something comes', async () => {
  assert.equal(await (await whole(at('slow'), {}, 150)).text(), 'xxxxxx');
});
test('a file that is broken is asked for again', async () => {
  assert.deepEqual(await load('broken.json', 'json'), { a: 1 });
  assert.deepEqual([...(await load('short.bin', 'arrayBuffer', (b) => new Int16Array(b, 2, 1)))], [0x0403]);
  assert.equal(asked['short.bin'], 2);
});
test('after three tries it says which file and why', async () => {
  await assert.rejects(load('gone.bin'), /gone.bin: HTTP 404/);
  assert.equal(asked['gone.bin'], 3);
});
