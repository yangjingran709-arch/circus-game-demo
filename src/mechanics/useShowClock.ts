import { useEffect, useState } from 'react';

export function useShowClock(seconds: number, paused: boolean) {
  const [remaining, setRemaining] = useState(seconds * 1000);
  const finished = remaining === 0;

  useEffect(() => {
    if (paused || finished) return;
    let previous = performance.now();
    const reset = () => { previous = performance.now(); };
    const timer = window.setInterval(() => {
      const now = performance.now();
      const elapsed = now - previous;
      previous = now;
      if (!document.hidden) setRemaining(time => Math.max(0, time - elapsed));
    }, 100);
    document.addEventListener('visibilitychange', reset);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [paused, finished]);

  return { secondsLeft: Math.ceil(remaining / 1000), progress: 1 - remaining / (seconds * 1000) };
}
