'use client';

import { useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { CaseBlock } from '@/lib/types';
import { adminRequest } from '@/lib/adminRequest';
import { uploadImage } from '@/lib/adminUpload';
import BlockItem from './BlockItem';
import styles from './BlocksEditor.module.scss';

type NewBlockType = 'text' | 'heading' | 'quote' | 'video' | 'section' | 'image' | 'gallery';

const TYPE_LABELS: Record<NewBlockType, string> = {
  text: 'Текст',
  heading: 'Заголовок',
  quote: 'Цитата',
  video: 'Видео',
  section: 'Секция (заголовок + текст)',
  image: 'Картинка',
  gallery: 'Галерея',
};

// image здесь нет: его нельзя создать без файла, см. addImage
const DEFAULT_DATA: Record<Exclude<NewBlockType, 'image'>, object> = {
  text: { body: 'Новый текст' },
  heading: { text: 'Новый заголовок' },
  quote: { text: 'Цитата' },
  video: { url: 'https://www.youtube.com/' },
  section: { title: 'Новая секция', body: 'Текст секции' },
  gallery: { images: [] },
};

type Props = { caseId: number; blocks: CaseBlock[] };

export default function BlocksEditor({ caseId, blocks }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ id: number | null; message: string } | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [newType, setNewType] = useState<NewBlockType>('text');

  async function run(action: () => Promise<void>, blockId: number | null = null) {
    setBusy(true);
    setError(null);
    setSavedId(null);
    try {
      await action();
      router.refresh();
    } catch (e) {
      setError({
        id: blockId,
        message: e instanceof Error ? e.message : 'Неизвестная ошибка',
      });
    } finally {
      setBusy(false);
    }
  }

  function add() {
    if (newType === 'image') return;
    return run(async () => {
      await adminRequest(`/cases/${caseId}/blocks`, 'POST', {
        type: newType,
        data: DEFAULT_DATA[newType],
      });
    });
  }

  async function addImage(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget; // забираем до await
    const file = input.files?.[0];
    if (!file) return;

    await run(async () => {
      const src = await uploadImage(file);
      await adminRequest(`/cases/${caseId}/blocks`, 'POST', { type: 'image', data: { src } });
    });
    input.value = '';
  }

  function save(id: number, data: Record<string, unknown>) {
    return run(async () => {
      await adminRequest(`/blocks/${id}`, 'PATCH', { data });
      setSavedId(id);
    }, id);
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const ids = blocks.map((b) => b.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    return run(async () => {
      await adminRequest(`/cases/${caseId}/blocks/reorder`, 'PATCH', { ids });
    }, blocks[index].id);
  }

  function remove(block: CaseBlock) {
    if (!window.confirm('Удалить блок?')) return;
    return run(async () => {
      await adminRequest(`/blocks/${block.id}`, 'DELETE');
    }, block.id);
  }

  return (
    <section className={styles.editor}>
      {error?.id === null && <p className={styles.error}>{error.message}</p>}

      {blocks.length === 0 && <p>Блоков пока нет.</p>}

      <ul className={styles.list}>
        {blocks.map((block, index) => (
          <BlockItem
            key={block.id}
            block={block}
            disabled={busy}
            canMoveUp={index > 0}
            canMoveDown={index < blocks.length - 1}
            saved={savedId === block.id}
            error={error?.id === block.id ? error.message : null}
            onSave={(data) => save(block.id, data)}
            onMove={(direction) => move(index, direction)}
            onDelete={() => remove(block)}
          />
        ))}
      </ul>

      <div className={styles.add}>
        <select value={newType} disabled={busy} onChange={(e) => setNewType(e.target.value as NewBlockType)}>
          {(Object.keys(TYPE_LABELS) as NewBlockType[]).map((type) => (
            <option key={type} value={type}>
              {TYPE_LABELS[type]}
            </option>
          ))}
        </select>

        {newType === 'image' ? (
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={busy}
            onChange={addImage}
          />
        ) : (
          <button type="button" disabled={busy} onClick={add}>
            + Добавить блок
          </button>
        )}
      </div>
    </section>
  );
}
