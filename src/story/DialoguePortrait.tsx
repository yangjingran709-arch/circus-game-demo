import type { Sprite } from './art';
import type { Placement } from './layout';
import { SpriteImage, spriteStyle } from './SpriteFrame';

export function DialoguePortrait({ sprite, at, motion, paused, animate = true, keepNativeSize = false }: {
  sprite: Sprite;
  at: Placement;
  animate?: boolean;
  keepNativeSize?: boolean;
  motion?: 'former-director';
  paused: boolean;
}) {
  return <div className="story-sprite story-portrait" style={spriteStyle(sprite, at, keepNativeSize)}
    data-static={!animate || undefined} data-paused={paused || undefined} aria-hidden="true">
    <SpriteImage sprite={sprite} paper="print" />
    {motion === 'former-director' && <>
      <span className="story-eyelid left" />
      <span className="story-eyelid right" />
    </>}
  </div>;
}
