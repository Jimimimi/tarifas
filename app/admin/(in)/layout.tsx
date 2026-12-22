import { requireAdmin } from '@/lib/admin';
import { leave } from '../actions';
import { Tabs } from './tabs';

export default async function Inside({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="bar">
        <strong>ΤΑΡΙΦΑΣ</strong>
        <Tabs />
        <form action={leave}><button>Έξοδος</button></form>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
