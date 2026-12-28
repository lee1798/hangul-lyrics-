import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { api, BASE } from './api';
import { songs } from './data';

const root = createRoot(document.getElementById('root'));
root.render(<div className="splash">K-pop Lyrics</div>);

async function start() {
  if (BASE) {
    let list;
    try {
      list = await api('/songs');
      localStorage.setItem('songCache', JSON.stringify(list));
    } catch {
      list = JSON.parse(localStorage.getItem('songCache')); // last copy, for offline use
    }
    if (list) songs.splice(0, songs.length, ...list);
  }
  root.render(<App />);
}
start();
