import type { Sprite } from './art';
import type { Placement } from './layout';
import { SpriteImage, spriteStyle } from './SpriteFrame';

export function DialoguePortrait({ sprite, at, motion, paused, animate = true }: {
  sprite: Sprite;
  at: Placement;
  animate?: boolean;
  motion?: 'former-director';
  paused: boolean;
}) {
  return <div className="story-sprite story-portrait" style={spriteStyle(sprite, at)}
    data-static={!animate || undefined} data-paused={paused || undefined} aria-hidden="true">
    <SpriteImage sprite={sprite} />
    {motion === 'former-director' && <>
      <span className="story-eyelid left" />
      <span className="story-eyelid right" />
    </>}
  </div>;
}
