import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { startingGold } from '../data/economy';
import { artwork, type Sprite } from './art';
import { RecruitmentArea } from './RecruitmentArea';
import { storyLayout as layout, type Placement } from './layout';
import { SpriteFrame, SpriteImage, spriteStyle } from './SpriteFrame';

export type StoryMenu = 'pause' | 'collection';

function IconButton({ sprite, at, label, onClick }: {
  sprite: Sprite; at: Placement; label: string; onClick: () => void;
}) {
  return <button className="story-sprite story-hit" style={spriteStyle(sprite, at)} aria-label={label} onClick={onClick}>
    <SpriteImage sprite={sprite} />
  </button>;
}

export function ActOneStage({ recruitment, choosing, selected, onSelect, onMenu, children }: {
  recruitment: boolean; choosing: boolean; selected: string[]; onSelect: (id: string) => void; onMenu: (menu: StoryMenu) => void;
  children?: ReactNode;
}) {
  for (const sprite of [artwork.rack, artwork.card, artwork.cardBack, artwork.tag]) {
    preload(sprite.src, { as: 'image' });
  }

  return <>
    {recruitment && <RecruitmentArea choosing={choosing} selected={selected} onSelect={onSelect} />}
    <div className="story-hud">
      <div className="story-sprite story-gold" style={spriteStyle(artwork.gold, layout.gold)} aria-label={`金币 ${startingGold}`}>
        <SpriteImage sprite={artwork.gold} /><span>{startingGold}</span>
      </div>
      <SpriteFrame sprite={artwork.coin} at={layout.goldCoin} />
      <IconButton sprite={artwork.collection} at={layout.collection} label="查看已得卡牌" onClick={() => onMenu('collection')} />
      <IconButton sprite={artwork.pause} at={layout.pause} label="暂停剧情" onClick={() => onMenu('pause')} />
      <SpriteFrame sprite={artwork.calendar} at={layout.calendar} />
    </div>
    {children}
  </>;
}
