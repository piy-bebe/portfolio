import type { CookieOptions } from 'express';

export const COOKIE_NAME = 'admin_token';
export const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return secret;
}
