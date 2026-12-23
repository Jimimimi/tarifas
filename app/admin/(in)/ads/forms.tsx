'use client';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { H, LIMIT, POSTERS, SHELTERS, W, spread } from '@/src/world/posters.js';
import { advertise, hang, share, type Told } from '../../actions';

const TYPES = ['image/png', 'image/jpeg', 'image/webp'], HEAVY = 20e6;
const Says = ({ told }: { told: Told }) => <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>;

/** One of the game's own, by the code that draws it in the street. */
export function Drawn({ id, name }: { id: string; name: string }) {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => void POSTERS.find((p) => p.id === id)?.draw(c.current!.getContext('2d')!), [id]);
  return <canvas className="panel" ref={c} width={W} height={H} role="img" aria-label={name} />;
}
export function Switch({ id, name, on }: { id: string; name: string; on: boolean }) {
  const [told, act, busy] = useActionState(hang, null);
  return (
    <form action={act}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={on ? 'off' : 'on'} />
      <div className="top"><h3>{name}</h3><button className="switch" role="switch" aria-checked={on} aria-label={`Παίζει: ${name}`} disabled={busy} /></div>
      {told?.error && <Says told={told} />}
    </form>
  );
}

/** Who hangs at how many of the shelters. The numbers are counted here by the rule the street goes by, while one types. */
export function Shares({ ads }: { ads: { id: string; name: string; share: number | null }[] }) {
  const [told, act, busy] = useActionState(share, null), [now, set] = useState<Record<string, string>>(Object.fromEntries(ads.map((a) => [a.id, a.share ? String(a.share) : ''])));
  const parts = Object.fromEntries(ads.flatMap((a) => (+now[a.id] > 0 ? [[a.id, +now[a.id]]] : []))), sum = Object.values(parts).reduce((a, b) => a + b, 0), free = ads.length - Object.keys(parts).length;
  const at: Record<string, number> = spread(ads.map((a) => a.id), parts), given = free ? Object.keys(parts).reduce((n, id) => n + at[id], 0) : SHELTERS, left = SHELTERS - given;
  return (
    <form className="form shares" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => act(f)); }}>
      <h2>Μοιρασιά στάσεων</h2>
      <p className="soft">Όποια έχει ποσοστό παίζει σε τόσες στάσεις, και στις δύο όψεις τους. Όσες δεν έχουν μοιράζονται τις υπόλοιπες, με άλλη διαφήμιση σε κάθε όψη.</p>
      <ul>
        {ads.map((a) => (
          <li key={a.id}>
            <label htmlFor={`share-${a.id}`}>{a.name}</label>
            <span className="pct"><input id={`share-${a.id}`} name={`share ${a.id}`} type="number" min={1} max={100} step={1} inputMode="numeric" placeholder="–" value={now[a.id]} onChange={(e) => set({ ...now, [a.id]: e.target.value })} /> %</span>
            <span className={parts[a.id] ? '' : 'soft'}>{sum > 100 ? '' : `${at[a.id]} στάσεις`}</span>
          </li>
        ))}
      </ul>
      <p className={'total' + (sum > 100 ? ' bad' : '')}>{sum > 100 ? `Μαζί κάνουν ${sum}%. Το πολύ 100%.` : !sum ? `Σύνολο: ${SHELTERS} στάσεις, όλες χωρίς ποσοστό.`
        : free ? `Σύνολο: ${sum}%, ${given} από τις ${SHELTERS} στάσεις. ${left ? `Οι άλλες ${left} μοιράζονται ίσα σε ${free === 1 ? 'μία διαφήμιση' : `${free} διαφημίσεις`} χωρίς ποσοστό.` : 'Για όσες δεν έχουν ποσοστό δεν μένει καμία.'}`
        : `Σύνολο: ${sum}%. ${sum < 100 ? `Καμία δεν είναι χωρίς ποσοστό, οπότε μοιράζονται και οι ${SHELTERS} στάσεις με αυτή την αναλογία.` : `Και οι ${SHELTERS} στάσεις.`}`}</p>
      <button className="go" disabled={busy || sum > 100}>{busy ? 'Αποθηκεύεται…' : 'Αποθήκευση'}</button>
      <Says told={told} />
    </form>
  );
}

