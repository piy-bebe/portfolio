import type { CaseFull, CaseListItem } from './types';

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;

async function request<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);

  return res.json() as Promise<T>;
}

export function getCases() {
  return request<CaseListItem[]>('/api/cases').then((date) => date ?? []);
}

export function getCase(slug: string) {
  return request<CaseFull>(`/api/cases/${encodeURIComponent(slug)}`);
}
