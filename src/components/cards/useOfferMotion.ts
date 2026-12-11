import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { cardPresentation } from './cardArrangement';

type Point = { x: number; y: number };

function offerPositions(root: HTMLElement, except: string) {
  const points = new Map<string, Point>();
  for (const card of Array.from(root.querySelectorAll<HTMLElement>('[data-animal-id]'))) {
    const id = card.dataset.animalId!;
    if (id === except) continue;
    const { x, y } = card.getBoundingClientRect();
    points.set(id, { x, y });
  }
  return points;
}

type Drag = { pointer: number; card: HTMLElement; start: Point; overlay?: HTMLElement };

function offerOverlay(card: HTMLElement, group: HTMLElement) {
  const bounds = card.getBoundingClientRect();
  const scale = group.getBoundingClientRect().width / group.offsetWidth;
  const overlay = document.createElement('div');
  overlay.className = 'animal-card-row offer-flight';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.inert = true;
  overlay.style.left = `${bounds.x}px`;
  overlay.style.top = `${bounds.y}px`;
  overlay.style.width = `${bounds.width / scale}px`;
  overlay.style.height = `${bounds.height / scale}px`;
  overlay.style.scale = String(scale);
  overlay.style.setProperty('--card-row-width', overlay.style.width);
  overlay.style.setProperty('--card-lift-room', getComputedStyle(card).getPropertyValue('--card-lift-room'));
  const copy = card.cloneNode(true) as HTMLElement;
  const liveMotion = card.querySelector<HTMLElement>('.card-lift-motion');
  const copiedMotion = copy.querySelector<HTMLElement>('.card-lift-motion');
  if (liveMotion && copiedMotion) {
    const preview = card.querySelector('[data-inspection-source]') && document.querySelector('.card-inspection .animal-art-card');
    const slotY = liveMotion.parentElement!.getBoundingClientRect().y;
    copiedMotion.style.translate = preview
      ? `0 ${(preview.getBoundingClientRect().y - slotY) / scale}px`
      : getComputedStyle(liveMotion).translate;
    copiedMotion.style.transition = 'none';
  }
  copy.removeAttribute('data-animal-id');
  copy.querySelector('[data-inspection-source]')?.removeAttribute('data-inspection-source');
  overlay.append(copy);
  document.body.append(overlay);
  return overlay;
}

function animateOverlay(overlay: HTMLElement, to: Point, duration: number, easing: string) {
  return overlay.animate([
    { translate: getComputedStyle(overlay).translate },
    { translate: `${to.x}px ${to.y}px` },
  ], {
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : duration,
    easing,
    fill: 'forwards',
  });
}

function outsideOfferArea(group: HTMLElement, point: Point) {
  const cards = Array.from(group.querySelectorAll<HTMLElement>('[data-animal-id]'), card => card.getBoundingClientRect());
  if (!cards.length) return false;
  return point.x < Math.min(...cards.map(card => card.left)) || point.x > Math.max(...cards.map(card => card.right))
    || point.y < Math.min(...cards.map(card => card.top)) || point.y > Math.max(...cards.map(card => card.bottom));
}