/** JPEG, because Safari cannot write WebP, and a little worse until it is light enough. */
async function small(c: HTMLCanvasElement) {
  for (const q of [0.9, 0.8, 0.65, 0.5, 0.3]) {
    const b = await new Promise<Blob | null>((go) => c.toBlob(go, 'image/jpeg', q));
    if (b && b.size <= LIMIT) return b;
  }
  return null;
}
/** A new advert, or another picture and name for one that is there. What the preview shows is what gets sent. */
export function Upload({ ad }: { ad?: { id: string; name: string } }) {
  const [told, act, busy] = useActionState(async (was: Told, f: FormData) => {
    const r = await advertise(was, f).catch((): Told => ({ error: 'Δεν έφτασε στον διακομιστή. Δοκιμάστε ξανά.' }));
    if (r?.ok) set(null), (file.current!.value = '');
    if (r?.ok && !ad) setName('');
    return r;
  }, null);
  const [picture, set] = useState<ImageBitmap | null>(null), [bad, setBad] = useState(''), [opening, setOpening] = useState(false), [whole, setWhole] = useState(false), [back, setBack] = useState('#ffffff'), [name, setName] = useState(ad?.name || '');
  const c = useRef<HTMLCanvasElement>(null), file = useRef<HTMLInputElement>(null), latest = useRef(0);
  useEffect(() => {
    if (!picture) return;
    const g = c.current!.getContext('2d')!, k = Math[whole ? 'min' : 'max'](W / picture.width, H / picture.height), w = picture.width * k, h = picture.height * k;
    g.fillStyle = back;
    g.fillRect(0, 0, W, H);
    g.imageSmoothingQuality = 'high';
    g.drawImage(picture, (W - w) / 2, (H - h) / 2, w, h);
  }, [picture, whole, back]);
  async function pick(f?: File) {
    const n = ++latest.current; // a large file takes a while to open, and by then another one may have been chosen
    setBad(''), set(null), setOpening(false);
    if (!f) return;
    if (!TYPES.includes(f.type)) return setBad('Μόνο εικόνες PNG, JPEG ή WebP.');
    if (f.size > HEAVY) return setBad(`Το αρχείο είναι πολύ βαρύ: ως ${HEAVY / 1e6} MB.`);
    setOpening(true);
    const b = await createImageBitmap(f).catch(() => null);
    if (n !== latest.current) return b?.close();
    setOpening(false);
    b ? set(b) : setBad('Το αρχείο δεν ανοίγει σαν εικόνα.');
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const f = new FormData();
    f.set('name', name);
    if (ad) f.set('id', ad.id);
    if (picture) {
      const b = await small(c.current!);
      if (!b) return setBad('Η εικόνα δεν γίνεται αρκετά ελαφριά.');
      f.set('picture', b, 'picture.jpg');
    }
    startTransition(() => act(f));
  }
  return (
    <form className={'form' + (ad && !picture ? '' : ' upload')} onSubmit={send}>
      {!ad && <h2>Ανεβάστε μία</h2>}
      <div className="form">
        <label>{ad ? 'Άλλη εικόνα' : 'Εικόνα'} <span>PNG, JPEG ή WebP, όρθια, από {W} × {H} και πάνω.</span><input ref={file} type="file" accept={TYPES.join()} required={!ad} onChange={(e) => pick(e.target.files?.[0])} /></label>
        {picture && (
          <fieldset>
            <label className="check"><input type="radio" checked={!whole} onChange={() => setWhole(false)} />Να γεμίζει, κι ας κόβεται</label>
            <label className="check"><input type="radio" checked={whole} onChange={() => setWhole(true)} />Ολόκληρη, με φόντο</label>
            {whole && <label className="check"><input type="color" value={back} onChange={(e) => setBack(e.target.value)} />Χρώμα</label>}
          </fieldset>
        )}
        <label>Όνομα<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required /></label>
        <button className="go" disabled={busy || opening || !!bad}>{busy ? 'Ανεβαίνει…' : opening ? 'Ανοίγει…' : ad ? 'Αποθηκεύστε' : 'Βάλτε την στις στάσεις'}</button>
        <Says told={bad ? { error: bad } : told} />
      </div>
      {picture && <canvas className="panel" ref={c} width={W} height={H} role="img" aria-label="Έτσι θα φαίνεται" />}
    </form>
  );
}
