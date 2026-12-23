// What the ETA learns from, and how good it was (server/eta.ts).
import { sql } from 'drizzle-orm';
import { crowd, waits } from '../db/schema';
import { db, rows } from '../lib/db';
import type { Eta } from './eta';

/** How long the shifts of the last thirty days were, in minutes. Those that may still go on are left out. */
export async function shifts() {
  const l = await rows<{ m: number }>(sql`
    select (extract(epoch from seen_at - started_at) / 60)::float as m from sessions
    where started_at > now() - interval '30 days' and seen_at < now() - interval '5 minutes' order by started_at desc limit 5000`);
  return l.map((r) => r.m);
}
/** The payments whose money went back while they were still good (lib/pay.ts). */
export async function returned() {
  return (await rows<{ id: string }>(sql`select id from passes where refunded_at is not null and until > now()`)).map((r) => r.id);
}
/** Somebody's turn has come. */
export async function remember(place: number, [from, to]: Eta, minutes: number) {
  await (await db()).insert(waits).values({ place, from, to, minutes });
}
/** How many are here this minute. While one city takes over from another both may say so: the last word counts. */
export async function count(now: { free: number; paid: number; waiting: number }) {
  await (await db()).insert(crowd).values({ at: sql`date_trunc('minute', now())`, ...now }).onConflictDoUpdate({ target: crowd.at, set: now });
}
