import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { everyone, link, type Friend } from '@/lib/friends';
import { FRIENDLY } from '@/lib/guard';
import { allow, unfriend } from '../../actions';
import { Sure } from '../stories/sure';
import { Copy, Give } from './forms';

export const metadata: Metadata = { title: 'Φίλοι' };

const n = (v: number) => (v === 1 ? '1 απάντηση' : `${v.toLocaleString('el')} απαντήσεις`);
const date = (iso: string) => new Date(iso + 'T12:00Z').toLocaleDateString('el', { day: 'numeric', month: 'short' });
function use(f: Friend) {
  if (!f.last) return 'Δεν έχει μιλήσει ακόμη με πελάτη';
  return `${n(f.all)} συνολικά, ${f.now ? `${f.now} σήμερα` : `τελευταία φορά ${date(f.last)}`}`;
}

function Item({ f }: { f: Friend }) {
  return (
    <li className={'item' + (f.gone ? ' off' : '')}>
      <div>
        <p className="q">{f.name}</p>
        <p className="soft small">{use(f)}</p>
      </div>
      <div className="act">
        {!f.gone && <Copy link={link(f.id)} />}
        <form action={allow}><input type="hidden" name="id" value={f.id} /><input type="hidden" name="to" value={f.gone ? 'on' : 'off'} /><button className={f.gone ? 'plain' : 'plain danger'}>{f.gone ? 'Δώστε το ξανά' : 'Πάρτε το πίσω'}</button></form>
        {f.gone && <form action={unfriend}><input type="hidden" name="id" value={f.id} /><Sure ask={`Να σβηστεί οριστικά το κλειδί «${f.name}»;`}>Σβήστε το</Sure></form>}
      </div>
    </li>
  );
}

export default async function Page() {
  await requireAdmin();
  const all = await everyone();
  const groups: [string, Friend[]][] = [['Ισχύουν', all.filter((f) => !f.gone)], ['Τα πήρατε πίσω', all.filter((f) => f.gone)]];
  return (
    <>
      <div className="head"><h1>Κλειδιά για φίλους</h1><p className="soft" style={{ maxWidth: '60ch' }}>Όποιος ανοίξει τον σύνδεσμο παίζει και όταν οι κουβέντες της ημέρας έχουν τελειώσει για τους άλλους, ως {FRIENDLY} απαντήσεις τη μέρα με κάθε κλειδί. Αν τελειώσουν τα credits μας, σταματούν και οι φίλοι.</p></div>
      <Give />
      {groups.map(([name, list]) => list.length > 0 && (
        <section key={name}>
          <h2>{name} <span className="soft">{list.length}</span></h2>
          <ul className="list" style={{ marginTop: 12 }}>{list.map((f) => <Item key={f.id} f={f} />)}</ul>
        </section>
      ))}
    </>
  );
}
