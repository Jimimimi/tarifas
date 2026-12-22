/** The address of a file in public/: the map, the pictures, the voices. When the game is built each folder gets a version (next.config.ts), so that
    browsers can keep them for good. NEXT_PUBLIC_FILES can point to a copy of the three folders somewhere else. */
const versions = JSON.parse(process.env.FILE_VERSIONS || '{}');
export const file = (path) => {
  const v = versions[path.split('/')[0]];
  return `${process.env.NEXT_PUBLIC_FILES || ''}/${path}${v ? '?v=' + v : ''}`;
};
