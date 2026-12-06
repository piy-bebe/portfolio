import { cookies } from 'next/headers';
import type { AdminCaseListItem } from './adminTypes';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function getAdminCases(): Promise<AdminCaseListItem[]> {
  const token = (await cookies()).get('admin_token')?.value;

  const res = await fetch(`${API_URL}/api/admin/cases`, {
    headers: { Cookie: `admin_token=${token ?? ''}` },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Не удалось загрузить кейсы: ${res.status}`);
  }

  return res.json();
}
