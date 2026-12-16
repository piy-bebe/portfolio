'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { CaseBlock } from '@/lib/types';
import { uploadImage } from '@/lib/adminUpload';
import styles from './BlocksEditor.module.scss';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type ImageItem = { src: string; alt?: string };

type Props = {
  block: CaseBlock;
  disabled: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  saved: boolean;
  error: string | null;
  onSave: (data: Record<string, unknown>) => void;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
};

function readData(type: CaseBlock['type'], form: FormData): Record<string, unknown> | null {
  const get = (name: string) => String(form.get(name) ?? '').trim();
  const opt = (name: string) => get(name) || undefined;

  switch (type) {
    case 'text':
      return { body: get('body') };
    case 'heading':
      return { text: get('text') };
    case 'quote':
      return { text: get('text'), author: opt('author') };
    case 'video':
      return { url: get('url'), caption: opt('caption') };
    case 'section':
      return { title: get('title'), body: get('body') };
    case 'image':
      return { alt: opt('alt') };
    default:
      return null;
  }
}

function Fields({ block }: { block: CaseBlock }) {
  switch (block.type) {
    case 'text':
      return (
        <label>
          Текст
          <textarea name="body" rows={6} required defaultValue={block.data.body} />
        </label>
      );
    case 'heading':
      return (
        <label>
          Заголовок
          <input name="text" required maxLength={300} defaultValue={block.data.text} />
        </label>
      );
    case 'quote':
      return (
        <>
          <label>
            Цитата
            <textarea name="text" rows={3} required defaultValue={block.data.text} />
          </label>
          <label>
            Автор
            <input name="author" maxLength={200} defaultValue={block.data.author ?? ''} />
          </label>
        </>
      );
    case 'video':
      return (
        <>
          <label>
            Ссылка (YouTube, RuTube, VK)
            <input name="url" type="url" required defaultValue={block.data.url} />
          </label>
          <label>
            Подпись
            <input name="caption" maxLength={300} defaultValue={block.data.caption ?? ''} />
          </label>
        </>
      );
    case 'section':
      return (
        <>
          <label>
            Заголовок секции
            <input name="title" required maxLength={200} defaultValue={block.data.title} />
          </label>
          <label>
            Текст секции
            <textarea name="body" rows={6} required defaultValue={block.data.body} />
          </label>
        </>
      );
    default:
      return null;
  }
}

export default function BlockItem({
  block,
  disabled,
  canMoveUp,
  canMoveDown,
  saved,
  error,
  onSave,
  onMove,
  onDelete,
}: Props) {
  const [imageSrc, setImageSrc] = useState(block.type === 'image' ? block.data.src : '');
  const [images, setImages] = useState<ImageItem[]>(block.type === 'gallery' ? block.data.images : []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const locked = disabled || uploading;

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    setUploadError(null);
    try {
      if (block.type === 'image') {
        setImageSrc(await uploadImage(files[0]));
      } else {
        for (const file of files) {
          const src = await uploadImage(file);
          setImages((prev) => [...prev, { src }]);
        }
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Не удалось загрузить файл');
    } finally {
      setUploading(false);
      input.value = '';
    }
  }

  function setAlt(index: number, alt: string) {
    setImages((prev) => prev.map((item, i) => (i === index ? { ...item, alt } : item)));
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (block.type === 'gallery') {
      onSave({
        images: images.map((item) => ({ src: item.src, alt: item.alt?.trim() || undefined })),
      });
      return;
    }

    const data = readData(block.type, new FormData(e.currentTarget));
    if (!data) return;
    if (block.type === 'image') data.src = imageSrc;
    onSave(data);
  }

  return (
    <li className={styles.block}>
      <div className={styles.header}>
        <span className={styles.type}>{block.type}</span>
        <div className={styles.toolbar}>
          <button type="button" disabled={locked || !canMoveUp} onClick={() => onMove(-1)}>
            ↑
          </button>
          <button type="button" disabled={locked || !canMoveDown} onClick={() => onMove(1)}>
            ↓
          </button>
          <button type="button" disabled={locked} onClick={onDelete}>
            Удалить
          </button>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <Fields block={block} />

        {block.type === 'image' && (
          <>
            <img className={styles.thumb} src={`${API_URL}${imageSrc}`} alt="" />
            <label>
              Заменить файл
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={locked}
                onChange={handleUpload}
              />
            </label>
            <label>
              Alt (описание картинки)
              <input name="alt" maxLength={200} defaultValue={block.data.alt ?? ''} />
            </label>
          </>
        )}

        {block.type === 'gallery' && (
          <>
            {images.length === 0 && <p>Картинок пока нет.</p>}
            <ul className={styles.gallery}>
              {images.map((item, index) => (
                <li key={item.src} className={styles.galleryItem}>
                  <img className={styles.thumb} src={`${API_URL}${item.src}`} alt="" />
                  <input
                    placeholder="Alt"
                    maxLength={200}
                    value={item.alt ?? ''}
                    disabled={locked}
                    onChange={(e) => setAlt(index, e.target.value)}
                  />
                  <button type="button" disabled={locked} onClick={() => removeImage(index)}>
                    Убрать
                  </button>
                </li>
              ))}
            </ul>
            <label>
              Добавить картинки
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={locked}
                onChange={handleUpload}
              />
            </label>
          </>
        )}

        {uploading && <p>Загружаю...</p>}
        {uploadError && <p className={styles.error}>{uploadError}</p>}
        {error && <p className={styles.error}>{error}</p>}
        {saved && <p className={styles.success}>Сохранено</p>}

        <button type="submit" disabled={locked}>
          Сохранить блок
        </button>
      </form>
    </li>
  );
}
