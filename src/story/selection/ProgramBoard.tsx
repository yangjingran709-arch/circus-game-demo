import { PaperImage } from '../../components/PaperImage';
import { useState } from 'react';
import { Art } from '../../components/cards/AnimalCard';
import { getCardArtwork } from '../../components/cards/cardArtwork';
import { animalPortraits } from '../../data/animalPortraits';
import { animalsById } from '../../data/animals';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { selectionArt as art } from './art';
import { selectionLayout as layout } from './layout';
import { programTagTotals, type ProgramSlots, type SelectionCard } from './programSelection';
import { ProgramTagTotals } from './ProgramTagTotals';

type ProgramBoardProps = {
  slots: ProgramSlots;
  cards: ReadonlyMap<string, SelectionCard>;
  targetSlot: number | null;
  onRemove: (index: number) => void;
  onConfirm?: () => void;
};

export function ProgramBoard({ slots, cards, targetSlot, onRemove, onConfirm }: ProgramBoardProps) {
  return <section className="selection-panel selection-program" aria-label="节目单">
    <SpriteFrame sprite={art.program} at={layout.program} />
    {slots.map((id, index) => {
      const columns = layout.slotColumns.length;
      const x = layout.slotColumns[index % columns];
      const y = layout.slotRows[Math.floor(index / columns)];
      const card = id ? cards.get(id) : undefined;
      return <div key={index} data-program-slot={index} data-occupant={card?.id}
        data-drop-target={targetSlot === index || undefined}
        className="story-sprite program-slot" style={spriteStyle(art.slot, [x, y, layout.slotWidth])}>
        {card
          ? <ProgramPortrait key={card.id} card={card} onRemove={() => onRemove(index)} />
          : <SpriteImage sprite={art.slot} />}
      </div>;
    })}
    <ProgramTagTotals totals={programTagTotals(slots, cards)} />
    <button type="button" disabled={!onConfirm} onClick={onConfirm} className="story-sprite story-hit story-reply selection-finish"
      style={spriteStyle(art.finish, layout.finish)}>
      <SpriteImage sprite={art.finish} /><span>选好了</span>
    </button>
  </section>;
}

function ProgramPortrait({ card, onRemove }: { card: SelectionCard; onRemove: () => void }) {
  const [withdrawing, setWithdrawing] = useState(false);
  const portrait = card.status === '灵魂' ? undefined : animalPortraits[card.id];
  const fallback = portrait ? undefined : getCardArtwork(card.id, card.status)?.portrait;
  const name = animalsById[card.id].name;
  return <button type="button" className="program-portrait" aria-label={`撤回${name}`}
    data-withdrawing={withdrawing || undefined} disabled={withdrawing}
    onClick={() => setWithdrawing(true)}
    onAnimationEnd={event => {
      if (event.target === event.currentTarget && event.animationName === 'program-portrait-out') onRemove();
    }}>
    {portrait ? <PaperImage paper="print" className="program-portrait-image" src={portrait} fit="contain" />
      : fallback ? <Art art={fallback} box={[0, 0, 100, 100]} basis={[100, 100]} /> : name}
  </button>;
}
