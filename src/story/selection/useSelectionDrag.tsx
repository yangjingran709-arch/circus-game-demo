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
  returning?: boolean;
};

export function useSelectionDrag(slots: ProgramSlots, onPlace: (slot: number, id: string) => void, enabled: boolean, onRemove?: (id: string) => void, replace = false) {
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
      if (!replace && slots[index] !== null) continue;
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) continue;
      if (element.dataset.dropShape === 'rounded-stage') {
        const horizontal = (x - rect.left) / rect.width - .5;
        const vertical = Math.max(0, Math.abs((y - rect.top) / rect.height - .5) - .09);
        if ((horizontal / .5) ** 2 + (vertical / .41) ** 2 > 1) continue;
      }
      return { index, rect: element.querySelector('[data-drop-landing]')?.getBoundingClientRect() ?? rect };
    }
    return null;
  }

  function grab(event: PointerEvent<HTMLElement>, card: SelectionCard) {
    if (!enabled || event.button !== 0 || grabbed.current || current.current) return;
    if (slots.includes(card.id) ? !onRemove : !replace && !slots.includes(null)) return;
    event.preventDefault();
    const source = event.currentTarget;
    grabbed.current = { card, source, pointer: event.pointerId, origin: { x: event.clientX, y: event.clientY } };
    source.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const grip = grabbed.current;
    if (!grip || grip.pointer !== event.pointerId) return;
    const x = event.clientX, y = event.clientY;
    let state = current.current;
    if (!state) {
      // Capture fixes the card identity on pointerdown; the threshold only starts its visual drag.
      if (Math.hypot(x - grip.origin.x, y - grip.origin.y) < cardPresentation.dragThreshold) return;
      const preview = grip.source.matches('[data-inspection-source]')
        ? document.querySelector('.card-inspection .animal-art-card') : null;
      const motion = (grip.source.querySelector('.card-lift-motion') ?? grip.source).getBoundingClientRect();
      const visible = preview?.parentElement?.getBoundingClientRect() ?? motion;
      const left = visible.x + (visible.width - motion.width) / 2;
      const top = visible.y + (visible.height - motion.height) / 2;
      state = {
        card: grip.card, width: motion.width, height: motion.height, point: { x: left, y: top },
        offset: { x: grip.origin.x - left, y: grip.origin.y - top }, slot: null,
      };
    }
    show({
      ...state,
      point: { x: x - state.offset.x, y: y - state.offset.y },
      slot: slots.includes(grip.card.id) ? null : findSlot(x, y)?.index ?? null,
    });
  }

  function release(event: PointerEvent<HTMLElement>, cancel = false) {
    const grip = grabbed.current;
    if (!grip || grip.pointer !== event.pointerId) return;
    grabbed.current = null;
    if (grip.source.hasPointerCapture(event.pointerId)) grip.source.releasePointerCapture(event.pointerId);
    const state = current.current;
    if (!state) return;
    const canDrop = !cancel && enabled;
    const onStage = slots.includes(grip.card.id);
    const hand = onStage && canDrop
      ? root.current?.querySelector('[data-card-return-zone]')?.getBoundingClientRect()
      : undefined;
    const returning = !!hand && event.clientX >= hand.left && event.clientX <= hand.right &&
      event.clientY >= hand.top && event.clientY <= hand.bottom;
    const target = canDrop && !onStage ? findSlot(event.clientX, event.clientY) : null;
    const origin = grip.source.getBoundingClientRect();
    const settle = target ? {
      x: target.rect.x + (target.rect.width - state.width) / 2,
      y: target.rect.y + (target.rect.height - state.height) / 2,
    } : returning ? {
      x: event.clientX - state.width / 2,
      y: hand.top + 36,
    } : { x: origin.x, y: origin.y };
    show({ ...state, slot: target?.index ?? null, settle, returning });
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
      if (state.returning) onRemove?.(state.card.id);
      show(null);
    }, () => {});
    return () => animation.cancel();
  }, [floating, onPlace, onRemove]);

  const overlay = floating && createPortal(
    <div ref={flyer} className="selection-drag-preview" data-drag-animal={floating.card.id} aria-hidden="true"
      style={{ left: floating.point.x, top: floating.point.y, width: floating.width, height: floating.height }}>
      <AnimalCard animalId={floating.card.id} level={floating.card.level} status={floating.card.status}
        scale={floating.width / animalCardSize.width} inspectable={false} />
    </div>, document.body,
  );

  return { root, grab, move, release, overlay, floating };
}
