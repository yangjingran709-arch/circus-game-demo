import type { CSSProperties } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { animalCardSize } from '../../components/cards/cardLayout';
import type { AnimalStatus } from '../../data/animals';
import { referenceScale } from '../layout';
import { selectionCardLeft, selectionLayout } from './layout';

export function SelectionCardList({ cards, carryLimit, ready, onArrive }: {
  cards: { id: string; status: AnimalStatus }[];
  carryLimit: number;
  ready: boolean;
  onArrive: () => void;
}) {
  return <section className="selection-card-queue" aria-label="可选动物" data-carry-limit={carryLimit} data-ready={ready}
    onAnimationEnd={event => { if (event.target === event.currentTarget) onArrive(); }}>
    {cards.map(({ id, status }, index) =>
      <AnimalCard key={id} animalId={id} level={1} status={status} liftOnHover inspectable={ready}
        data-inspection-canvas-inset={selectionLayout.cards.inset}
        scale={selectionLayout.cards.width * referenceScale / animalCardSize.width}
        style={{
          left: selectionCardLeft(index, cards.length), top: selectionLayout.cards.top * referenceScale,
          '--card-rest-layer': cards.length - index, '--card-display-layer': cards.length + 1,
        } as CSSProperties} />)}
  </section>;
}
