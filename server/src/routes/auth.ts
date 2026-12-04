import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { COOKIE_NAME, COOKIE_MAX_AGE_MS, getCookieOptions, getJwtSecret } from '../lib/auth';
import { requireAuth } from '../middleware/requireAuth';

export const authRouter = Router();

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-6',
  legacyHeaders: false,
  message: { error: 'Слишком много попыток. Попробуйте позже.' },
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

authRouter.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Неверные данные' });
  }

  const { email, password } = parsed.data;

  const admin = await prisma.admin.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);

  if (!admin || !ok) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');

  const token = jwt.sign({ sub: String(admin.id) }, secret, { expiresIn: '7d' });

  res.cookie(COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: COOKIE_MAX_AGE_MS,
  });

  return res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (_req, res) => {
  const admin = await prisma.admin.findUnique({
    where: { id: Number(res.locals.adminId) },
    select: { id: true, email: true },
  });

  if (!admin) {
    return res.status(401).json({ error: 'Не авторизован' });
  }

  return res.json(admin);
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, getCookieOptions());
  return res.json({ ok: true });
});
