'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect } from 'react';
import { license } from '../../actions';

export function Licences({ now, most }: { now: number; most: number }) {
  const [told, act, busy] = useActionState(license, null);
  return (
    <form className="form" action={act}>
      <label>Δωρεάν άδειες <span>Πόσοι παίζουν δωρεάν μαζί, από 1 ως {most}. Όσοι έχουν κωδικό δεν μετράνε σε αυτές. Οι υπόλοιποι περιμένουν στην ουρά. Αν τις λιγοστέψετε, όσοι οδηγούν ήδη συνεχίζουν.</span><input type="number" name="licences" min={1} max={most} required defaultValue={now} key={now} style={{ maxWidth: 110 }} /></label>
      <button className="go" disabled={busy}>Αποθήκευση</button>
      <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>
    </form>
  );
}
/** Who drives changes by itself: the page asks again while it is being looked at. */
export function Fresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.hidden || document.activeElement?.tagName === 'INPUT' || router.refresh(), 5000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
