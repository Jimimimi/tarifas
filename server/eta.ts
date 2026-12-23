// How long somebody in the queue will probably wait. We know how long everybody at the wheel has been driving, and how long past shifts were:
// the rest is played out a few hundred times. Those who get in from the queue stop again as well, so also the thirtieth in line gets an answer.
export type Eta = [from: number, to: number]; // minutes, in steps of 5. from is 0: in less than `to`

export const ENOUGH = 200; // past shifts, or we say nothing
const TRIES = 400, WORK = 80_000, STEP = 5; // with more than 200 in the queue there are fewer tries, so that it never takes longer
const SURE = 0.2; // this many of the tries end before the first number, and as many after the second
const WIDE = 2.5; // the second number is at most this many times the first, or it says nothing
const FEW = 20; // shifts longer than this one, to go by them

/** driving: minutes each one has been at it, those with an offer included. places: length of the queue. shifts: minutes, in any order. */
export function etas(driving: number[], places: number, licences: number, shifts: number[], chance = Math.random): (Eta | null)[] {
  if (shifts.length < ENOUGH || !driving.length) return Array(places).fill(null);
  const l = [...shifts].sort((a, b) => a - b), n = l.length, long = l.slice(Math.floor(n * 0.9)), tail = Math.max(1, long.reduce((s, m) => s + m - long[0], 0) / long.length);
  const after = (m: number) => {
    let a = 0, b = n;
    while (a < b) l[(a + b) >> 1] > m ? (b = (a + b) >> 1) : (a = ((a + b) >> 1) + 1);
    return a;
  };
  const from = driving.map(after), over = Math.max(0, driving.length - licences); // these stop without leaving a licence behind
  const tries = Math.min(TRIES, Math.ceil(WORK / places)), times = Array.from({ length: places }, () => new Float64Array(tries));
  for (let k = 0; k < tries; k++) {
    const ends = driving.map((m, i) => (n - from[i] >= FEW ? l[from[i] + Math.floor(chance() * (n - from[i]))] - m : -Math.log(1 - chance()) * tail));
    ends.sort((a, b) => a - b).splice(0, over);
    for (let p = 0; p < places; p++) {
      let first = 0;
      for (let i = 1; i < ends.length; i++) if (ends[i] < ends[first]) first = i;
      times[p][k] = ends[first];
      ends[first] += l[Math.floor(chance() * n)];
    }
  }
  return times.map((t) => (t.sort(), range(t[Math.floor(tries * SURE)], t[Math.floor(tries * (1 - SURE))])));
}
function range(a: number, b: number): Eta | null {
  const to = Math.max(STEP, Math.ceil(b / STEP) * STEP), from = Math.floor(a / STEP) * STEP;
  if (to <= 2 * STEP && from === 0) return [0, to];
  return from === 0 || b > WIDE * a ? null : [from, to];
}
/** Was it right? */
export const kept = ([from, to]: Eta, minutes: number) => minutes >= from && minutes <= to;
