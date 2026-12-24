// Who is driving right now, and where in the game's cities. Nothing here says where anybody really is.
import { sql } from 'drizzle-orm';
import { town } from '../tools/cities.mjs';
import type { Places } from './city';
import { rows } from './db';

/** n: in all the towns together. */
export type Live = { n: number; cabs: Places };

/** A shift reports every half minute; whoever has not for longer than that has left or is not touching anything. */
export async function live(): Promise<Live> {
  const l = await rows<{ x: number | null; z: number | null; town: string }>(sql`
    select distinct on (player_id) x, z, town from sessions where seen_at > now() - interval '75 seconds' order by player_id, seen_at desc`), cabs: Places = {};
  for (const { x, z, town: t } of l) if (x !== null && z !== null) (cabs[town(t)] ??= []).push([x, z]);
  return { n: l.length, cabs };
}

/** The front page keeps quiet about it below this many: an empty city is no invitation, and a single dot is somebody. */
const COMPANY = 3;
export async function company(): Promise<Live> {
  const l = await live();
  return l.n >= COMPANY ? l : { n: 0, cabs: {} };
}
