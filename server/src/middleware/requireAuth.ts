import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { COOKIE_NAME, getJwtSecret } from '../lib/auth';

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (typeof token !== 'string') {
    return res.status(401).json({ error: 'Не авторизован' });
  }

  const secret = getJwtSecret();

  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub) {
      throw new Error('Invalid payload');
    }

    res.locals.adminId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ error: 'Не авторизован' });
  }
};
