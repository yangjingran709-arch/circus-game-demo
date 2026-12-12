import type { PointerEvent } from 'react';
import { animalCardFrameRight, animalCardSize } from '../../components/cards/cardLayout';
import { referenceScale } from '../layout';
import { CardFan } from '../../components/cards/CardFan';
import type { SelectionCard } from './programSelection';
import { selectionLayout } from './layout';

const handCurve = { spread: 1.5, arc: 16, angle: 6 };
const { first, last, top, rowPaddingTop, width, inset, normalStep, paperWidth } = selectionLayout.cards;
const cardWidth = width * referenceScale;
const cardHeight = cardWidth * animalCardSize.height / animalCardSize.width;
// Keep the historical card span and reserve the original space for the inspection paper.
const firstX = first * referenceScale;
const lastX = Math.min(last * referenceScale, 1920 - inset - paperWidth - 10 - cardWidth * animalCardFrameRight);
const selectionHand = { left: firstX - cardWidth * .15, width: lastX - firstX + cardWidth * 1.3,
  right: 'auto', top: top * referenceScale + rowPaddingTop };

export function SelectionCardList({ cards, carryLimit, ready, paused, dragging, onGrab, onArrive, training = false }: {
  cards: SelectionCard[];
  training?: boolean;
  dragging?: string;
  onGrab: (event: PointerEvent<HTMLElement>, card: SelectionCard) => void;
  carryLimit: number;
  ready: boolean;
  paused: boolean;
  onArrive?: () => void;
}) {
  const byId = new Map(cards.map(card => [card.id, card]));
  return <section className="selection-card-queue" aria-label="可选动物" data-carry-limit={carryLimit}
    data-ready={ready && !paused} data-drag-active={!!dragging}
    onAnimationEnd={event => { if (event.target === event.currentTarget) onArrive?.(); }}>
    <div className="selection-hand" style={training ? undefined : selectionHand}>
      <CardFan animals={cards} height={training ? 225 : cardHeight} exposure={0}
        curve={training ? handCurve : { ...handCurve, preferredStep: normalStep * referenceScale }} leftInFront
        dragging={dragging} interactive={ready && !paused} inspectionInset={selectionLayout.cards.inset}
        onGrab={(event, id) => {
          const card = byId.get(id);
          if (card) onGrab(event, card);
        }} />
    </div>
  </section>;
}
