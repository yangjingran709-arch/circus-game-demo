import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { useDismissCardInspection } from '../../components/cards/CardInspection';
import { animalCardSize } from '../../components/cards/cardLayout';
import type { SelectionCard } from './programSelection';
import { referenceScale } from '../layout';
import { selectionLayout } from './layout';

export function SelectionCardList({ cards, carryLimit, ready, paused, dragging, onGrab, onArrive, grid = false, origin = { left: selectionLayout.cards.first, top: selectionLayout.cards.top } }: {
  cards: SelectionCard[];
  dragging?: string;
  onGrab: (event: PointerEvent<HTMLElement>, card: SelectionCard) => void;
  carryLimit: number;
  ready: boolean;
  paused: boolean;
  grid?: boolean;
  origin?: { left: number; top: number };
  onArrive: () => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const dismiss = useDismissCardInspection();

  useEffect(() => {
    const row = viewport.current;
    if (!row || !ready || paused || dragging) return;
    function scrollRow(event: WheelEvent) {
      const target = event.target;
      if (!row || !(target instanceof Element) || event.ctrlKey ||
          (grid ? row.scrollHeight <= row.clientHeight : row.scrollWidth <= row.clientWidth)) return;
      if (!row.contains(target) && !(target.closest('.card-inspection') && row.querySelector('[data-inspection-source]'))) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? (grid ? row.clientHeight : row.clientWidth) : 1;
      if (grid) row.scrollTop += (event.deltaY || event.deltaX) * unit;
      else row.scrollLeft += (event.deltaX || event.deltaY) * unit;
    }
    window.addEventListener('wheel', scrollRow, { passive: false });
    return () => window.removeEventListener('wheel', scrollRow);
  }, [ready, paused, dragging, grid]);

  return <section className="selection-card-queue" aria-label="可选动物" data-carry-limit={carryLimit} data-ready={ready}
    onAnimationEnd={event => { if (event.target === event.currentTarget) onArrive(); }}>
    <div ref={viewport} className="selection-card-scroll" data-grid={grid || undefined} role="region" aria-label={grid ? "可滚动的训练动物卡牌" : "横向滚动动物卡牌"}
      style={{
        left: origin.left * referenceScale, top: origin.top * referenceScale,
        '--selection-card-width': `${selectionLayout.cards.width * referenceScale}px`,
      } as CSSProperties}
      tabIndex={ready && !paused ? 0 : -1}
      onScroll={event => {
        const anchor = event.currentTarget.querySelector<HTMLElement>('[data-inspection-source]');
        if (anchor && !dragging) dismiss?.(anchor);
      }}>
    {cards.map((card, index) =>
      <AnimalCard key={card.id} animalId={card.id} level={card.level} status={card.status}
        liftOnHover inspectable={ready && !paused && !dragging}
        data-selection-card={card.id} data-dragging={dragging === card.id || undefined}
        onPointerDown={event => onGrab(event, card)}
        data-inspection-canvas-inset={selectionLayout.cards.inset}
        scale={selectionLayout.cards.width * referenceScale / animalCardSize.width}
        style={{
          '--card-rest-layer': cards.length - index, '--card-display-layer': cards.length + 1,
        } as CSSProperties} />)}
    </div>
  </section>;
}
