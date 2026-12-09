'use client';

import type { FormEvent } from 'react';
import type { CaseBlock } from '@/lib/types';
import styles from './BlocksEditor.module.scss';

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
      return <p>Редактор для типа «{block.type}» появится на этапе 6.</p>;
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
  const editable = block.type !== 'image' && block.type !== 'gallery';

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = readData(block.type, new FormData(e.currentTarget));
    if (data) onSave(data);
  }

  return (
    <li className={styles.block}>
      <div className={styles.header}>
        <span className={styles.type}>{block.type}</span>
        <div className={styles.toolbar}>
          <button type="button" disabled={disabled || !canMoveUp} onClick={() => onMove(-1)}>
            ↑
          </button>
          <button type="button" disabled={disabled || !canMoveDown} onClick={() => onMove(1)}>
            ↓
          </button>
          <button type="button" disabled={disabled} onClick={onDelete}>
            Удалить
          </button>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <Fields block={block} />
        {error && <p className={styles.error}>{error}</p>}
        {saved && <p className={styles.success}>Сохранено</p>}
        {editable && (
          <button type="submit" disabled={disabled}>
            Сохранить блок
          </button>
        )}
      </form>
    </li>
  );
}
