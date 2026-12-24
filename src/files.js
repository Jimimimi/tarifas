import { CITY } from '../tools/cities.mjs';

/** The address of a file in public/: the map, the pictures, the voices. When the game is built each folder gets a version (next.config.ts), so that
    browsers can keep them for good. NEXT_PUBLIC_FILES can point to a copy of the three folders somewhere else.
    map/... is the map of the city one plays in. */
const versions = JSON.parse(process.env.FILE_VERSIONS || '{}');
export const file = (path) => {
  if (path.startsWith('map/')) path = CITY.map + path.slice(3);
  const v = versions[path.split('/')[0]];
  return `${process.env.NEXT_PUBLIC_FILES || ''}/${path}${v ? '?v=' + v : ''}`;
};

/** All of what is at an address. A connection can also go silent without breaking, and fetch would wait for ever: after so many ms without a byte we give up. */
export async function whole(url, how = {}, silence = 15e3) {
  const stop = new AbortController(), parts = [];
  let t;
  const wait = () => (clearTimeout(t), (t = setTimeout(() => stop.abort(), silence)));
  try {
    wait();
    const r = await fetch(url, { ...how, signal: stop.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    for (const from = r.body.getReader(); ; ) {
      const { done, value } = await from.read();
      if (done) return new Blob(parts, { type: r.headers.get('content-type') || '' });
      parts.push(value), wait();
    }
  } catch (e) {
    throw stop.signal.aborted ? new Error(`silent for ${silence / 1000} s`) : e;
  } finally {
    clearTimeout(t);
  }
}

const AS = { blob: (b) => b, arrayBuffer: (b) => b.arrayBuffer(), json: async (b) => JSON.parse(await b.text()) };
/** One of those files, read. A connection that breaks for a moment is no reason to wait for ever: three tries, further apart each time. as: arrayBuffer, json or blob.
    open: makes something of it. If it cannot, the file is broken, and the browser may have kept it like that: after the first try we go past what it has kept. */
export async function load(path, as = 'arrayBuffer', open = (v) => v) {
  for (let k = 0; ; k++) {
    try {
      return await open(await AS[as](await whole(file(path), k ? { cache: 'reload' } : {})));
    } catch (e) {
      if (k === 2) throw new Error(`${path}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 700 * 3 ** k));
    }
  }
}
