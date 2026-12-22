import type { Metadata } from 'next';

/** Where the game lives. On Vercel this is its own domain, once it has one. */
export const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:5180';
export const NAME = 'Ταρίφας';
export const ABOUT = 'Οδηγείτε ταξί στην αληθινή Αθήνα, χωρίς GPS. Οι πελάτες διψάνε για τη γνώση σας: όσο πιο τρελή η ιστορία, τόσο μεγαλύτερο το τιπ.';

const PICTURE = { url: '/icons/share.jpg', width: 1200, height: 630, alt: 'Μέσα από ένα ταξί, με την Ακρόπολη στο παρμπρίζ και τον πελάτη στον καθρέφτη' };

/** What a page says about itself, also when its link is shared. */
export function shared(title: string, description: string, path: string): Metadata {
  return {
    metadataBase: new URL(SITE),
    title, description,
    applicationName: NAME,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'el_GR', siteName: NAME, title, description, url: path, images: [PICTURE] },
    twitter: { card: 'summary_large_image', title, description, images: [PICTURE] },
  };
}
