// What the web asks of the city server (server/index.ts), for /admin. The city believes a request that is signed and a few seconds old at most.
import { seal } from './guard';

export type Driver = { id: string; licence: number; since: number; idle: boolean; away: boolean; paid: boolean; radio: boolean; quiet: boolean };
export type State = { licences: number; offered: number; waiting: number; drivers: Driver[] };
export const WEB = 'web to city ', FRESH = 15_000;
const CITY = process.env.CITY_URL || 'http://localhost:5181';

export const stamp = () => seal(String(Date.now() + FRESH), WEB);
const ask = (path: string, init: RequestInit = {}) => fetch(CITY + path, { ...init, cache: 'no-store', headers: { authorization: stamp() }, signal: AbortSignal.timeout(3000) });

/** Null when the city does not answer. */
export async function state(): Promise<State | null> {
  try {
    const r = await ask('/city/drivers');
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
/** Somebody wants to pay to be in at once: whether there is room, which is kept for them for ten minutes. Null when the city does not answer. */
export async function reserve(id: string): Promise<boolean | null> {
  try {
    const r = await ask('/city/till', { method: 'POST', body: JSON.stringify({ id }) });
    return r.ok ? (await r.json()).room : null;
  } catch {
    return null;
  }
}
/** Takes somebody's licence away. They may queue again. */
export async function putOut(id: string) {
  const r = await ask('/city/out', { method: 'POST', body: JSON.stringify({ id }) });
  if (!r.ok) throw new Error(`city: ${r.status}`);
}
export type Headcount = { free: number; paid: number; licences: number; waiting: number; offered: number };
/** How many are in the city right now. Null when it does not answer. */
export async function headcount(): Promise<Headcount | null> {
  const s = await state();
  if (!s) return null;
  const paid = s.drivers.filter((d) => d.paid).length;
  return { free: s.drivers.length - paid, paid, licences: s.licences, waiting: s.waiting, offered: s.offered };
}
