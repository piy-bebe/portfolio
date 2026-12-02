import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { casesRouter } from './routes/cases';

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/cases', casesRouter);

app.listen(port, () => {
  console.log(`Server running on https://localhost:${port}`);
});
