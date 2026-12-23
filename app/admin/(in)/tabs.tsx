'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [['/admin', 'Στατιστικά'], ['/admin/city', 'Πόλη'], ['/admin/questions', 'Ερωτήσεις'], ['/admin/news', 'Επικαιρότητα'], ['/admin/stories', 'Ιστορίες'], ['/admin/codes', 'Κωδικοί'], ['/admin/ads', 'Διαφημίσεις']];

export function Tabs() {
  const at = usePathname();
  return <nav>{TABS.map(([to, name]) => <Link key={to} href={to} aria-current={at === to ? 'page' : undefined}>{name}</Link>)}</nav>;
}
