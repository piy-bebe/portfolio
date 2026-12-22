import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { casesRouter } from './routes/cases';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth';
import adminCasesRouter from './routes/adminCases';
import adminBlocksRouter from './routes/adminBlocks';

import adminUploadsRouter from './routes/adminUploads';
import { UPLOADS_DIR } from './lib/storage';

for (const key of ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_EMAIL', 'CLIENT_URL']) {
  if (!process.env[key]) throw new Error(`Missing env var: ${key}`);
}

const app = express();
app.set('trust proxy', 1);

const port = Number(process.env.PORT) || 4000;

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '30d', immutable: true }));
app.use('/api/admin/uploads', adminUploadsRouter);
app.use('/api/cases', casesRouter);
app.use('/api/admin/cases', adminCasesRouter);
app.use('/api/admin', adminBlocksRouter);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
