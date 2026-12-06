import type { ReactNode } from 'react';
import { starters } from '../data/animals';
import { startingGold } from '../data/economy';
import { artwork, type Sprite } from './art';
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

export function ActOneStage({ choosing, selected, onSelect, onMenu, children }: {
  choosing: boolean; selected: string[]; onSelect: (id: string) => void; onMenu: (menu: StoryMenu) => void;
  children?: ReactNode;
}) {
  return <>
    <SpriteFrame sprite={artwork.rack} at={layout.rack} />
    <div className="story-sprite story-gold" style={spriteStyle(artwork.gold, layout.gold)} aria-label={`金币 ${startingGold}`}>
      <SpriteImage sprite={artwork.gold} /><span>{startingGold}</span>
    </div>
    <SpriteFrame sprite={artwork.coin} at={layout.goldCoin} />
    <IconButton sprite={artwork.collection} at={layout.collection} label="查看已得卡牌" onClick={() => onMenu('collection')} />
    <IconButton sprite={artwork.pause} at={layout.pause} label="暂停剧情" onClick={() => onMenu('pause')} />
    <SpriteFrame sprite={artwork.calendar} at={layout.calendar} />

    <div className="story-cards" aria-label="可选演员">
      {starters.map((animal, index) => {
        const active = selected.includes(animal.id);
        const tagAt = [layout.tagLeft[index], layout.tagTop, layout.tagWidth] as const;
        const disabled = !choosing || (!active && selected.length >= 3);
        return <div className="story-card" key={animal.id} style={{ zIndex: starters.length - index }}>
          <SpriteFrame sprite={artwork.card} at={[layout.cardLeft[index], layout.cardTop, layout.cardWidth]} />
          <SpriteFrame sprite={artwork.tag} at={tagAt} />
          <SpriteFrame sprite={artwork.coin} at={[layout.tagLeft[index] + 28, layout.tagTop + 14, 42]} />
          {choosing && <button className="story-sprite story-hit story-card-choice"
            style={spriteStyle(artwork.tag, tagAt)}
            aria-label={animal.name} aria-pressed={active} disabled={disabled} onClick={() => onSelect(animal.id)}>
            <span>{animal.name}{active && <small>已选</small>}</span>
          </button>}
        </div>;
      })}
    </div>
    {children}
  </>;
}
