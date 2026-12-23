'use client';
import { useEffect, useState } from 'react';
import type { Headcount } from '@/lib/city';
import type { Live } from '@/lib/live';
import { dots } from '@/src/ui/cabs.js';

const EVERY = 15_000;

function say(n: number): string {
  if (!n) return 'Δεν παίζει κανείς τώρα';
  return n === 1 ? 'Παίζει 1 τώρα' : `Παίζουν ${n} τώρα`;
}

/** Who is driving now and where in the game's Athens, kept fresh while the page is being looked at. */
export function LiveMap({ first }: { first: Live & { city: Headcount | null } }) {
  const [now, setNow] = useState(first);
  useEffect(() => {
    async function look() {
      if (document.hidden) return;
      const res = await fetch('/admin/live').catch(() => null); // no line for a moment: the last picture stays
      if (res?.ok) setNow(await res.json());
    }
    const t = setInterval(look, EVERY);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', look);
    };
  }, []);
  const { city } = now, n = city ? city.free + city.paid : now.n, lost = n - now.cabs.length;
  return (
    <figure className="where">
      <figcaption>
        <h2 className={n ? 'live' : 'live none'} role="status">{say(n)}</h2>
        {city ? (
          <dl className="heads">
            <div><dt>Δωρεάν, από {city.licences}</dt><dd>{city.free}</dd></div>
            <div><dt>Με κωδικό</dt><dd>{city.paid}</dd></div>
            <div><dt>Στην ουρά</dt><dd>{city.waiting}</dd></div>
            <div><dt>Μπαίνουν τώρα</dt><dd>{city.offered}</dd></div>
          </dl>
        ) : <p className="note bad">Ο διακομιστής της πόλης δεν απαντάει, οπότε δεν ξέρουμε πόσοι περιμένουν.</p>}
        <p className="soft">Πού είναι τα ταξί τους μέσα στην Αθήνα του παιχνιδιού, όχι πού βρίσκονται οι ίδιοι. Ανανεώνεται μόνο του.</p>
        {lost > 0 && <p className="soft">{lost === 1 ? 'Ένας δεν έχει στείλει ακόμα θέση.' : `${lost} δεν έχουν στείλει ακόμα θέση.`}</p>}
      </figcaption>
      <div className="athens">
        {dots(now.cabs).map((d, i) => <i key={i} style={{ left: `${d.x}%`, top: `${d.y}%` }}>{d.n > 1 && d.n}</i>)}
        <small><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></small>
      </div>
    </figure>
  );
}
