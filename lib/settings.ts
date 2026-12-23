// What an admin can change while the city runs. Written by /admin, read by the city server, which hears of every change at once.
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { settings } from '../db/schema';
import { db, rows } from './db';

export const MOST = 20; // licences there can ever be
export const EXTRA = 20; // more of them, with the numbers after those, for people who have paid to get in at once (lib/pay.ts)
const Settings = z.object({
  licences: z.number().int().min(1).max(MOST).catch(MOST),
  radio: z.number().catch(0), // when it was switched on, or 0: everybody is asked again after each time
  quiet: z.record(z.string(), z.number()).catch({}), // players an admin has taken off the air, and until when
});
export type Settings = z.infer<typeof Settings>;
export const DEFAULTS: Settings = Settings.parse({});

export async function settled(): Promise<Settings> {
  const l = await rows<{ key: string; value: unknown }>(sql`select key, value from settings`);
  return Settings.parse(Object.fromEntries(l.map((r) => [r.key, r.value])));
}
export async function settle(change: Partial<Settings>) {
  const d = await db();
  for (const [key, value] of Object.entries(change)) await d.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: sql`now()` } });
  await rows(sql`select pg_notify('city', '')`);
}
