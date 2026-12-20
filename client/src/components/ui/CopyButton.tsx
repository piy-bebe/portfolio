'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './CopyButton.module.scss';

type Status = 'idle' | 'copied' | 'error';

const LABELS: Record<Status, string> = {
  idle: 'copy',
  copied: 'copied',
  error: 'ошибка',
};

type Props = {
  value: string;
};

export default function CopyButtom({ value }: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('error');
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus('idle'), 1500);
  }
  return (
    <button type="button" className={styles.button} onClick={handleClick}>
      {LABELS[status]}
    </button>
  );
}
