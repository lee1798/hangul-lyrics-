import { useState } from 'react';

export function SongList({ list, empty = 'No songs.' }) {
  const [count, setCount] = useState(10);
  if (!list.length) return <p className="muted">{empty}</p>;
  return (
    <>
      {list.slice(0, count).map(s => <Row key={s.id} to={`song-${s.id}`} title={s.title} sub={s.artist} />)}
      {count < list.length && <button onClick={() => setCount(count + 10)}>Load more</button>}
    </>
  );
}
export const Row = ({ to, title, sub }) => (
  <a className="row" href={`#${encodeURIComponent(to)}`}><strong>{title}</strong>{sub && <span className="muted">{sub}</span>}</a>
);
export const Chips = ({ options, value, onChange }) => (
  <div className="chips">
    {options.map(o => <button key={o} aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
  </div>
);
