import { PaperImage, type PaperSurface } from '../components/PaperImage';
import type { CSSProperties } from 'react';
import type { Sprite } from './art';
import { referenceScale, type Placement } from './layout';

export function spriteStyle(sprite: Sprite, [x, y, width]: Placement, keepNativeSize = false): CSSProperties {
  const [left, top, right, bottom] = sprite.ink;
  const factor = (width * referenceScale) / (right - left);
  return {
    left: x * referenceScale,
    top: y * referenceScale,
    width: width * referenceScale,
    height: (bottom - top) * factor,
    '--sprite-left': `${-left * factor}px`,
    '--sprite-top': `${-top * factor}px`,
    '--sprite-width': `${sprite.size[0] * (keepNativeSize ? 1 : factor)}px`,
    ...(keepNativeSize ? { '--sprite-native-scale': factor } : {}),
  } as CSSProperties;
}

export function SpriteImage({ sprite, paper = sprite.paper ?? "icon" }: { sprite: Sprite; paper?: PaperSurface }) {
  return <PaperImage className="story-sprite-image" src={sprite.src} paper={paper} />;
}

export function SpriteFrame({ sprite, at, className = '' }: { sprite: Sprite; at: Placement; className?: string }) {
  return <div className={`story-sprite ${className}`} style={spriteStyle(sprite, at)} aria-hidden="true">
    <SpriteImage sprite={sprite} />
  </div>;
}
