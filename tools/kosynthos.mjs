// The Kosynthos, which comes out of its gorge above the old town of Xanthi and runs round it to the east. The map data has only its line.
// The bed is dug into the ground here (tools/towns.mjs), and src/world/xanthi.js lays stones and water in it.
export const RIVER = [[-558, -2127], [-596, -2064], [-636, -1942], [-613, -1850], [-555, -1787], [-468, -1712], [-368, -1619], [-268, -1522], [-207, -1494], [-136, -1472], [-63, -1403], [-26, -1334], [-15, -1236], [33, -1166], [78, -1166], [109, -1207], [151, -1258], [172, -1279], [206, -1273], [222, -1240], [184, -1187], [153, -1133], [139, -1089], [139, -1026], [149, -961], [177, -835], [195, -677], [203, -602], [227, -523], [280, -461], [346, -414], [396, -384], [487, -337], [627, -279], [802, -231], [948, -195], [1136, -123], [1322, -28], [1487, 50], [1645, 146], [1791, 238], [1915, 341], [1995, 412], [2115, 540], [2345, 690], [2462, 817], [2661, 967], [2598, 1132], [2670, 1232], [2719, 1321], [2786, 1404], [2837, 1447]];
/** Where a road or the railway goes over it: x, z, and how far from there the ground stays up. The road lies on the ground, so there is a dam under it, and arches where the water goes in and comes out. */
export const BRIDGES = [[658, -271, 12], [241, -507, 12], [858, -217, 8]];

/** The nearest point of the river: [metres away, metres from its source, which way it runs there: x, z]. */
export function river(x, z) {
  let best = [1e9, 0, 0, 0], run = 0;
  for (let k = 1; k < RIVER.length; k++) {
    const [ax, az] = RIVER[k - 1], dx = RIVER[k][0] - ax, dz = RIVER[k][1] - az, l = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (l * l))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best[0]) best = [d, run + l * t, dx / l, dz / l];
    run += l;
  }
  return best;
}

// How high its bed lies in the gorge: [which point of the line, metres above the sea]. The height data has treetops and slopes there instead.
const FALL = [[0, 142], [5, 132], [9, 127], [10, 125], [12, 112], [14, 108], [19, 103], [23, 99], [25, 94], [26, 89], [27, 84], [28, 79.5], [29, 75.5]];
const RUNS = FALL.map(([k]) => RIVER.slice(1, k + 1).reduce((s, p, i) => s + Math.hypot(p[0] - RIVER[i][0], p[1] - RIVER[i][1]), 0));
/** The height of the bed so many metres down the river, or nothing where the data has it right. */
export function bed(run) {
  const k = RUNS.findIndex((r) => r > run);
  if (k > 0) return FALL[k - 1][1] + ((FALL[k][1] - FALL[k - 1][1]) * (run - RUNS[k - 1])) / (RUNS[k] - RUNS[k - 1]);
}
