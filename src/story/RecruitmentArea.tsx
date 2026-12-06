import { useState } from 'react';
import { starters } from '../data/animals';
import { artwork } from './art';
import { storyLayout as layout } from './layout';
import { SpriteFrame, spriteStyle } from './SpriteFrame';
import './recruitment.css';

export function RecruitmentArea({ choosing, selected, onSelect }: {
  choosing: boolean; selected: string[]; onSelect: (id: string) => void;
}) {
  const [revealed, setRevealed] = useState(false);

  return <div className="story-recruitment" aria-label="招募区域" data-revealed={revealed}>
    <SpriteFrame sprite={artwork.rack} at={layout.rack} />
    {starters.map((animal, index) => {
      const active = selected.includes(animal.id);
      const left = layout.cardLeft[index];
      const tagLeft = layout.tagLeft[index];
      const tagAt = [tagLeft, layout.tagTop, layout.tagWidth] as const;
      return <div className="story-card" key={animal.id} style={{ zIndex: starters.length - index }}>
        <div className="story-card-axis"
          style={spriteStyle(artwork.cardBack, [left, layout.cardFrameTop, layout.cardFrameWidth])}>
          <div className="story-card-turn" onAnimationEnd={index === 0 ? () => setRevealed(true) : undefined}>
            <div className="story-card-face story-card-front">
              <SpriteFrame sprite={artwork.card} at={[0, layout.cardTop - layout.cardFrameTop, layout.cardWidth]} />
            </div>
            <div className="story-card-face story-card-back">
              <SpriteFrame sprite={artwork.cardBack} at={[0, 0, layout.cardFrameWidth]} />
            </div>
          </div>
        </div>
        <SpriteFrame sprite={artwork.tag} at={tagAt} />
        <SpriteFrame sprite={artwork.coin} at={[tagLeft + 28, layout.tagTop + 14, 42]} />
        <div className="story-sprite story-card-price" style={spriteStyle(artwork.tag, tagAt)} aria-label="见面礼，0 金币">
          <span>0</span>
        </div>
        {choosing && revealed && <button className="story-sprite story-hit story-card-choice"
          style={spriteStyle(artwork.tag, tagAt)}
          aria-label={animal.name} aria-pressed={active} disabled={!active && selected.length >= 3}
          onClick={() => onSelect(animal.id)}>
          <span>{animal.name}{active && <small>已选</small>}</span>
        </button>}
      </div>;
    })}
  </div>;
}
