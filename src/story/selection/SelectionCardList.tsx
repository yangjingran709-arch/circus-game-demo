import type { PointerEvent } from 'react';
import { CardFan } from '../../components/cards/CardFan';
import type { SelectionCard } from './programSelection';
import { selectionLayout } from './layout';

const handCurve = { spread: 1.5, arc: 16, angle: 6 };

export function SelectionCardList({ cards, carryLimit, ready, paused, dragging, onGrab, onArrive }: {
  cards: SelectionCard[];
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
    <div className="selection-hand">
      <CardFan animals={cards} height={225} exposure={0} curve={handCurve} leftInFront
        dragging={dragging} interactive={ready && !paused} inspectionInset={selectionLayout.cards.inset}
        onGrab={(event, id) => {
          const card = byId.get(id);
          if (card) onGrab(event, card);
        }} />
    </div>
  </section>;
}
