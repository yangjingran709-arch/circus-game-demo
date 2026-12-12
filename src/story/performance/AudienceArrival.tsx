import { useState, type ReactNode } from 'react';
import { SpriteFrame, spriteStyle } from '../SpriteFrame';
import type { Placement } from '../layout';
import { performanceArt as art } from './art';

export function AudienceArrival({ at, name, children }: { at: Placement; name?: string; children: ReactNode }) {
  const [finished, setFinished] = useState(false);
  const width = at[2];
  const half = width / 2;

  return <div className="story-sprite performance-arrival" style={spriteStyle(art.seat, at)}
    data-curtain-active={!finished || undefined} role="group" aria-label={name}>
    <div className="performance-arrival-content" inert={!finished}>{children}</div>
    {!finished && <div className="performance-curtains" aria-hidden="true">
      <div className="performance-curtain performance-curtain-left" onAnimationEnd={event => {
        if (event.target === event.currentTarget) setFinished(true);
      }}>
        <SpriteFrame sprite={art.curtainClosed} at={[0, 0, width]} className="performance-curtain-closed" />
        <SpriteFrame sprite={art.curtainLeft} at={[-1, 0, half + 1]} className="performance-curtain-open" />
      </div>
      <div className="performance-curtain performance-curtain-right">
        <SpriteFrame sprite={art.curtainClosed} at={[-half, 0, width]} className="performance-curtain-closed" />
        <SpriteFrame sprite={art.curtainRight} at={[0, 0, half + 1]} className="performance-curtain-open" />
      </div>
      <SpriteFrame sprite={art.curtainClosed} at={[0, 0, width]} className="performance-curtain-seam" />
    </div>}
  </div>;
}
