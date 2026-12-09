import { cookies } from 'next/headers';
import type { AdminCaseListItem, AdminCaseWithBlocks } from './adminTypes';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

async function authHeaders() {
  const token = (await cookies()).get('admin_token')?.value;
  return { Cookie: `admin_token=${token ?? ''}` };
}

export async function getAdminCases(): Promise<AdminCaseListItem[]> {
  const res = await fetch(`${API_URL}/api/admin/cases`, {
    headers: await authHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Не удалось загрузить кейсы: ${res.status}`);
  }
  return res.json();
}

export async function getAdminCase(id: number): Promise<AdminCaseWithBlocks | null> {
  const res = await fetch(`${API_URL}/api/admin/cases/${id}`, {
    headers: await authHeaders(),
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Не удалось загрузить кейс: ${res.status}`);
  }
  return res.json();
}
