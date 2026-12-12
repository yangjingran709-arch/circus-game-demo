import { useEffect, useState } from 'react';
import type { Placement } from '../layout';
import { SpriteImage, spriteStyle } from '../SpriteFrame';
import { useTypewriter } from '../useTypewriter';
import { mapArt, mapLayout } from './mapArt';
import { mapTutorialHint, mapTutorialLines } from './tutorialScript';

export function TutorialFrame({ paused, lines, placement, label, dismissible = false, onComplete }: {
  paused: boolean;
  lines: readonly string[];
  placement: (line: number) => Placement;
  label: string;
  dismissible?: boolean;
  onComplete: () => void;
}) {
  const [fontReady, setFontReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [line, setLine] = useState(0);
  const { visibleText, complete, finish } = useTypewriter(line, lines[line], 48, paused || !expanded || !fontReady);
  const atLastLine = expanded && complete && line === lines.length - 1;

  function advance() {
    if (!expanded || paused || !fontReady) return;
    if (!complete) finish();
    else if (!atLastLine) setLine(line + 1);
    else if (dismissible) onComplete();
  }

  useEffect(() => {
    let active = true;
    function showText() {
      if (active) setFontReady(true);
    }
    document.fonts.load('700 24px "Act One KuaiLe"', lines.join('') + mapTutorialHint)
      .then(showText, showText);
    return () => { active = false; };
  }, [lines]);

  useEffect(() => {
    if (atLastLine && !dismissible) onComplete();
  }, [atLastLine, dismissible, onComplete]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code !== 'Space' || paused) return;
      const button = (event.target as HTMLElement | null)?.closest('button');
      if (!dismissible && button && !button.matches('.map-tutorial-reveal')) return;
      event.preventDefault();
      if (dismissible) event.stopImmediatePropagation();
      if (!event.repeat) advance();
    }
    window.addEventListener('keydown', onKeyDown, dismissible);
    return () => window.removeEventListener('keydown', onKeyDown, dismissible);
  });

  return <div className="map-tutorial" style={spriteStyle(mapArt.tutorial, placement(line))} data-tutorial-expanded={expanded}>
    <button type="button" className="map-tutorial-reveal" aria-label={label}
      onAnimationEnd={() => setExpanded(true)} onClick={event => { if (event.detail <= 1) advance(); }}>
      <SpriteImage sprite={mapArt.tutorial} />
      <span className="map-tutorial-text">{visibleText}</span>
    </button>
    {fontReady && <p className="map-tutorial-hint">{mapTutorialHint}</p>}
    {complete && <span className="story-sr-only" role="status">{visibleText}</span>}
  </div>;
}

export function MapTutorial({ paused, onReady }: { paused: boolean; onReady: (ready: boolean) => void }) {
  return <TutorialFrame paused={paused} lines={mapTutorialLines} placement={() => mapLayout.tutorial}
    label="推进地图教学" onComplete={() => onReady(true)} />;
}
