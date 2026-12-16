const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export function mediaUrl(path: string): string {
  return `${API_URL}${path}`;
}
