import type { Metadata, Viewport } from 'next';
import '../../src/ui/style.css';

export const metadata: Metadata = {
  title: 'Ταρίφας',
  description: 'Οδηγείτε ταξί στην αληθινή Αθήνα, χωρίς GPS, και λέτε ιστορίες στους πελάτες.',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Ταρίφας' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover', themeColor: '#0d1016' };

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el">
      <body>{children}</body>
    </html>
  );
}
