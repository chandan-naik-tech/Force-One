import './env.js';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initDb, get } from './db.js';
import { seedIfEmpty } from './seed.js';
import { isLocal, isDbStorage, uploadDir, legacyUploadDir } from './storage.js';
import auth from './auth.js';
import media from './media.js';
import content from './content.js';
import { createSeoRouter } from './seo.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

let readyPromise = null;
export function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await initDb();
      await seedIfEmpty();
      await auth.ensureAdmin();
    })().catch(err => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

app.get('/api/health', async (req, res) => {
  let db = false;
  try {
    await ensureReady();
    await get('select 1');
    db = true;
  } catch {}
  res.status(db ? 200 : 503).json({
    ok: db,
    database: db ? 'neon-postgresql' : false,
    storage: !isLocal ? 'cloud-s3' : isDbStorage ? 'neon-db' : 'local-disk',
  });
});

if (isLocal && !process.env.VERCEL) {
  try {
    fs.mkdirSync(uploadDir, { recursive: true });
    app.use('/uploads', express.static(uploadDir, { maxAge: '1y', immutable: true }));
    if (fs.existsSync(legacyUploadDir) && legacyUploadDir !== uploadDir) {
      app.use('/uploads', express.static(legacyUploadDir, { maxAge: '1y', immutable: true }));
    }
  } catch {}
}

app.use('/api', async (req, res, next) => {
  try {
    await ensureReady();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', auth.router);
app.use('/api/media', media);
app.use('/api', content);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(createSeoRouter({ ensureReady }));

if (!process.env.VERCEL) {
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');
  if (fs.existsSync(dist)) {
    app.use('/assets', express.static(path.join(dist, 'assets'), { maxAge: '1y', immutable: true }));
    app.use(express.static(dist));
    app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
}

app.use((err, req, res, next) => {
  if (!err.status && err.code !== 'LIMIT_FILE_SIZE') console.error(err);
  const big = err.code === 'LIMIT_FILE_SIZE';
  res.status(big ? 413 : err.status || 500).json({
    error: big ? 'Image is larger than 30 MB' : err.status ? err.message : 'Something went wrong on the server',
  });
});

export default app;
