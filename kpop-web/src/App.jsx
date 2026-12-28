import { useEffect, useState } from 'react';
import { songs } from './data';
import { useSaved } from './useSaved';
import { SongList, Chips } from './parts';
import * as S from './screens';
import { SignIn } from './online';
import { names, languages } from './i18n';
import './App.css';

const start = { offline: [], comments: {}, likes: {}, translations: {}, read: [], sent: [], size: 22, theme: 'Dark', lang: 'English', opens: 0, rated: false };
const tabs = ['home', 'artists', 'search', 'saved', 'menu'];
// Change this to your own Play Store address before release.
const STORE_URL = 'https://play.google.com/store/apps/details?id=com.example.kpoplyrics';

function useRoute() {
  const read = () => decodeURIComponent(window.location.hash.slice(1)) || 'home';
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const change = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  return route;
}

export default function App() {
  const route = useRoute();
  const [favs, setFavs] = useSaved('favs', []);
  const [saved, setSaved] = useSaved('data', start);
  const data = { ...start, ...saved };
  const set = fn => setSaved(old => fn({ ...start, ...old }));
  useEffect(() => { set(d => ({ ...d, opens: d.opens + 1 })); }, []);
  useEffect(() => { document.documentElement.dataset.theme = data.theme; }, [data.theme]);

  const [kind, ...rest] = route.split('-');
  const arg = rest.join('-');
  const song = kind === 'song' && songs.find(s => s.id === Number(arg));
  let title = '';
  let body;
  if (song) { title = song.title; body = <S.Song key={song.id} song={song} data={data} set={set} favs={favs} setFavs={setFavs} />; }
  else if (kind === 'artist') { title = arg; body = <S.Artist key={arg} name={arg} />; }
  else if (kind === 'form') { title = arg; body = <S.Form key={arg} kind={arg} set={set} />; }
  else if (route === 'account') { title = 'Account'; body = <SignIn />; }
  else if (route === 'new') { title = 'New songs'; body = <SongList list={[...songs].reverse()} />; }
  else if (route === 'popular') { title = 'Popular'; body = <SongList list={[...songs].sort((a, b) => b.views - a.views)} />; }
  else if (route === 'calendar') { title = 'Calendar'; body = <S.Calendar />; }
  else if (route === 'ost') { title = 'Drama OST'; body = <S.Ost />; }
  else if (route === 'offline') {
    title = 'Offline collection';
    body = <SongList list={songs.filter(s => data.offline.includes(s.id))} empty="No saved songs." />;
  } else if (route === 'follow') {
    title = 'Follow us';
    body = ['instagram.com', 'youtube.com'].map(u => <a key={u} className="row" href={`https://${u}`} target="_blank" rel="noreferrer">{u}</a>);
  } else if (route === 'stats') {
    title = 'Statistics';
    body = <><p>{data.read.length} songs read</p><p>{favs.length} favorites</p><p>{data.offline.length} saved offline</p></>;
  } else if (route === 'settings') {
    title = 'Settings';
    body = <><Chips options={['Dark', 'Light']} value={data.theme} onChange={theme => set(d => ({ ...d, theme }))} />
      <h2>Tab language</h2><Chips options={languages} value={data.lang} onChange={lang => set(d => ({ ...d, lang }))} /></>;
  } else if (route === 'about') {
    title = 'About';
    body = <><p>K-pop Lyrics 1.0</p><a href={STORE_URL} target="_blank" rel="noreferrer">Rate the app</a></>;
  }

  if (body) return <main><button onClick={() => window.history.back()}>Back</button><h1>{title}</h1>{body}</main>;

  const tab = tabs.includes(route) ? route : 'home';
  const askRating = !data.rated && [10, 30, 50].includes(data.opens);
  return (
    <>
      <main className="tabbed">
        {askRating && <p>Enjoying the app? <a href={STORE_URL} target="_blank" rel="noreferrer">Rate it</a>{' '}
          <button onClick={() => set(d => ({ ...d, rated: true }))}>No, thanks</button></p>}
        {tab === 'home' && <S.Home />}
        {tab === 'artists' && <S.Artists />}
        {tab === 'search' && <S.Search />}
        {tab === 'saved' && <><h2>Saved</h2><SongList list={songs.filter(s => favs.includes(s.id))} empty="Tap Favorite on a song to keep it here." /></>}
        {tab === 'menu' && <S.Menu />}
      </main>
      <nav className="bar">
        {tabs.map((t, i) => <a key={t} href={`#${t}`} aria-current={t === tab ? 'page' : undefined}>{names[data.lang][i]}</a>)}
      </nav>
    </>
  );
}
