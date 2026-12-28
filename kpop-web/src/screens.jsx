import { useEffect, useState } from 'react';
import { Share } from '@capacitor/share';
import { songs, groups, daysAgo } from './data';
import { SongList, Row, Chips } from './parts';
import { Comments } from './online';
import { api, BASE } from './api';

const share = text => Share.share({ text }).catch(() => {}); // closing the share sheet is not an error

export function Home() {
  const newest = songs[songs.length - 1];
  const popular = [...songs].sort((a, b) => b.views - a.views).slice(0, 5);
  return <>
    {newest && <a className="hero" href={`#song-${newest.id}`}>
      <small>New today</small><strong>{newest.title}</strong><span>{newest.artist}</span><em>Read lyrics</em>
    </a>}
    <h2>Popular this week</h2>
    {popular.map(s => <Row key={s.id} to={`song-${s.id}`} title={s.title} sub={s.artist} />)}
    <Row to="popular" title="All popular songs" />
    <Row to="new" title="All new songs" />
  </>;
}
export function Menu() {
  const items = [['account', 'Sign in'], ['calendar', 'Calendar'], ['ost', 'Drama OST'], ['offline', 'Offline collection'], ['form-Request lyrics', 'Request lyrics'],
    ['form-Request a feature', 'Request a feature'], ['form-Report a problem', 'Report a problem'], ['follow', 'Follow us'],
    ['stats', 'Statistics'], ['settings', 'Settings'], ['about', 'About']];
  return <><h2>Menu</h2><div className="grid">{items.map(([to, title]) => <a key={to} className="card" href={`#${encodeURIComponent(to)}`}>{title}</a>)}</div>
    <button onClick={() => share('Try K-pop Lyrics')}>Tell a friend</button></>;
}
export function Calendar() {
  const days = [4, 3, 2, 1, 0].map(daysAgo);
  const [day, setDay] = useState(days[4]);
  const label = d => d.slice(4, 10);
  return <>
    <Chips options={days.map(label)} value={label(day)} onChange={v => setDay(days.find(d => label(d) === v))} />
    <SongList key={day} list={songs.filter(s => s.date === day)} />
  </>;
}
export function Ost() {
  const [drama, setDrama] = useState('All');
  return <>
    <Chips options={['All', 'Harbor Town', 'Winter Clinic']} value={drama} onChange={setDrama} />
    <SongList key={drama} list={songs.filter(s => s.drama && (drama === 'All' || s.drama === drama))} />
  </>;
}
export function Artists() {
  const [kind, setKind] = useState('Artists');
  const [letter, setLetter] = useState('All');
  const names = [...new Set(songs.map(s => s.artist))].sort()
    .filter(n => groups.includes(n) === (kind === 'Groups') && (letter === 'All' || n.startsWith(letter)));
  return <>
    <Chips options={['Artists', 'Groups']} value={kind} onChange={setKind} />
    <select aria-label="First letter" value={letter} onChange={e => setLetter(e.target.value)}>
      {['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => <option key={l}>{l}</option>)}
    </select>
    <div className="grid">
      {names.map(n => <a key={n} className="card" href={`#artist-${encodeURIComponent(n)}`}>
        <span className="tile">{n[0]}</span>{n}<span className="muted">{songs.filter(s => s.artist === n).length} songs</span>
      </a>)}
    </div>
    {!names.length && <p className="muted">No names under this letter.</p>}
  </>;
}
export function Artist({ name }) {
  const [lang, setLang] = useState('All');
  return <>
    <Chips options={['All', 'Korean', 'Japanese', 'Chinese', 'English']} value={lang} onChange={setLang} />
    <SongList key={lang} list={songs.filter(s => s.artist === name && (lang === 'All' || s.lang === lang))} />
  </>;
}
export function Search() {
  const [text, setText] = useState('');
  const [by, setBy] = useState('Title');
  const q = text.trim().toLowerCase();
  const field = s => ({ Title: s.title, Artist: s.artist, Lyrics: s.lyrics.map(l => l.text).join(' '), Drama: s.drama })[by];
  return <>
    <input aria-label="Search" placeholder={`Search by ${by.toLowerCase()}`} value={text} onChange={e => setText(e.target.value)} />
    <Chips options={['Title', 'Artist', 'Lyrics', 'Drama']} value={by} onChange={setBy} />
    <SongList key={by + q} list={q ? songs.filter(s => field(s).toLowerCase().includes(q)) : []} empty={q ? 'No results.' : 'Type to search.'} />
  </>;
}
export function Song({ song, data, set, favs, setFavs }) {
  const [tab, setTab] = useState('Original');
  const [color, setColor] = useState(true);
  const [full, setFull] = useState(false);
  const [newLang, setNewLang] = useState('English');
  const [translation, setTranslation] = useState('');
  const [note, setNote] = useState('');
  const id = song.id;
  const extra = data.translations[id] || {};
  const lines = tab === 'Original' ? song.lyrics : extra[tab].split('\n').map(text => ({ text }));
  const plain = lines.map(l => l.text).join('\n');
  const has = list => list.includes(id);
  const flip = list => (has(list) ? list.filter(x => x !== id) : [...list, id]);
  useEffect(() => { set(d => (d.read.includes(id) ? d : { ...d, read: [...d.read, id] })); }, [id]);
  const like = v => set(d => ({ ...d, likes: { ...d.likes, [id]: d.likes[id] === v ? '' : v } }));
  const copy = () => navigator.clipboard.writeText(plain).then(() => setNote('Copied.'), () => setNote('Could not copy.'));
  const addTranslation = () => {
    if (!translation.trim()) return;
    set(d => ({ ...d, translations: { ...d.translations, [id]: { ...extra, [newLang]: translation.trim() } } }));
    setTranslation('');
  };
  const words = (
    <div style={{ fontSize: data.size }}>
      {lines.map((l, i) => (
        <div key={i} className={l.who ? `line ${color ? `part-${l.who}` : ''}` : ''}>
          {/* Name the singer once, where their part begins */}
          {l.who && l.who !== lines[i - 1]?.who && <small>{l.who === 'All' ? 'All' : `Member ${l.who}`}</small>}
          <div>{l.text}</div>
        </div>
      ))}
    </div>
  );
  if (full) return <div className="full">{words}<button onClick={() => setFull(false)}>Exit full screen</button></div>;
  return <>
    <Row to={`artist-${song.artist}`} title={song.artist} />
    <Chips options={['Original', ...Object.keys(extra)]} value={tab} onChange={setTab} />
    {words}
    <div className="chips">
      <button onClick={() => set(d => ({ ...d, size: Math.max(18, d.size - 2) }))}>A−</button>
      <button onClick={() => set(d => ({ ...d, size: Math.min(34, d.size + 2) }))}>A+</button>
      <button aria-pressed={color} onClick={() => setColor(!color)}>Colors</button>
      <button onClick={() => setFull(true)}>Full screen</button>
      <button aria-pressed={has(favs)} onClick={() => setFavs(flip(favs))}>Favorite</button>
      <button aria-pressed={has(data.offline)} onClick={() => set(d => ({ ...d, offline: flip(d.offline) }))}>Save offline</button>
      <button aria-pressed={data.likes[id] === 'up'} onClick={() => like('up')}>Like</button>
      <button aria-pressed={data.likes[id] === 'down'} onClick={() => like('down')}>Dislike</button>
      <button onClick={copy}>Copy</button>
      <button onClick={() => share(`${song.title} by ${song.artist}`)}>Share</button>
    </div>
    <p className="muted">{note}</p>
    <Comments id={id} data={data} set={set} />
    <h2>Add a translation</h2>
    <select aria-label="Language" value={newLang} onChange={e => setNewLang(e.target.value)}>
      {['English', 'Romanized', 'Korean', 'Japanese', 'Chinese'].map(l => <option key={l}>{l}</option>)}
    </select>
    <textarea aria-label="Translation" rows="5" value={translation} onChange={e => setTranslation(e.target.value)} />
    <button onClick={addTranslation}>Save translation</button>
  </>;
}
export function Form({ kind, set }) {
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const save = async () => {
    if (!text.trim()) return setNote('Write something first.');
    try {
      if (BASE) await api('/feedback', { kind, text });
      else set(d => ({ ...d, sent: [...d.sent, { kind, text }] }));
      setText('');
      setNote(BASE ? 'Sent.' : 'Saved on this phone. Sending needs a server.');
    } catch (e) { setNote(e.message); }
  };
  return <><textarea aria-label="Details" rows="7" value={text} onChange={e => setText(e.target.value)} />
    <button onClick={save}>Send</button><p className="muted">{note}</p></>;
}
