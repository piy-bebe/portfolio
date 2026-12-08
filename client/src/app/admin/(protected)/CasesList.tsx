'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AdminCaseListItem } from '@/lib/adminTypes';
import styles from './CasesList.module.scss';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function send(path: string, method: string, body?: unknown) {
  const res = await fetch(`${API_URL}/api/admin/cases${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? `Ошибка ${res.status}`);
  }
}

type Props = { cases: AdminCaseListItem[] };

export default function CasesList({ cases }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Неизвестная ошибка');
    } finally {
      setBusy(false);
    }
  }

  function togglePublished(item: AdminCaseListItem) {
    return run(() => send(`/${item.id}`, 'PATCH', { isPublished: !item.isPublished }));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= cases.length) return;
    const ids = cases.map((c) => c.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    return run(() => send('/reorder', 'PATCH', { ids }));
  }

  function remove(item: AdminCaseListItem) {
    if (!window.confirm(`Удалить кейс «${item.title}»? Это необратимо.`)) return;
    return run(() => send(`/${item.id}`, 'DELETE'));
  }

  if (cases.length === 0) {
    return <p>Кейсов пока нет.</p>;
  }

  return (
    <>
      {error && <p className={styles.error}>{error}</p>}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Название</th>
            <th>Slug</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {cases.map((item, index) => (
            <tr key={item.id}>
              <td>
                <Link href={`/admin/cases/${item.id}`}>{item.title}</Link>
              </td>
              <td>{item.slug}</td>
              <td>{item.isPublished ? 'Опубликован' : 'Черновик'}</td>
              <td className={styles.actions}>
                <button disabled={busy || index === 0} onClick={() => move(index, -1)}>
                  ↑
                </button>
                <button disabled={busy || index === cases.length - 1} onClick={() => move(index, 1)}>
                  ↓
                </button>
                <button disabled={busy} onClick={() => togglePublished(item)}>
                  {item.isPublished ? 'Скрыть' : 'Опубликовать'}
                </button>
                <button disabled={busy} onClick={() => remove(item)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
