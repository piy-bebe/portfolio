'use client';

import { useEffect, useRef, useState } from 'react';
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
  const [active, setActive] = useState<GalleryImage | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [columnCount, setColumnCount] = useState(3);

  useEffect(() => {
    const desktop = window.matchMedia('(max-width: 1024px)');
    const mobile = window.matchMedia('(max-width: 768px)');

    function updateColumns() {
      setColumnCount(mobile.matches ? 1 : desktop.matches ? 2 : 3);
    }

    updateColumns();

    desktop.addEventListener('change', updateColumns);
    mobile.addEventListener('change', updateColumns);

    return () => {
      desktop.removeEventListener('change', updateColumns);
      mobile.removeEventListener('change', updateColumns);
    };
  }, []);

  const columns: GalleryImage[][] = Array.from({ length: columnCount }, () => []);

  const heights = Array(columnCount).fill(0);

  images.forEach((img) => {
    const ratio = ratios[img.src] ?? 1.6;
    const estimatedHeight = 1 / ratio;

    const shortestColumn = heights.indexOf(Math.min(...heights));

    columns[shortestColumn].push(img);
    heights[shortestColumn] += estimatedHeight;
  });

  function open(image: GalleryImage) {
    setActive(image);
  }
  useEffect(() => {
    if (active) {
      dialogRef.current?.showModal();
    }
  }, [active]);

  return (
    <>
      <div className={`${className} ${styles.gallery}`} data-columns={columnCount}>
        {columns.map((column, index) => (
          <div className={styles.column} key={index}>
            {column.map((img) => (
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
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  onLoad={(event) => {
                    const image = event.currentTarget;
                    const ratio = image.naturalWidth / image.naturalHeight;

                    setRatios((prev) => {
                      if (Math.abs((prev[img.src] ?? 0) - ratio) < 0.001) {
                        return prev;
                      }

                      return {
                        ...prev,
                        [img.src]: ratio,
                      };
                    });
                  }}
                />
              </button>
            ))}
          </div>
        ))}
      </div>

      {active && (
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
      )}
    </>
  );
}
