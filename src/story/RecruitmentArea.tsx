import { useState, type CSSProperties } from 'react';
import { AnimalCard } from '../components/cards/AnimalCard';
import { animalCardSize } from '../components/cards/cardLayout';
import { cardMotionStyle } from '../components/cards/cardArrangement';
import { useCardInspection } from '../components/cards/CardInspection';
import { useCardSelectionFlight } from '../components/cards/useCardSelectionFlight';
import { useCardDisplay } from '../components/cards/useCardDisplay';
import { starters, type Animal } from '../data/animals';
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

  return <div className="story-recruitment" aria-label="招募区域" data-layout="row" data-revealed={revealed}>
    <SpriteFrame sprite={artwork.rack} at={layout.rack} />
    {starters.map((animal, index) =>
      <RecruitmentCard key={animal.id} animal={animal} index={index} selected={selected}
        choosing={choosing} revealed={revealed} onSelect={onSelect} onReveal={() => setRevealed(true)} />)}
  </div>;
}

function RecruitmentCard({ animal, index, choosing, revealed, selected, onSelect, onReveal }: {
  animal: Animal; index: number; choosing: boolean; revealed: boolean; selected: string[];
  onSelect: (id: string) => void; onReveal: () => void;
}) {
  const { flying, launch } = useCardSelectionFlight();
  const active = selected.includes(animal.id);
  const moving = flying.includes(animal.id);
  const inspection = useCardInspection(animal.id, revealed && !active, true);
  const display = useCardDisplay(inspection.inspecting);
  return <div className="story-card" data-claimed={active || undefined} data-inspection-source={inspection.inspecting || undefined} data-card-lift={inspection.inspecting} data-card-display={display}
    onPointerEnter={event => inspection.enter(event, scale => <AnimalCard animalId={animal.id} level={1} selected={active} scale={scale} inspectable={false} />)} onPointerLeave={inspection.leave}
    onClick={event => {
      if (!choosing || !revealed || moving || (!active && selected.length >= 3)) return;
      if (active && !(event.target instanceof Element && event.target.closest('.story-card-choice'))) return;
      if (!active) launch(animal.id, event.currentTarget);
      onSelect(animal.id);
    }}
    style={{
      ...cardMotionStyle,
      left: layout.cardLeft[index] * referenceScale,
      top: layout.cardTop * referenceScale,
      width: animalCardSize.width,
      height: animalCardSize.height,
      '--card-rest-layer': starters.length - index,
      '--card-display-layer': starters.length + 1,
    } as CSSProperties}>
    <div className="card-lift-motion">
      <AnimalCard animalId={animal.id} level={1} selected={active} inspectable={false}
        className="story-recruitment-card" turnClassName="story-card-turn"
        onAnimationEnd={event => {
          if (index === 0 && event.animationName === 'story-card-reveal') onReveal();
        }} />
      <SpriteFrame sprite={artwork.tag} at={tagAt} />
      <SpriteFrame sprite={artwork.coin} at={[layout.tagLeftOffset + 28, tagTop + layout.tagCoinTopOffset, 42]} />
      <div className="story-sprite story-card-price" style={spriteStyle(artwork.tag, tagAt)} aria-label="见面礼，0 金币">
        <span>0</span>
      </div>
      {choosing && revealed && <button className="story-sprite story-hit story-card-choice"
        style={spriteStyle(artwork.tag, tagAt)}
        aria-label={animal.name} aria-pressed={active} disabled={moving || (!active && selected.length >= 3)}>
        <span>{animal.name}{active && <small>已选</small>}</span>
      </button>}
    </div>
  </div>;
}
