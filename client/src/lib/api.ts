import type { CaseFull, CaseListItem } from './types';

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;

type CasePage = CaseFull & {
  nextCase: { slug: string; title: string } | null;
};

async function request<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status} on ${path}`);

  return res.json() as Promise<T>;
}

export function getCases() {
  return request<CaseListItem[]>('/api/cases').then((data) => data ?? []);
}

export function getCase(slug: string) {
  return request<CasePage>(`/api/cases/${encodeURIComponent(slug)}`);
}
