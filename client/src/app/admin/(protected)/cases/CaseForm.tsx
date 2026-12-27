'use client';

import { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { AdminCaseDetails } from '@/lib/adminTypes';
import { uploadImage } from '@/lib/adminUpload';
import styles from './CaseForm.module.scss';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type Props = { initial?: AdminCaseDetails };

export default function CaseForm({ initial }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [coverImage, setCoverImage] = useState<string | null>(initial?.coverImage ?? null);

  async function handleCoverChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    setSaved(false);
    try {
      setCoverImage(await uploadImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить файл');
    } finally {
      setUploading(false);
      input.value = ''; // чтобы тот же файл можно было выбрать повторно
    }
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const form = new FormData(e.currentTarget);
    const yearRaw = String(form.get('year') ?? '').trim();
    const roleRaw = String(form.get('role') ?? '').trim();

    const payload = {
      slug: String(form.get('slug') ?? ''),
      title: String(form.get('title') ?? ''),
      shortName: String(form.get('shortName') ?? ''),
      shortDescription: String(form.get('shortDescription') ?? ''),
      coverImage,
      year: yearRaw === '' ? null : Number(yearRaw),
      role: roleRaw === '' ? null : roleRaw,
      tags: String(form.get('tags') ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      isPublished: form.get('isPublished') === 'on',
    };

    try {
      const res = await fetch(`${API_URL}/api/admin/cases${initial ? `/${initial.id}` : ''}`, {
        method: initial ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? `Ошибка ${res.status}`);
      }

      if (initial) {
        setSaved(true);
        router.refresh();
      } else {
        router.push(`/admin/cases/${data.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неизвестная ошибка');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        Название
        <input name="title" required maxLength={200} defaultValue={initial?.title} />
      </label>
      <label>
        Короткое название
        <input name="shortName" maxLength={60} defaultValue={initial?.shortName ?? ''} />
      </label>
      <label>
        Slug (латиница, цифры, дефисы)
        <input
          name="slug"
          required
          maxLength={100}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          defaultValue={initial?.slug}
        />
      </label>
      <label>
        Краткое описание
        <textarea
          name="shortDescription"
          required
          maxLength={500}
          rows={3}
          defaultValue={initial?.shortDescription}
        />
      </label>

      {/* div, а не label: кнопка «Убрать» внутри label открывала бы выбор файла */}
      <div className={styles.cover}>
        <span>Обложка</span>
        {coverImage && (
          // eslint-disable-next-line @next/next/no-img-element -- в админке оптимизация не нужна
          <img className={styles.preview} src={`${API_URL}${coverImage}`} alt="Превью обложки" />
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          disabled={uploading || saving}
          onChange={handleCoverChange}
        />
        {uploading && <p>Загружаю...</p>}
        {coverImage && (
          <button type="button" disabled={uploading || saving} onClick={() => setCoverImage(null)}>
            Убрать обложку
          </button>
        )}
      </div>

      <label>
        Год
        <input name="year" type="number" min={1990} max={2100} defaultValue={initial?.year ?? ''} />
      </label>
      <label>
        Тип проекта
        <input name="role" maxLength={200} defaultValue={initial?.role ?? ''} />
      </label>
      <label>
        Теги (через запятую)
        <input name="tags" defaultValue={initial?.tags.join(', ')} />
      </label>
      <label className={styles.checkbox}>
        <input name="isPublished" type="checkbox" defaultChecked={initial?.isPublished} />
        Опубликован
      </label>

      {error && <p className={styles.error}>{error}</p>}
      {saved && <p className={styles.success}>Сохранено</p>}

      <button type="submit" disabled={saving || uploading}>
        {saving ? 'Сохраняю' : initial ? 'Сохранить' : 'Создать'}
      </button>
    </form>
  );
}
