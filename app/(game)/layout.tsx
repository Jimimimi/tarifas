import type { Metadata, Viewport } from 'next';
import { ABOUT, NAME, shared } from '@/lib/site';
import '../../src/ui/style.css';

export const metadata: Metadata = {
  ...shared('Ταρίφας: οδηγείτε ταξί σε Αθήνα, Θεσσαλονίκη και Λάρισα', ABOUT, '/'),
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: NAME },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover', themeColor: '#0d1016' };

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el">
      <body>{children}</body>
    </html>
  );
}
