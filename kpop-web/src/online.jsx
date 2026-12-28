import { useEffect, useState } from 'react';
import { api, BASE } from './api';
import { useSaved } from './useSaved';

export function SignIn() {
  const [user, setUser] = useSaved('user', null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');
  if (!BASE) return <p className="muted">Sign-in needs the server.</p>;
  if (user) return <><p>Signed in as {user.name}</p><button onClick={() => setUser(null)}>Sign out</button></>;
  const go = action => api(`/auth/${action}`, { name, password }).then(setUser).catch(e => setNote(e.message));
  return <>
    <input aria-label="Name" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
    <input aria-label="Password" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
    <button onClick={() => go('login')}>Sign in</button> <button onClick={() => go('register')}>Create account</button>
    <p className="muted">{note}</p>
  </>;
}

export function Comments({ id, data, set }) {
  const [user] = useSaved('user', null);
  const [remote, setRemote] = useState([]);
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState('');
  const load = () => api(`/songs/${id}/comments`).then(setRemote).catch(() => setNote('Could not load comments.'));
  useEffect(() => { if (BASE) load(); }, [id]);
  const list = BASE ? remote : (data.comments[id] || []).map(text => ({ name: 'You', text }));
  const post = async () => {
    const text = draft.trim();
    if (!text) return;
    try {
      if (BASE) { await api(`/songs/${id}/comments`, { text }, user?.token); await load(); }
      else set(d => ({ ...d, comments: { ...d.comments, [id]: [...(d.comments[id] || []), text] } }));
      setDraft(''); setNote('');
    } catch (e) { setNote(e.message); }
  };
  return <>
    <h2>Comments ({list.length})</h2>
    {list.map((c, i) => <p key={i}><strong>{c.name}:</strong> {c.text}</p>)}
    <input aria-label="Comment" placeholder="Write a comment" value={draft} onChange={e => setDraft(e.target.value)} />
    <button onClick={post}>Post</button><p className="muted">{note}</p>
  </>;
}
