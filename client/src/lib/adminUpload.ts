const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append('file', file);

  const res = await fetch(`${API_URL}/api/admin/uploads`, {
    method: 'POST',
    credentials: 'include',
    body,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error ?? `Ошибка ${res.status}`);
  }
  return data.path as string;
}
