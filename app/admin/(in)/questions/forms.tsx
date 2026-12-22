'use client';
import { useActionState, useState } from 'react';
import type { prompts } from '@/db/schema';
import { MOMENTS } from '@/src/game/moments.js';
import { add, change, invent, type Told } from '../../actions';

type Prompt = typeof prompts.$inferSelect;
const Says = ({ told }: { told: Told }) => <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>;

function Fields({ p }: { p?: Prompt }) {
  const [tourist, set] = useState(!!p?.tourist);
  return (
    <>
      {tourist && <label>Στα αγγλικά, όπως το λέει<textarea name="en" maxLength={300} defaultValue={p?.en} required /></label>}
      <label>{tourist ? 'Στα ελληνικά, για τους υπότιτλους' : 'Τι λέει ο πελάτης'}<textarea name="el" maxLength={300} defaultValue={p?.el} required placeholder="Τα φανάρια στη Συγγρού ποιος τα ρυθμίζει;" /></label>
      {!tourist && <input type="hidden" name="en" value={p?.en || ''} />}
      <label>Πώς θα μπορούσε να αρχίσει ο οδηγός <span>Το βλέπουν οι καινούργιοι. Μπορείτε να το αφήσετε κενό.</span><input name="startEl" maxLength={300} defaultValue={p?.startEl} placeholder="Ένας θείος μου, από το υπόγειο…" /></label>
      <input type="hidden" name="startEn" value={p?.startEn || ''} />
      <div className="row">
        <label>Πότε<select name="moment" defaultValue={p?.moment || 'any'}>{Object.entries(MOMENTS).map(([k, m]) => <option key={k} value={k}>{m.el}</option>)}</select></label>
        <label className="check"><input type="checkbox" name="old" defaultChecked={p?.old} />Μόνο από μεγάλους</label>
        <label className="check"><input type="checkbox" name="tourist" checked={tourist} onChange={(e) => set(e.target.checked)} />Από τουρίστα</label>
      </div>
    </>
  );
}
export function Add() {
  const [told, act, busy] = useActionState(add, null);
  return (
    <form className="form" action={act}>
      <h2>Γράψτε μία</h2>
      <Fields />
      <button className="go" disabled={busy}>Βάλτε την στο παιχνίδι</button>
      <Says told={told} />
    </form>
  );
}
export function Edit({ p }: { p: Prompt }) {
  const [told, act, busy] = useActionState(change, null);
  return (
    <form className="form" action={act}>
      <input type="hidden" name="id" value={p.id} />
      <Fields key={+p.updatedAt} p={p} />
      <button className="go" disabled={busy}>Αποθηκεύστε</button>
      <Says told={told} />
    </form>
  );
}
export function Invent() {
  const [told, act, busy] = useActionState(invent, null);
  return (
    <form className="form" action={act}>
      <h2>Ζητήστε από το AI</h2>
      <label>Θέμα <span>Ό,τι θέλετε, ή τίποτα.</span><textarea name="theme" maxLength={500} placeholder="Κάτι για τη ΔΕΗ, τις γειτονιές, τα πανηγύρια…" /></label>
      <div className="row">
        <label>Πόσες<select name="count" defaultValue="6">{[3, 6, 10, 15].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className="check"><input type="checkbox" name="tourist" />Από τουρίστες</label>
      </div>
      <button className="go" disabled={busy}>{busy ? 'Γράφει…' : 'Γράψε ερωτήσεις'}</button>
      <Says told={busy ? { ok: 'Συνήθως θέλει κάτω από ένα λεπτό.' } : told} />
    </form>
  );
}
