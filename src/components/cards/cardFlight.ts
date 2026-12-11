import { cardPresentation } from './cardArrangement';

export function playCardFlight(overlay: HTMLElement) {
  const bounds = overlay.getBoundingClientRect();
  const scale = overlay.style.scale || '1';
  const rest = `translateY(0px) scale(${scale})`;
  const exit = `translateY(${-(Math.max(0, bounds.bottom) + 24)}px) scale(${scale})`;
  overlay.dataset.purchasing = 'true';
  overlay.style.left = `${bounds.left}px`;
  overlay.style.top = `${bounds.top}px`;
  overlay.style.translate = 'none';
  overlay.style.scale = 'none';
  overlay.style.transform = rest;
  return overlay.animate([{ transform: rest }, { transform: exit }], {
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches
      ? cardPresentation.reducedPurchaseExitMs : cardPresentation.purchaseExitMs,
    easing: cardPresentation.purchaseExitEasing,
    fill: 'forwards',
  });
}
