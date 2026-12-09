import { useState } from 'react';

type ExitLayer = 'portrait' | 'recruitment';

export function useSceneTransition(startOnMap: boolean) {
  const [exiting, setExiting] = useState(false);
  const [finished, setFinished] = useState<ExitLayer[]>([]);
  const phase = startOnMap || finished.length === 2 ? 'map' : exiting ? 'exiting' : 'dialogue';

  function exitLayer(layer: ExitLayer) {
    setFinished(previous => previous.includes(layer) ? previous : [...previous, layer]);
  }

  return { phase, begin: () => setExiting(true), exitLayer } as const;
}
