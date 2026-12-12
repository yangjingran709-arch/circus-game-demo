import { useState, type CSSProperties, type ReactNode } from 'react';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { curtainDurationMs } from './state';
import type { Placement } from '../layout';
import { performanceArt as art } from './art';

export function AudienceArrival({ at, name, patience, leaving, paused, children }: {
  at: Placement; name?: string; patience: number; leaving: boolean; paused: boolean; children: ReactNode;
}) {
  const [finished, setFinished] = useState(false);
  const width = at[2];
  const half = width / 2;

  return <div className="story-sprite performance-arrival" style={{ ...spriteStyle(art.seat, at), '--curtain-duration': `${curtainDurationMs}ms` } as CSSProperties}
    data-curtain-active={!finished || undefined} data-leaving={leaving || undefined} data-paused={paused || undefined} role="group" aria-label={name}>
    <div className="performance-arrival-content" inert={!finished}>{children}</div>
    {(leaving || finished) && <div className="story-sprite performance-patience"
      style={{ ...spriteStyle(art.patience, [0, 0, width]), top: 'auto', bottom: 'calc(100% - 1px)' }} role="meter"
      aria-label={`${name ?? '观众'}耐心`} aria-valuemin={-100} aria-valuemax={100} aria-valuenow={patience}>
      <SpriteImage sprite={art.patience} />
      <div className="performance-patience-fill" aria-hidden="true">
        <div className="performance-patience-side negative"><span style={{ width: `${Math.max(0, -patience)}%` }} /></div>
        <div className="performance-patience-side positive"><span style={{ width: `${Math.max(0, patience)}%` }} /></div>
      </div>
    </div>}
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
