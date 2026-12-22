import { cookies } from 'next/headers';

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:4000';

export type Admin = { id: number; email: string };

export async function getAdmin(): Promise<Admin | null> {
  const token = (await cookies()).get('admin_token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Cookie: `admin_token=${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as Admin;
  } catch {
    return null;
  }
}
