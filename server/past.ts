// What the ETA learns from, and how good it was (server/eta.ts).
import { sql } from 'drizzle-orm';
import { waits } from '../db/schema';
import { db, rows } from '../lib/db';
import type { Eta } from './eta';

/** How long the shifts of the last thirty days were, in minutes. Those that may still go on are left out. */
export async function shifts() {
  const l = await rows<{ m: number }>(sql`
    select (extract(epoch from seen_at - started_at) / 60)::float as m from sessions
    where started_at > now() - interval '30 days' and seen_at < now() - interval '5 minutes' order by started_at desc limit 5000`);
  return l.map((r) => r.m);
}
/** Somebody's turn has come. */
export async function remember(place: number, [from, to]: Eta, minutes: number) {
  await (await db()).insert(waits).values({ place, from, to, minutes });
}
