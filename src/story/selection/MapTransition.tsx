import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { selectionMotion } from './layout';

type Fade = 'out' | 'black' | 'in' | 'clear';

export function useMapTransition() {
  const [phase, setPhase] = useState<Fade>('clear');
  const pending = useRef<(() => Promise<void>) | null>(null);

  function start(switchScene: () => Promise<void>) {
    if (pending.current) return;
    pending.current = switchScene;
    setPhase('out');
  }

  async function finish() {
    if (phase === 'out' && pending.current) {
      setPhase('black');
      await pending.current();
      setPhase('in');
    } else if (phase === 'in') {
      pending.current = null;
      setPhase('clear');
    }
  }

  return { phase, start, finish };
}

export function MapTransition({ phase, onFinish, timing = selectionMotion, fullViewport = false }: { phase: Fade; fullViewport?: boolean; onFinish: () => void; timing?: { fadeOut: number; fadeIn: number } }) {
  if (phase === 'clear') return null;
  const overlay = <div className="selection-blackout" data-full-viewport={fullViewport || undefined} data-fade={phase} aria-hidden="true"
    style={{ animationDuration: `${phase === 'out' ? timing.fadeOut : timing.fadeIn}ms` }}
    onAnimationEnd={event => { if (event.target === event.currentTarget) onFinish(); }} />;
  return fullViewport ? createPortal(overlay, document.body) : overlay;
}
