/** The address of a file in public/: the map, the pictures, the voices. When the game is built each folder gets a version (next.config.ts), so that
    browsers can keep them for good. NEXT_PUBLIC_FILES can point to a copy of the three folders somewhere else. */
const versions = JSON.parse(process.env.FILE_VERSIONS || '{}');
export const file = (path) => {
  const v = versions[path.split('/')[0]];
  return `${process.env.NEXT_PUBLIC_FILES || ''}/${path}${v ? '?v=' + v : ''}`;
};

/** One of those files, read. A connection that breaks for a moment is no reason to wait for ever: three tries, further apart each time. as: arrayBuffer, json or blob. */
export async function load(path, as = 'arrayBuffer') {
  for (let k = 0; ; k++) {
    try {
      const r = await fetch(file(path));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r[as]();
    } catch (e) {
      if (k === 2) throw new Error(`${path}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 700 * 3 ** k));
    }
  }
}
