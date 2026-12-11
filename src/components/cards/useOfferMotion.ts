import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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

export function useOfferMotion() {
  const root = useRef<HTMLDivElement>(null);
  const flight = useRef<Animation | null>(null);
  const reflows = useRef(new Map<HTMLElement, Animation>());
  const previous = useRef<Map<string, Point> | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    const animations = reflows.current;
    return () => {
      flight.current?.cancel();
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
      const clear = () => {
        if (reflows.current.get(card) === animation) reflows.current.delete(card);
      };
      animation.finished.then(clear, clear);
    }
  }, [leaving]);

  function purchase(id: string, card: HTMLElement, commit: () => void) {
    const group = root.current;
    if (!group || flight.current) return;
    const bounds = card.getBoundingClientRect();
    const scale = group.getBoundingClientRect().width / group.offsetWidth;
    // A card may be bought while it is still moving into a vacated slot.
    reflows.current.get(card)?.cancel();
    const rest = card.getBoundingClientRect();
    const x = (bounds.x - rest.x) / scale;
    const y = (bounds.y - rest.y) / scale;
    const exitY = y - (Math.max(0, bounds.bottom) + 24) / scale;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animation = card.animate([{ translate: `${x}px ${y}px` }, { translate: `${x}px ${exitY}px` }], {
      duration: reduced ? 0 : cardPresentation.purchaseExitMs, easing: cardPresentation.easing, fill: 'forwards',
    });
    flight.current = animation;
    setLeaving(id);
    commit();
    animation.finished.then(() => {
      previous.current = offerPositions(group, id);
      flight.current = null;
      setLeaving(null);
    }, () => {
      flight.current = null;
    });
  }

  return { root, leaving, purchase };
}
