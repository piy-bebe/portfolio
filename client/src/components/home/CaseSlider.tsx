'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, type PointerEvent } from 'react';
import { mediaUrl } from '@/lib/media';
import styles from './CaseSlider.module.scss';
import { useEdgeScroll } from './useEdgeScroll';

export type ShowcaseCase = {
  slug: string;
  title: string;
  shortName: string | null;
  coverImage: string | null;
};

const DRAG_THRESHOLD = 5;

type Props = { cases: ShowcaseCase[]; activeSlug: string | null };

export default function CaseSlider({ cases, activeSlug }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });
  const edge = useEdgeScroll(scrollerRef);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const ruler = rulerRef.current;
    if (!scroller || !ruler || activeSlug === null) return;

    const index = cases.findIndex((c) => c.slug === activeSlug);
    if (index === -1) return;

    scroller.scrollTo({ left: index * ruler.offsetWidth, behavior: 'smooth' });
  }, [activeSlug, cases]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    edge.stop();
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    drag.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScroll: scroller.scrollLeft,
    };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    edge.update(e);
    const d = drag.current;
    const scroller = scrollerRef.current;
    if (!d.active || !scroller) return;

    const dx = e.clientX - d.startX;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      scroller.setPointerCapture(e.pointerId);
    }
    scroller.scrollLeft = d.startScroll - dx;
  }

  function endDrag(e: PointerEvent<HTMLDivElement>) {
    const scroller = scrollerRef.current;
    drag.current.active = false;
    if (scroller?.hasPointerCapture(e.pointerId)) {
      scroller.releasePointerCapture(e.pointerId);
    }
  }

  return (
    <section className={styles.slider} aria-label="Слайдер проектов">
      <div ref={rulerRef} className={styles.ruler} aria-hidden="true" />
      <div
        ref={scrollerRef}
        onPointerLeave={edge.stop}
        className={styles.scroller}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        <ul className={styles.track}>
          {cases.map((item, i) => (
            <li key={item.slug} className={`${styles.card} ${item.slug === activeSlug ? styles.active : ''}`}>
              <span className={styles.number}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.title}>{item.title}</span>
              <div className={styles.wrapper}>
                <Link href={`/cases/${item.slug}`} className={styles.link}>
                  <span className={styles.open}>[ открыть ]</span>
                </Link>
              </div>
              <Link href={`/cases/${item.slug}`} className={styles.link}>
                <span className={styles.cover}>
                  {item.coverImage && (
                    <Image
                      src={mediaUrl(item.coverImage)}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 80vw, 47vw"
                      className={styles.image}
                    />
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
