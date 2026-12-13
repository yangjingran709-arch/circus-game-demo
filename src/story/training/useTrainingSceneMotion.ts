import { useEffect, useRef, type AnimationEvent } from 'react';

export function useTrainingSceneMotion({ paused, leaving, busy = false, onReturn, onExit }: {
  paused: boolean; leaving: boolean; busy?: boolean; onReturn: () => void; onExit: () => void;
}) {
  const exits = useRef(new Set<string>());
  useEffect(() => {
    if (paused || leaving) return;
    function returnOnSpace(event: KeyboardEvent) {
      if (event.code !== 'Space') return;
      event.preventDefault();
      if (!event.repeat && !busy) onReturn();
    }
    window.addEventListener('keydown', returnOnSpace);
    return () => window.removeEventListener('keydown', returnOnSpace);
  }, [busy, leaving, onReturn, paused]);

  return function finishExit(event: AnimationEvent<HTMLDivElement>) {
    if (!leaving || event.target !== event.currentTarget ||
        !['training-exit-left', 'training-exit-right'].includes(event.animationName)) return;
    exits.current.add(event.animationName);
    if (exits.current.size === 2) onExit();
  };
}
