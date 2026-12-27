import { Router } from 'express';
import { db } from '../database/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const listSessionsStmt = db.prepare(
  'SELECT id, title, updated_at FROM sessions WHERE user_id = ? ORDER BY updated_at DESC, id DESC'
);
const findSessionStmt = db.prepare(
  'SELECT id, title, updated_at FROM sessions WHERE id = ? AND user_id = ?'
);
const insertSessionStmt = db.prepare(
  'INSERT INTO sessions (user_id, title) VALUES (?, ?)'
);
const listMessagesStmt = db.prepare(
  'SELECT id, session_id, role, content, created_at FROM messages WHERE session_id = ? ORDER BY id ASC'
);
const updateSessionTitleStmt = db.prepare(
  "UPDATE sessions SET title = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?"
);
const deleteSessionStmt = db.prepare(
  'DELETE FROM sessions WHERE id = ? AND user_id = ?'
);

function parseId(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function cleanTitle(raw, fallback = 'Chat baru') {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, 120);
}

router.get('/', (req, res) => {
  const sessions = listSessionsStmt.all(req.user.id);
  return res.json({ sessions });
});

router.post('/', (req, res) => {
  const title = cleanTitle(req.body?.title, 'Chat baru');
  const result = insertSessionStmt.run(req.user.id, title);
  const session = findSessionStmt.get(Number(result.lastInsertRowid), req.user.id);
  return res.status(201).json({ session });
});

router.get('/:id', (req, res) => {
  const sessionId = parseId(req.params.id);
  if (!sessionId) {
    return res.status(400).json({ error: 'INVALID_SESSION_ID' });
  }

  const session = findSessionStmt.get(sessionId, req.user.id);
  if (!session) {
    return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
  }

  const messages = listMessagesStmt.all(sessionId);
  return res.json({ session, messages });
});

router.patch('/:id', (req, res) => {
  const sessionId = parseId(req.params.id);
  if (!sessionId) {
    return res.status(400).json({ error: 'INVALID_SESSION_ID' });
  }

  const rawTitle = req.body?.title;
  if (typeof rawTitle !== 'string' || !rawTitle.trim() || rawTitle.trim().length > 120) {
    return res.status(400).json({ error: 'INVALID_TITLE' });
  }

  const result = updateSessionTitleStmt.run(rawTitle.trim(), sessionId, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
  }

  const session = findSessionStmt.get(sessionId, req.user.id);
  return res.json({ session });
});

router.delete('/:id', (req, res) => {
  const sessionId = parseId(req.params.id);
  if (!sessionId) {
    return res.status(400).json({ error: 'INVALID_SESSION_ID' });
  }

  const result = deleteSessionStmt.run(sessionId, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
  }

  return res.status(204).end();
});

export default router;
