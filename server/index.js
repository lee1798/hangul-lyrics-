import express from 'express';
import cors from 'cors';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { songs } from '../kpop-web/src/data.js';

// A JSON file stands in for a database while you are testing.
const FILE = new URL('./db.json', import.meta.url);
const db = existsSync(FILE) ? JSON.parse(readFileSync(FILE)) : { users: [], comments: [], feedback: [] };
const save = () => writeFileSync(FILE, JSON.stringify(db));
const hash = (password, salt) => scryptSync(password, salt, 64);
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const userFor = req => db.users.find(u => u.token && `Bearer ${u.token}` === req.headers.authorization);

const app = express();
app.use(cors(), express.json({ limit: '10kb' }));

app.get('/songs', (req, res) => res.json(songs));

app.post('/auth/:action', (req, res) => {
  const name = clean(req.body?.name, 30);
  const password = clean(req.body?.password, 100);
  if (!name || password.length < 8) return res.status(400).json({ error: 'Enter a name and at least 8 characters.' });
  let user = db.users.find(u => u.name === name);
  if (req.params.action === 'register') {
    if (user) return res.status(409).json({ error: 'That name is taken.' });
    const salt = randomBytes(16).toString('hex');
    user = { name, salt, hash: hash(password, salt).toString('hex') };
    db.users.push(user);
  } else if (!user || !timingSafeEqual(Buffer.from(user.hash, 'hex'), hash(password, user.salt))) {
    return res.status(401).json({ error: 'Wrong name or password.' });
  }
  user.token = randomBytes(32).toString('hex');
  save();
  res.json({ name, token: user.token });
});

app.get('/songs/:id/comments', (req, res) => res.json(db.comments.filter(c => c.song === Number(req.params.id))));
app.post('/songs/:id/comments', (req, res) => {
  const user = userFor(req);
  const text = clean(req.body?.text, 500);
  if (!user) return res.status(401).json({ error: 'Sign in to comment.' });
  if (!text || !songs.some(s => s.id === Number(req.params.id))) return res.status(400).json({ error: 'Nothing to post.' });
  db.comments.push({ song: Number(req.params.id), name: user.name, text });
  save();
  res.json({ ok: true });
});

app.post('/feedback', (req, res) => {
  const text = clean(req.body?.text, 2000);
  if (!text) return res.status(400).json({ error: 'Write something first.' });
  db.feedback.push({ kind: clean(req.body.kind, 40), text });
  save();
  res.json({ ok: true });
});

app.listen(3001, () => console.log('Server on port 3001'));
