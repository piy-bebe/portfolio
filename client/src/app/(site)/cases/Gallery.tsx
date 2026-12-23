'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { mediaUrl } from '@/lib/media';
import styles from './Gallery.module.scss';

type GalleryImage = { src: string; alt?: string };

type Props = {
  images: GalleryImage[];
  className: string;
  imageClassName: string;
};

export default function Gallery({ images, className, imageClassName }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<GalleryImage | null>(null);

  function open(image: GalleryImage) {
    setActive(image);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <div className={className}>
        {images.map((img) => (
          <button
            key={img.src}
            type="button"
            className={styles.thumb}
            onClick={() => open(img)}
            aria-label={`Увеличить: ${img.alt || 'изображение'}`}
          >
            <Image
              className={imageClassName}
              src={mediaUrl(img.src)}
              alt={img.alt ?? ''}
              width={2000}
              height={1250}
              sizes="(max-width: 1200px) 100vw, 1200px"
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onClick={() => dialogRef.current?.close()}
        onClose={() => setActive(null)}
      >
        <button type="button" className={styles.close} aria-label="Закрыть">
          ×
        </button>
        {active && (
          <div className={styles.viewer}>
            <Image
              className={styles.full}
              src={mediaUrl(active.src)}
              alt={active.alt ?? ''}
              width={2000}
              height={1250}
              sizes="100vw"
            />
          </div>
        )}
      </dialog>
    </>
  );
}
