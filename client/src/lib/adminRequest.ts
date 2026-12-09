const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function adminRequest(path: string, method: string, body?: unknown): Promise<unknown> {
  const res = await fetch(`${API_URL}/api/admin${path}`, {
    method,
    credentials: 'include',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const fieldErrors: Record<string, string[]> = data?.details?.fieldErrors ?? {};
    const fields = Object.entries(fieldErrors)
      .map(([name, messages]) => `${name}: ${messages.join(', ')}`)
      .join('; ');
    const base = data?.error ?? `Ошибка ${res.status}`;
    throw new Error(fields ? `${base} (${fields})` : base);
  }
  return data;
}
