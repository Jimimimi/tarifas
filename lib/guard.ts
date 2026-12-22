// Who is asking, and how much they may still ask for. Every conversation costs money, so nothing here is open to the world.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { usage } from '../db/schema';
import { db, rows } from './db';
import { key, secret } from './keys';

export const today = sql`(now() at time zone 'Europe/Athens')::date`;

export const sign = (what: string) => createHmac('sha256', secret()).update(what).digest('base64url');
/** «value.signature», if we signed it ourselves. */
export function signed(cookie: string | undefined, purpose: string) {
  if (!cookie || !secret()) return null;
  const i = cookie.lastIndexOf('.'), value = cookie.slice(0, i), a = Buffer.from(cookie.slice(i + 1)), b = Buffer.from(sign(purpose + value));
  return i > 0 && a.length === b.length && timingSafeEqual(a, b) ? value : null;
}
export const seal = (value: string, purpose: string) => `${value}.${sign(purpose + value)}`;

export const PLAYER = 'tarifas';
export const cookie = { httpOnly: true, secure: !!process.env.VERCEL, sameSite: 'lax', path: '/' } as const;

/** Only our own pages may ask. Browsers send one of these two headers and scripts cannot change them. */
export function ours(req: Request) {
  const site = req.headers.get('sec-fetch-site'), origin = req.headers.get('origin');
  if (site) return site === 'same-origin';
  return !!origin && URL.canParse(origin) && new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host'));
}
/** An address nobody can read back: it changes every day and is dropped after two. */
export function where(headers: Headers) {
  const ip = (headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  return sign('ip' + new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Athens' }) + ip).slice(0, 16);
}

/** Adds to today's counts. */
export async function count(entries: Record<string, number>) {
  const values = Object.entries(entries).filter(([, n]) => n > 0).map(([k, n]) => ({ day: today as never, key: k, n: Math.round(n) }));
  if (values.length) await (await db()).insert(usage).values(values).onConflictDoUpdate({ target: [usage.day, usage.key], set: { n: sql`${usage.n} + excluded.n` } });
}

// per day: one player, one address (a family, a café), everybody together
export const EVERYBODY = () => {
  const n = key('DAILY_ANSWERS').trim();
  return n && +n >= 0 ? +n : 3000; // 0 closes the conversations
};
const LIMITS = {
  turn: [150, 450, 1], ear: [250, 750, 2], speak: [150, 450, 1.5], judge: [100, 300, 1], ride: [400, 1200, 10],
} as const;
export type Kind = keyof typeof LIMITS;

/** Counts one more, and says who has had enough: this player, or everybody. What is refused is not counted, or one player could use up everybody's day. */
export async function limited(kind: Kind, player: string, headers: Headers): Promise<'you' | 'all' | null> {
  const [one, address, share] = LIMITS[kind], all = Math.ceil(share * EVERYBODY());
  const add = (k: string, max: number, after = sql`true`) => sql`insert into usage (day, key, n) select ${today}, ${k}, 1 where ${max}::int > 0 and ${after} on conflict (day, key) do update set n = usage.n + 1 where usage.n < ${max}::int returning 1`;
  const [r] = await rows<{ you: number; all: number }>(sql`
    with a as (${add(`player:${player}:${kind}`, one)}), b as (${add(`ip:${where(headers)}:${kind}`, address, sql`exists (select from a)`)}), c as (${add(`all:${kind}`, all, sql`exists (select from b)`)})
    select (select count(*) from b)::int as you, (select count(*) from c)::int as all`);
  return !r.you ? 'you' : !r.all ? 'all' : null;
}
/** Whether everybody together has used up the day, without counting. */
export async function full() {
  const [r] = await rows<{ n: number }>(sql`select n from usage where day = ${today} and key = 'all:turn'`);
  return (r?.n || 0) >= EVERYBODY();
}
/** Too much from one address in a day to be people: shifts, and letters of notes. */
const CROWD = { start: 300, log: 8e6 };
export async function crowded(headers: Headers, what: keyof typeof CROWD = 'start', n = 1) {
  const [r] = await rows<{ n: number }>(sql`insert into usage (day, key, n) values (${today}, ${`ip:${where(headers)}:${what}`}, ${n}) on conflict (day, key) do update set n = usage.n + excluded.n returning n`);
  return r.n > CROWD[what];
}
/** Drops what was only counted for the limits. */
export const sweep = () => rows(sql`delete from usage where day < ${today} - 2 and (key like 'player:%' or key like 'ip:%' or key like 'login:%')`).then(() => {}, () => {});
