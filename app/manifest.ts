import type { MetadataRoute } from 'next';
import { ABOUT, NAME } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NAME, short_name: NAME, description: ABOUT, lang: 'el', categories: ['games'],
    start_url: '/', display: 'fullscreen', orientation: 'landscape', background_color: '#0d1016', theme_color: '#0d1016',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
