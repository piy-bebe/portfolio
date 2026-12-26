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

const MOBILE_STEP = 2;

export default function Gallery({ images, className, imageClassName }: Props) {
  const [active, setActive] = useState<GalleryImage | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [columnCount, setColumnCount] = useState(3);

  const [visibleCount, setVisibleCount] = useState(MOBILE_STEP);

  const isMobile = columnCount === 1;
  const shownImages = isMobile ? images.slice(0, visibleCount) : images;
  const hasMore = isMobile && visibleCount < images.length;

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

  shownImages.forEach((img) => {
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
            {hasMore && (
              <button
                type="button"
                className={styles.more}
                onClick={() => setVisibleCount((count) => count + MOBILE_STEP)}
                aria-label="Показать ещё фото"
              >
                <svg
                  className={styles.chevron}
                  width="51"
                  height="16"
                  viewBox="0 0 51 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0.245117 1.4209C0.840999 0.175847 2.33377 -0.350318 3.5791 0.245117L25.5 10.7285L47.4209 0.245117C48.6662 -0.350473 50.1589 0.175878 50.7549 1.4209C51.3505 2.6663 50.8243 4.15899 49.5791 4.75488L26.5791 15.7549C25.897 16.0811 25.103 16.0811 24.4209 15.7549L1.4209 4.75488C0.175878 4.15891 -0.350473 2.66622 0.245117 1.4209Z"
                    fill="black"
                    fillOpacity="0.6"
                  />
                </svg>
              </button>
            )}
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
