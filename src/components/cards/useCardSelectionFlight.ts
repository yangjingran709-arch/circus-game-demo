import { useEffect, useRef, useState } from 'react';
import { playCardFlight } from './cardFlight';

export function useCardSelectionFlight() {
  const flights = useRef(new Map<string, Animation>());
  const [flying, setFlying] = useState<string[]>([]);

  useEffect(() => {
    const active = flights.current;
    return () => {
      for (const animation of active.values()) animation.cancel();
    };
  }, []);

  function launch(id: string, anchor: HTMLElement) {
    if (flights.current.has(id)) return;
    const original = anchor.querySelector<HTMLElement>('.animal-art-card');
    if (!original) return;
    const inspected = anchor.matches('[data-inspection-source]') || original.matches('[data-inspection-source]');
    const source = (inspected && document.querySelector<HTMLElement>('.card-inspection .animal-art-card')) || original;
    const motion = source.querySelector<HTMLElement>(':scope > .card-lift-motion');
    const { x, y, width, height } = (motion ?? source).getBoundingClientRect();
    const overlay = document.createElement('div');
    overlay.className = 'offer-flight';
    overlay.inert = true;
    overlay.setAttribute('aria-hidden', 'true');
    Object.assign(overlay.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });

    const copy = source.cloneNode(true) as HTMLElement;
    copy.classList.remove('story-recruitment-card');
    copy.removeAttribute('data-inspection-source');
    Object.assign(copy.style, { width: '100%', height: '100%' });
    const copiedMotion = copy.querySelector<HTMLElement>(':scope > .card-lift-motion');
    if (copiedMotion) {
      copiedMotion.style.translate = 'none';
      copiedMotion.style.transition = 'none';
    }
    const turn = copy.querySelector<HTMLElement>('.animal-art-turn');
    if (turn) turn.style.animation = 'none';

    overlay.append(copy);
    document.body.append(overlay);
    const animation = playCardFlight(overlay);
    flights.current.set(id, animation);
    setFlying(ids => [...ids, id]);
    animation.finished.then(() => {
      overlay.remove();
      flights.current.delete(id);
      setFlying(ids => ids.filter(item => item !== id));
    }, () => {
      overlay.remove();
      flights.current.delete(id);
    });
  }

  return { flying, launch };
}
