'use client';
import { useActionState } from 'react';
import { headlines } from '../../actions';

export function Now({ told }: { told: string }) {
  const [said, act, busy] = useActionState(headlines, null);
  return (
    <form className="form" action={act}>
      <h2>Καινούργιες τώρα</h2>
      <p className="soft" style={{ maxWidth: '60ch' }}>{told}</p>
      <button className="go" disabled={busy}>{busy ? 'Διαβάζει…' : 'Διάβασε τις ειδήσεις'}</button>
      <p className={'note' + (said?.error ? ' bad' : '')} role="status">{busy ? 'Συνήθως θέλει κάτω από ένα λεπτό.' : said?.error || said?.ok}</p>
    </form>
  );
}
