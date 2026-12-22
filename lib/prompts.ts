import { and, eq } from 'drizzle-orm';
import { prompts } from '../db/schema';
import { db } from './db';

/** The questions in play, the way src/game/tales.js writes them. */
export async function playing() {
  const list = await (await db()).select().from(prompts).where(and(eq(prompts.status, 'on')));
  const as = (tourist: boolean) => list.filter((p) => p.tourist === tourist).map((p) => ({ id: p.id, el: p.el, en: p.en, ...(p.startEl && { go: [p.startEl, p.startEn] }), ...(p.moment !== 'any' && { when: p.moment }), ...(p.old && { old: true }) }));
  return { greek: as(false), tourist: as(true) };
}
