import { useEffect, useState } from 'react';
import { SpriteImage, spriteStyle } from '../SpriteFrame';
import { useTypewriter } from '../useTypewriter';
import { mapArt, mapLayout } from './mapArt';
import { mapTutorialHint, mapTutorialLines } from './tutorialScript';

export function MapTutorial({ paused, onReady }: { paused: boolean; onReady: (ready: boolean) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [line, setLine] = useState(0);
  const { visibleText, complete, finish } = useTypewriter(line, mapTutorialLines[line], 48, paused || !expanded);
  const awaitingMap = expanded && complete && line === mapTutorialLines.length - 1;

  function advance() {
    if (!expanded || paused || awaitingMap) return;
    if (!complete) finish();
    else setLine(line + 1);
  }

  useEffect(() => {
    if (awaitingMap) onReady(true);
  }, [awaitingMap, onReady]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code !== 'Space' || paused) return;
      const button = (event.target as HTMLElement | null)?.closest('button');
      if (button && !button.matches('.map-tutorial-reveal')) return;
      event.preventDefault();
      if (!event.repeat) advance();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return <div className="map-tutorial" style={spriteStyle(mapArt.tutorial, mapLayout.tutorial)} data-tutorial-expanded={expanded}>
    <button type="button" className="map-tutorial-reveal" aria-label="推进地图教学"
      onAnimationEnd={() => setExpanded(true)} onClick={event => { if (event.detail <= 1) advance(); }}>
      <SpriteImage sprite={mapArt.tutorial} />
      <span className="map-tutorial-text">{visibleText}</span>
    </button>
    <p className="map-tutorial-hint">{mapTutorialHint}</p>
    {complete && <span className="story-sr-only" role="status">{visibleText}</span>}
  </div>;
}
