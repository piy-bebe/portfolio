import { useCallback, useEffect, useRef, type PointerEvent, type RefObject } from 'react';

const EDGE_RATIO = 0.12; // допущение: зона по 12% ширины с каждой стороны
const MAX_SPEED = 900; // допущение: px в секунду у самого края

export function useEdgeScroll(scrollerRef: RefObject<HTMLDivElement | null>) {
  const speed = useRef(0);
  const frame = useRef<number | null>(null);

  const stop = useCallback(() => {
    speed.current = 0;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  const start = useCallback(() => {
    if (frame.current !== null) return; // цикл уже запущен

    let prev = performance.now();
    const tick = (now: number) => {
      const scroller = scrollerRef.current;
      if (!scroller) return;

      const dt = Math.min(Math.max(now - prev, 0), 50) / 1000;
      prev = now;
      // минимум 1px: дробные шаги браузер может округлить до нуля
      const step = Math.max(Math.abs(speed.current) * dt, 1);
      scroller.scrollLeft += Math.sign(speed.current) * step;

      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [scrollerRef]);

  const update = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      // только мышь и без зажатой кнопки, чтобы не мешать свайпу и drag
      if (e.pointerType !== 'mouse' || e.buttons !== 0) return stop();

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const zone = rect.width * EDGE_RATIO;

      // от -1 (левый край) до 1 (правый), 0 в середине
      let depth = 0;
      if (x < zone) depth = -(1 - x / zone);
      else if (x > rect.width - zone) depth = (x - (rect.width - zone)) / zone;

      if (depth === 0) return stop();
      speed.current = depth * MAX_SPEED;
      start();
    },
    [start, stop],
  );

  useEffect(() => stop, [stop]); // остановить при размонтировании

  return { update, stop };
}
