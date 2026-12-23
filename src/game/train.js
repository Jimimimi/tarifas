// The trains of line 1, as far as one can see them: they come out of the tunnel at one end of a station in the open, stop, and go away
// at the other. As with the lights and the tram, the time alone says where they are.
export const CAR = 17.2, CARS = 6; // metres from one coupling to the next
const EVERY = 270, SPEED = 14, SLOW = 0.85, GAIN = 0.75, DWELL = 24, COAST = 30; // s, m/s, m/s² down and up, s, metres before it brakes

/** Where the front of a train is along a station of that length, and how fast: null while there is none. at: which station along the line; way: 1 or -1. */
export function train(at, way, long, t) {
  const stop = long / 2 + (CAR * CARS) / 2, brake = SPEED / SLOW, first = COAST / SPEED;
  const u = (((t - at * 100 * way + (way < 0 ? 95 : 0)) % EVERY) + EVERY) % EVERY;
  if (u < first) return { s: stop - (SPEED * brake) / 2 - COAST + SPEED * u, v: SPEED };
  const w = u - first;
  if (w < brake) return { s: stop - (SLOW * (brake - w) ** 2) / 2, v: SLOW * (brake - w) };
  const g = w - brake - DWELL;
  if (g < 0) return { s: stop, v: 0 };
  const s = stop + (GAIN * g * g) / 2;
  return s - CAR * CARS > long + 5 ? null : { s, v: GAIN * g };
}
