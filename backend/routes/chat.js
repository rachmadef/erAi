import { Router } from 'express';
import { db } from '../database/db.js';
import { requireAuth } from '../middleware/auth.js';
import { AiError, generateReply } from '../services/ollama.js';

const router = Router();
router.use(requireAuth);

const findSessionStmt = db.prepare(
  'SELECT id, title FROM sessions WHERE id = ? AND user_id = ?'
);
const recentMessagesStmt = db.prepare(
  'SELECT role, content FROM messages WHERE session_id = ? ORDER BY id DESC LIMIT 12'
);
const countMessagesStmt = db.prepare(
  'SELECT COUNT(*) AS count FROM messages WHERE session_id = ?'
);
const insertMessageStmt = db.prepare(
  'INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)'
);
const getMessageStmt = db.prepare(
  'SELECT id, session_id, role, content, created_at FROM messages WHERE id = ?'
);
const touchSessionStmt = db.prepare(
  "UPDATE sessions SET updated_at = datetime('now') WHERE id = ? AND user_id = ?"
);
const touchAndTitleSessionStmt = db.prepare(
  "UPDATE sessions SET title = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?"
);

let activeInference = false;

router.post('/', async (req, res, next) => {
  const sessionId = Number(req.body?.sessionId);
  const rawMessage = req.body?.message;

  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return res.status(400).json({ error: 'INVALID_SESSION_ID' });
  }
  if (typeof rawMessage !== 'string' || !rawMessage.trim() || rawMessage.length > 4000) {
    return res.status(400).json({ error: 'INVALID_MESSAGE' });
  }

  const content = rawMessage.trim();
  const session = findSessionStmt.get(sessionId, req.user.id);
  if (!session) {
    return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
  }

  if (activeInference) {
    return res.status(429).json({ error: 'AI_BUSY' });
  }

  activeInference = true;
  try {
    const historyRows = recentMessagesStmt.all(sessionId).reverse();
    const promptMessages = [
      {
        role: 'system',
        content: 'Kamu adalah ErAi, asisten AI yang ramah, ringkas, dan membantu. Jawab dalam bahasa yang sama dengan pengguna.',
      },
      ...historyRows.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content },
    ];

    const reply = await generateReply(promptMessages);
    const { count } = countMessagesStmt.get(sessionId);

    db.exec('BEGIN IMMEDIATE');
    try {
      const userInsert = insertMessageStmt.run(sessionId, 'user', content);
      const assistantInsert = insertMessageStmt.run(sessionId, 'assistant', reply);

      if (count === 0 && session.title === 'Chat baru') {
        const autoTitle = content.replace(/\s+/g, ' ').slice(0, 48);
        touchAndTitleSessionStmt.run(autoTitle, sessionId, req.user.id);
      } else {
        touchSessionStmt.run(sessionId, req.user.id);
      }

      db.exec('COMMIT');

      const userMessage = getMessageStmt.get(Number(userInsert.lastInsertRowid));
      const assistantMessage = getMessageStmt.get(Number(assistantInsert.lastInsertRowid));
      return res.json({ userMessage, assistantMessage });
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }
  } catch (err) {
    if (err instanceof AiError) {
      return res.status(err.status).json({ error: err.code });
    }
    return next(err);
  } finally {
    activeInference = false;
  }
});

export default router;
