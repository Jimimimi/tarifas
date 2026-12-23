import type { MetadataRoute } from 'next';
import { sells } from '@/lib/pay';
import { SITE } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE }, { url: `${SITE}/aporrito` }, ...(sells() ? [{ url: `${SITE}/oroi` }] : [])];
}
