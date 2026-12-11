import { useEffect, useState } from 'react';
import { cardPresentation } from './cardArrangement';

export function useCardDisplay(hovered: boolean) {
  const [raised, setRaised] = useState(false);

  useEffect(() => {
    if (hovered === raised) return;
    const delay = hovered ? cardPresentation.raiseDelayMs : cardPresentation.lowerDelayMs;
    const timer = window.setTimeout(() => setRaised(hovered), delay);
    return () => window.clearTimeout(timer);
  }, [hovered, raised]);

  if (!raised) return 'resting';
  return hovered ? 'raised' : 'returning';
}
