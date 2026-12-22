import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { state, type Driver } from '@/lib/city';
import { MOST, settled } from '@/lib/settings';
import { guesses } from '@/lib/stats';
import { expel } from '../../actions';
import { Sure } from '../stories/sure';
import { Fresh, Licences } from './forms';

export const metadata: Metadata = { title: 'Πόλη' };

function since(ms: number) {
  const m = Math.floor((Date.now() - ms) / 60_000);
  if (m < 1) return 'Μόλις ξεκίνησε';
  return m < 60 ? `Οδηγεί ${m === 1 ? '1 λεπτό' : `${m} λεπτά`}` : `Οδηγεί ${Math.floor(m / 60)} ώ. ${m % 60} λ.`;
}

function Item({ d }: { d: Driver }) {
  return (
    <li className="item">
      <div>
        <p className="q">Ταξί {d.licence}</p>
        <p className="soft small">{since(d.since)}{d.away ? ', έχασε τη σύνδεση' : d.idle ? ', λείπει από το τιμόνι' : ''}</p>
      </div>
      <div className="act">
        <form action={expel}><input type="hidden" name="id" value={d.id} /><Sure ask={`Να χάσει την άδειά του το ταξί ${d.licence}; Μπορεί να ξαναμπεί στην ουρά.`}>Πάρτε την άδεια</Sure></form>
      </div>
    </li>
  );
}

export default async function Page() {
  await requireAdmin();
  const [{ licences }, city, eta] = await Promise.all([settled(), state(), guesses()]);
  return (
    <>
      <div className="head">
        <h1>Η πόλη</h1>
        <p className={city?.drivers.length ? 'live' : 'live none'} role="status">{!city ? 'Ο διακομιστής της πόλης δεν απαντάει' : `Οδηγούν ${city.drivers.length} από ${city.licences}, περιμένουν ${city.waiting}`}</p>
      </div>
      <Licences now={licences} most={MOST} />
      {eta.n > 0 && <p style={{ maxWidth: '60ch' }}>Όσοι περίμεναν βλέπουν σε πόση ώρα θα έχουν ταξί. Τις τελευταίες 30 μέρες βγήκε σωστό {eta.right} {eta.right === 1 ? 'φορά' : 'φορές'} στις {eta.n}.</p>}
      {city && city.drivers.length > 0 && (
        <section>
          <h2>Στον δρόμο <span className="soft">{city.drivers.length}</span></h2>
          <ul className="list" style={{ marginTop: 12 }}>{city.drivers.map((d) => <Item key={d.id} d={d} />)}</ul>
        </section>
      )}
      <Fresh />
    </>
  );
}
