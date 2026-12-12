import { useEffect, useRef, useState } from 'react';

export function useShowClock(seconds: number, paused: boolean, smooth = false, startElapsedMs = 0) {
  const total = seconds * 1000;
  const elapsed = useRef(startElapsedMs);
  const [remaining, setRemaining] = useState(total - startElapsedMs);

  useEffect(() => {
    elapsed.current = startElapsedMs;
    setRemaining(total - startElapsedMs);
  }, [total, startElapsedMs]);

  useEffect(() => {
    if (paused || elapsed.current >= total) return;
    let frame = 0;
    let previous: number | null = null;
    let lastRender = elapsed.current;

    function tick(now: number) {
      if (previous !== null) elapsed.current = Math.min(total, elapsed.current + now - previous);
      previous = now;
      if (smooth || elapsed.current - lastRender >= 100 || elapsed.current === total) {
        lastRender = elapsed.current;
        setRemaining(total - elapsed.current);
      }
      if (elapsed.current < total) frame = requestAnimationFrame(tick);
    }

    function syncVisibility() {
      cancelAnimationFrame(frame);
      previous = null;
      if (!document.hidden && elapsed.current < total) frame = requestAnimationFrame(tick);
    }

    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [paused, smooth, total]);

  return { secondsLeft: Math.ceil(remaining / 1000), progress: 1 - remaining / total, elapsedMs: total - remaining };
}
