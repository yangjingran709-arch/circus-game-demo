import { useEffect, useState } from 'react';

export function useTypewriter(lineIndex: number, text: string, milliseconds: number, paused: boolean) {
  const characters = Array.from(text);
  const [progress, setProgress] = useState({ lineIndex, count: 0 });
  const count = progress.lineIndex === lineIndex ? progress.count : 0;
  const complete = count >= characters.length;

  useEffect(() => {
    if (complete || paused) return;
    const timer = window.setTimeout(() => setProgress({ lineIndex, count: count + 1 }), milliseconds);
    return () => window.clearTimeout(timer);
  }, [complete, paused, count, milliseconds, lineIndex]);

  return {
    visibleText: characters.slice(0, count).join(''),
    complete,
    finish: () => setProgress({ lineIndex, count: characters.length }),
  };
}