export function useOfferMotion() {
  const root = useRef<HTMLDivElement>(null);
  const flight = useRef<Animation | null>(null);
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);
  const reflows = useRef(new Map<HTMLElement, Animation>());
  const previous = useRef<Map<string, Point> | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [reflowing, setReflowing] = useState(false);

  useEffect(() => {
    const animations = reflows.current;
    return () => {
      flight.current?.cancel();
      drag.current?.overlay?.remove();
      for (const animation of animations.values()) animation.cancel();
    };
  }, []);

  useLayoutEffect(() => {
    const group = root.current;
    if (leaving || !group || !previous.current) return;
    const from = previous.current;
    previous.current = null;
    const scale = group.getBoundingClientRect().width / group.offsetWidth;
    // Read every destination before starting animations so layout is measured once.
    const moves = Array.from(group.querySelectorAll<HTMLElement>('[data-animal-id]')).map(card => {
      reflows.current.get(card)?.cancel();
      const start = from.get(card.dataset.animalId!);
      const end = card.getBoundingClientRect();
      return { card, x: start ? (start.x - end.x) / scale : 0, y: start ? (start.y - end.y) / scale : 0 };
    });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const { card, x, y } of moves) {
      if (Math.abs(x) < .5 && Math.abs(y) < .5) continue;
      const animation = card.animate([{ translate: `${x}px ${y}px` }, { translate: '0px 0px' }], {
        duration: cardPresentation.purchaseReflowMs, easing: cardPresentation.easing,
      });
      reflows.current.set(card, animation);
      setReflowing(true);
      const clear = () => {
        if (reflows.current.get(card) === animation) reflows.current.delete(card);
        if (reflows.current.size === 0) setReflowing(false);
      };
      animation.finished.then(clear, clear);
    }
  }, [leaving]);

  function finishMotion(overlay: HTMLElement, animation: Animation, complete?: () => void) {
    flight.current = animation;
    animation.finished.then(() => {
      overlay.remove();
      complete?.();
      flight.current = null;
      setLeaving(null);
    }, () => {
      overlay.remove();
      flight.current = null;
    });
  }

  function fly(card: HTMLElement, group: HTMLElement, overlay: HTMLElement, onExit?: () => void) {
    const id = card.dataset.animalId!;
    const shifted = overlay.getBoundingClientRect();
    // Pin the viewport snapshot first, then animate only its vertical offset.
    // Hover translation stays frozen on the cloned artwork inside this layer.
    const scale = overlay.style.scale;
    const rest = `translateY(0px) scale(${scale})`;
    const exit = `translateY(${-(Math.max(0, shifted.bottom) + 24)}px) scale(${scale})`;
    overlay.dataset.purchasing = 'true';
    overlay.style.left = `${shifted.left}px`;
    overlay.style.top = `${shifted.top}px`;
    overlay.style.translate = 'none';
    overlay.style.scale = 'none';
    overlay.style.transform = rest;
    setLeaving(id);
    const animation = overlay.animate([{ transform: rest }, { transform: exit }], {
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? cardPresentation.reducedPurchaseExitMs : cardPresentation.purchaseExitMs,
      easing: cardPresentation.purchaseExitEasing,
      fill: 'forwards',
    });
    finishMotion(overlay, animation, () => {
      previous.current = offerPositions(group, id);
      onExit?.();
    });
  }

  function purchase(card: HTMLElement, commit: () => void, fromPointer: boolean) {
    const group = root.current;
    if (!group || flight.current || drag.current || reflows.current.size || (fromPointer && dragged.current)) return;
    const overlay = offerOverlay(card, group);
    fly(card, group, overlay);
    commit();
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || flight.current || drag.current || reflows.current.size || !(event.target instanceof Element)
      || event.target.closest('button')) return;
    const card = event.target.closest<HTMLElement>('[data-animal-id]');
    if (!card) return;
    dragged.current = false;
    drag.current = { pointer: event.pointerId, card, start: { x: event.clientX, y: event.clientY } };
    card.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    const group = root.current;
    if (!current || !group || current.pointer !== event.pointerId) return;
    const x = event.clientX - current.start.x;
    const y = event.clientY - current.start.y;
    if (!current.overlay) {
      if (Math.hypot(x, y) < cardPresentation.dragThreshold) return;
      dragged.current = true;
      current.overlay = offerOverlay(current.card, group);
      reflows.current.get(current.card)?.cancel();
      setLeaving(current.card.dataset.animalId!);
    }
    current.overlay.style.translate = `${x}px ${y}px`;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>, remove?: (id: string) => void) {
    const current = drag.current;
    const group = root.current;
    if (!current || !group || current.pointer !== event.pointerId) return;
    drag.current = null;
    const { overlay, card } = current;
    if (card.hasPointerCapture(event.pointerId)) card.releasePointerCapture(event.pointerId);
    if (!overlay) return;
    const point = { x: event.clientX, y: event.clientY };
    if (remove && outsideOfferArea(group, point)) {
      fly(card, group, overlay, () => remove(card.dataset.animalId!));
      return;
    }
    const slot = card.getBoundingClientRect();
    const copiedMotion = overlay.querySelector<HTMLElement>('.card-lift-motion');
    if (copiedMotion) {
      copiedMotion.animate([{ translate: copiedMotion.style.translate }, { translate: '0px 0px' }], {
        duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : cardPresentation.returnMs,
        easing: cardPresentation.easing, fill: 'forwards',
      });
    }
    const animation = animateOverlay(overlay, {
      x: slot.x - parseFloat(overlay.style.left),
      y: slot.y - parseFloat(overlay.style.top),
    }, cardPresentation.returnMs, cardPresentation.easing);
    finishMotion(overlay, animation);
  }

  return { root, leaving, busy: leaving !== null || reflowing, purchase, startDrag, moveDrag, endDrag };
}
