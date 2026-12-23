/** Columns over time, with a tooltip each and the same numbers as a table. No script needed. */
export function Columns({ title, sub, data, unit, ends }: { title: string; sub?: string; data: { at: string; n: number }[]; unit: [string, string]; ends: string[] }) {
  const top = nice(Math.max(...data.map((d) => d.n), 1)), say = (n: number) => `${n.toLocaleString('el')} ${n === 1 ? unit[0] : unit[1]}`;
  return (
    <figure>
      <figcaption><h2>{title}</h2>{sub && <span className="soft small">{sub}</span>}</figcaption>
      <div className="plot">
        <div className="scale" aria-hidden>{[0, top / 2, top].map((v) => (Number.isInteger(v) ? <span key={v} style={{ bottom: `${(v / top) * 100}%` }}>{v.toLocaleString('el')}</span> : null))}</div>
        <div className="cols">
          {[top / 2, top].map((v) => <div key={v} className="grid" style={{ bottom: `${(v / top) * 100}%` }} />)}
          {data.map((d, i) => (
            <div key={d.at} className={'col' + ((i + 0.5) / data.length < 0.2 ? ' early' : (i + 0.5) / data.length > 0.8 ? ' late' : '')} tabIndex={0} aria-label={`${d.at}: ${say(d.n)}`}>
              {d.n > 0 && <i style={{ height: `max(2px, ${(d.n / top) * 100}%)` }} />}
              <span className="tip"><b>{say(d.n)}</b>{d.at}</span>
            </div>
          ))}
        </div>
        <div className="ticks">{ends.map((e) => <span key={e}>{e}</span>)}</div>
      </div>
      <details><summary>Πίνακας</summary><div><table><tbody>{data.map((d) => <tr key={d.at}><td>{d.at}</td><td className="n">{d.n.toLocaleString('el')}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
/** The next round number whose half is whole too. */
function nice(n: number) {
  if (n <= 2) return 2;
  const e = 10 ** Math.floor(Math.log10(n));
  return [1, 1.2, 1.6, 2, 3, 4, 6, 8, 10].map((k) => k * e).find((v) => v >= n && v % 2 === 0) || 10 * e;
}
/** How far people get, from one step to the next. */
export function Steps({ data }: { data: [string, number][] }) {
  const most = Math.max(...data.map(([, n]) => n), 1), first = data[0][1];
  return (
    <ol className="steps">
      {data.map(([name, n]) => (
        <li key={name}><span>{name}</span><i style={{ width: `${(n / most) * 100}%` }} /><span><b>{n.toLocaleString('el')}</b>{first > 0 && n !== first && <span className="soft"> {Math.round((n / first) * 100)}%</span>}</span></li>
      ))}
    </ol>
  );
}
