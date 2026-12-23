import { and, eq, ne } from 'drizzle-orm';
import { prompts } from '../db/schema';
import { db } from './db';
import { latest } from './news';

/** The questions in play, the way src/game/tales.js writes them, and those about today's news. */
export async function playing() {
  const list = await (await db()).select().from(prompts).where(and(eq(prompts.status, 'on'), ne(prompts.source, 'news')));
  const as = (l: typeof list) => l.map((p) => ({ id: p.id, el: p.el, en: p.en, ...(p.startEl && { go: [p.startEl, p.startEn] }), ...(p.moment !== 'any' && { when: p.moment }), ...(p.old && { old: true }) }));
  return { greek: as(list.filter((p) => !p.tourist)), tourist: as(list.filter((p) => p.tourist)), news: as((await latest()).filter((p) => p.status === 'on')) };
}
