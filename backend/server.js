import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import './database/db.js';
import authRoutes from './routes/auth.js';
import sessionsRoutes from './routes/sessions.js';
import chatRoutes from './routes/chat.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'REPLACE_WITH_RANDOM_SECRET') {
  console.warn('[WARN] JWT_SECRET belum diatur di .env, menggunakan secret sementara untuk sesi ini.');
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
}

const here = path.dirname(fileURLToPath(import.meta.url));
const webDist = path.resolve(here, '../frontend/dist');

const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  'https://localhost,http://localhost,capacitor://localhost,http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.set('trust proxy', 'loopback');

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: false,
  })
);

app.use(express.json({ limit: '32kb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'RATE_LIMIT' },
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'RATE_LIMIT' },
});

app.get('/api/health', (_, res) => res.json({ ok: true }));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/chat', chatLimiter, chatRoutes);

app.use('/api', (_, res) => res.status(404).json({ error: 'NOT_FOUND' }));
app.use(express.static(webDist));

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'INVALID_JSON' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'PAYLOAD_TOO_LARGE' });
  }
  console.error('[ERROR]', err?.message || err);
  return res.status(500).json({ error: 'SERVER_ERROR' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, '127.0.0.1', () => {
  console.log(`ErAi backend aktif di http://127.0.0.1:${port}`);
});
