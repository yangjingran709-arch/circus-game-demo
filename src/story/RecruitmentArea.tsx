import { useState } from 'react';
import { AnimalCard } from '../components/cards/AnimalCard';
import { animalCardSize } from '../components/cards/cardLayout';
import { starters } from '../data/animals';
import { artwork } from './art';
import { storyLayout as layout, referenceScale } from './layout';
import { SpriteFrame, spriteStyle } from './SpriteFrame';
import './recruitment.css';

const tagTop = animalCardSize.height / referenceScale - layout.tagUnderlap;
const tagAt = [layout.tagLeftOffset, tagTop, layout.tagWidth] as const;

export function RecruitmentArea({ choosing, selected, onSelect }: {
  choosing: boolean; selected: string[]; onSelect: (id: string) => void;
}) {
  const [revealed, setRevealed] = useState(false);

  return <div className="story-recruitment" aria-label="招募区域" data-revealed={revealed}>
    <SpriteFrame sprite={artwork.rack} at={layout.rack} />
    {starters.map((animal, index) => {
      const active = selected.includes(animal.id);
      const cardLayer = starters.length - index;
      const left = layout.cardLeft[index];
      return <div className="story-card" key={animal.id}
        style={{
          left: left * referenceScale,
          top: layout.cardTop * referenceScale,
          width: animalCardSize.width,
          height: animalCardSize.height,
          zIndex: cardLayer,
        }}>
        <AnimalCard animalId={animal.id} level={1} selected={active}
          className="story-recruitment-card" turnClassName="story-card-turn"
          onAnimationEnd={event => {
            if (index === 0 && event.animationName === 'story-card-reveal') setRevealed(true);
          }} />
        <SpriteFrame sprite={artwork.tag} at={tagAt} />
        <SpriteFrame sprite={artwork.coin} at={[layout.tagLeftOffset + 28, tagTop + layout.tagCoinTopOffset, 42]} />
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
