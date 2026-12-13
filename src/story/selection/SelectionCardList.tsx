import type { PointerEvent } from 'react';
import { animalCardSize } from '../../components/cards/cardLayout';
import { referenceScale } from '../layout';
import { CardFan } from '../../components/cards/CardFan';
import type { SelectionCard } from './programSelection';
import { selectionLayout } from './layout';

const { width, inset, normalStep } = selectionLayout.cards;
const cardHeight = width * referenceScale * animalCardSize.height / animalCardSize.width;
const selectionHand = { left: 538, right: 32, top: 805 };
const trainingHand = { left: 482, right: 20, top: 809 };
const selectionCurve = { arc: 53, angle: 30, preferredStep: normalStep * referenceScale, edgeAllowance: 1.55 };
const trainingCurve = { arc: 38, angle: 20, preferredStep: 164 * referenceScale, edgeAllowance: 1.5 };

export function SelectionCardList({ cards, carryLimit, ready, paused, dragging, hits, onActivate, onGrab, onArrive, training = false }: {
  cards: SelectionCard[];
  training?: boolean;
  dragging?: string;
  hits?: ReadonlySet<string>;
  onActivate?: (id: string) => void;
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
    <div className="selection-hand" style={training ? trainingHand : selectionHand}>
      <CardFan animals={cards} height={cardHeight} exposure={0}
        curve={training ? trainingCurve : selectionCurve} straightenOnHover leftInFront
        dragging={dragging} hits={hits} onActivate={onActivate} interactive={ready && !paused} inspectionInset={inset}
        onGrab={(event, id) => {
          const card = byId.get(id);
          if (card) onGrab(event, card);
        }} />
    </div>
  </section>;
}
