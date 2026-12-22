'use client';
import { useActionState, useState } from 'react';
import { befriend } from '../../actions';

export function Give() {
  const [told, act, busy] = useActionState(befriend, null);
  return (
    <form className="form" action={act} style={{ maxWidth: 440 }}>
      <label>Για ποιον είναι <span>Το βλέπετε μόνο εσείς.</span><input name="name" maxLength={60} required autoComplete="off" /></label>
      <button className="go" disabled={busy}>Φτιάξτε κλειδί</button>
      <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>
    </form>
  );
}
export function Copy({ link }: { link: string }) {
  const [done, set] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      set(true);
      setTimeout(() => set(false), 2500);
    } catch {
      prompt('Αντιγράψτε τον σύνδεσμο', link); // the browser keeps the clipboard to itself
    }
  };
  return <button type="button" className="plain" onClick={copy}>{done ? 'Αντιγράφηκε' : 'Αντιγράψτε τον σύνδεσμο'}</button>;
}
