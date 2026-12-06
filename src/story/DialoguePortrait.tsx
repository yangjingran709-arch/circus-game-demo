import type { Sprite } from './art';
import type { Placement } from './layout';
import { SpriteImage, spriteStyle } from './SpriteFrame';

export function DialoguePortrait({ sprite, at, motion, paused }: {
  sprite: Sprite;
  at: Placement;
  motion?: 'former-director';
  paused: boolean;
}) {
  return <div className="story-sprite story-portrait" style={spriteStyle(sprite, at)}
    data-paused={paused || undefined} aria-hidden="true">
    <div className={`story-portrait-motion ${motion ?? ''}`}>
      <SpriteImage sprite={sprite} />
      {motion === 'former-director' && <>
        <span className="story-eyelid left" />
        <span className="story-eyelid right" />
      </>}
    </div>
  </div>;
}
