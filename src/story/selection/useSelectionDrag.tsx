import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { animalCardSize } from '../../components/cards/cardLayout';
import { cardPresentation } from '../../components/cards/cardArrangement';
import type { ProgramSlots, SelectionCard } from './programSelection';

type Point = { x: number; y: number };
type Grab = { card: SelectionCard; source: HTMLElement; pointer: number; origin: Point };
type Floating = {
  card: SelectionCard;
  point: Point;
  width: number;
  height: number;
  offset: Point;
  slot: number | null;
  settle?: Point;
};

export function useSelectionDrag(slots: ProgramSlots, onPlace: (slot: number, id: string) => void, enabled: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const grabbed = useRef<Grab | null>(null);
  const current = useRef<Floating | null>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const [floating, setFloating] = useState<Floating | null>(null);

  function show(next: Floating | null) {
    current.current = next;
    setFloating(next);
  }

  function findSlot(x: number, y: number) {
    const elements = root.current?.querySelectorAll<HTMLElement>('[data-program-slot]');
    if (!elements) return null;
    for (const element of Array.from(elements)) {
      const index = Number(element.dataset.programSlot);
      const rect = element.getBoundingClientRect();
      if (slots[index] === null && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        return { index, rect };
      }
    }
    return null;
  }

  function grab(event: PointerEvent<HTMLElement>, card: SelectionCard) {
    if (!enabled || event.button !== 0 || grabbed.current || current.current || slots.includes(card.id) || !slots.includes(null)) return;
    event.preventDefault();
    const source = event.currentTarget;
    grabbed.current = { card, source, pointer: event.pointerId, origin: { x: event.clientX, y: event.clientY } };
    source.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const grip = grabbed.current;
    if (!grip || grip.pointer !== event.pointerId) return;
    const x = event.clientX, y = event.clientY;
    let state = current.current;
    if (!state) {
      if (Math.hypot(x - grip.origin.x, y - grip.origin.y) < cardPresentation.dragThreshold) return;
      const preview = grip.source.matches('[data-inspection-source]')
        ? document.querySelector('.card-inspection .animal-art-card') : null;
      const box = (preview ?? grip.source.querySelector('.card-lift-motion') ?? grip.source).getBoundingClientRect();
      state = {
        card: grip.card, width: box.width, height: box.height, point: { x: box.x, y: box.y },
        offset: { x: grip.origin.x - box.x, y: grip.origin.y - box.y }, slot: null,
      };
    }
    show({
      ...state,
      point: { x: x - state.offset.x, y: y - state.offset.y },
      slot: findSlot(x, y)?.index ?? null,
    });
  }

  function release(event: PointerEvent<HTMLDivElement>, cancel = false) {
    const grip = grabbed.current;
    if (!grip || grip.pointer !== event.pointerId) return;
    grabbed.current = null;
    if (grip.source.hasPointerCapture(event.pointerId)) grip.source.releasePointerCapture(event.pointerId);
    const state = current.current;
    if (!state) return;
    const target = !cancel && enabled ? findSlot(event.clientX, event.clientY) : null;
    const origin = grip.source.getBoundingClientRect();
    const settle = target ? {
      x: target.rect.x + (target.rect.width - state.width) / 2,
      y: target.rect.y + (target.rect.height - state.height) / 2,
    } : { x: origin.x, y: origin.y };
    show({ ...state, slot: target?.index ?? null, settle });
  }

  useLayoutEffect(() => {
    const state = floating;
    if (!state?.settle || !flyer.current) return;
    const { x, y } = state.settle;
    // Keep layout, hover and pointer-following motion on separate elements.
    const animation = flyer.current.animate([
      { transform: 'translate(0, 0)' },
      { transform: `translate(${x - state.point.x}px, ${y - state.point.y}px)` },
    ], {
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : state.slot === null ? 220 : 160,
      easing: cardPresentation.easing,
      fill: 'forwards',
    });
    animation.finished.then(() => {
      if (state.slot !== null) onPlace(state.slot, state.card.id);
      show(null);
    }, () => {});
    return () => animation.cancel();
  }, [floating, onPlace]);

  const overlay = floating && createPortal(
    <div ref={flyer} className="selection-drag-preview" aria-hidden="true"
      style={{ left: floating.point.x, top: floating.point.y, width: floating.width, height: floating.height }}>
      <AnimalCard animalId={floating.card.id} level={floating.card.level} status={floating.card.status}
        scale={floating.width / animalCardSize.width} inspectable={false} />
    </div>, document.body,
  );

  return { root, grab, move, release, overlay, floating };
}
