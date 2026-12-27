import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../database/db.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const insertUserStmt = db.prepare(
  'INSERT INTO users (email, password_hash) VALUES (?, ?)'
);
const findUserByEmailStmt = db.prepare(
  'SELECT id, email, password_hash FROM users WHERE email = ?'
);

function normalizeEmail(raw) {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function signToken(user) {
  return jwt.sign({ email: user.email }, process.env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: '2h',
  });
}

router.post('/register', async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return res.status(400).json({ error: 'INVALID_EMAIL' });
    }
    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({ error: 'INVALID_PASSWORD' });
    }

    const existing = findUserByEmailStmt.get(email);
    if (existing) {
      return res.status(409).json({ error: 'EMAIL_EXISTS' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = insertUserStmt.run(email, passwordHash);
    const user = { id: Number(result.lastInsertRowid), email };
    const token = signToken(user);

    return res.status(201).json({ user, token });
  } catch (err) {
    if (String(err?.message || '').includes('UNIQUE constraint')) {
      return res.status(409).json({ error: 'EMAIL_EXISTS' });
    }
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'INVALID_INPUT' });
    }

    const row = findUserByEmailStmt.get(email);
    if (!row) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
    }

    const match = await bcrypt.compare(password, row.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS' });
    }

    const user = { id: row.id, email: row.email };
    const token = signToken(user);

    return res.json({ user, token });
  } catch (err) {
    return next(err);
  }
});

export default router;
