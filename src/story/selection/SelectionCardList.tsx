import type { CSSProperties, PointerEvent } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { animalCardSize } from '../../components/cards/cardLayout';
import type { SelectionCard } from './programSelection';
import { referenceScale } from '../layout';
import { selectionCardLeft, selectionLayout } from './layout';

export function SelectionCardList({ cards, carryLimit, ready, paused, dragging, onGrab, onArrive, position }: {
  cards: SelectionCard[];
  dragging?: string;
  onGrab: (event: PointerEvent<HTMLElement>, card: SelectionCard) => void;
  carryLimit: number;
  ready: boolean;
  paused: boolean;
  position?: (index: number, count: number) => { left: number; top: number };
  onArrive: () => void;
}) {
  return <section className="selection-card-queue" aria-label="可选动物" data-carry-limit={carryLimit} data-ready={ready}
    onAnimationEnd={event => { if (event.target === event.currentTarget) onArrive(); }}>
    {cards.map((card, index) =>
      <AnimalCard key={card.id} animalId={card.id} level={card.level} status={card.status}
        liftOnHover inspectable={ready && !paused && !dragging}
        data-selection-card={card.id} data-dragging={dragging === card.id || undefined}
        onPointerDown={event => onGrab(event, card)}
        data-inspection-canvas-inset={selectionLayout.cards.inset}
        scale={selectionLayout.cards.width * referenceScale / animalCardSize.width}
        style={{
          ...(position?.(index, cards.length) ?? { left: selectionCardLeft(index, cards.length), top: selectionLayout.cards.top * referenceScale }),
          '--card-rest-layer': cards.length - index, '--card-display-layer': cards.length + 1,
        } as CSSProperties} />)}
  </section>;
}
