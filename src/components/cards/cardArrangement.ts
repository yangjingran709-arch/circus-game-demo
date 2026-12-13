import type { CSSProperties } from 'react';

const fanExposure = [0.85, 0.85, 0.85, 0.85, 0.75, 0.65, 0.55, 0.48, 0.42, 0.36, 0.32];

export const cardPresentation = {
  lift: 0.19,
  cardHeight: 212,
  rowItemWidth: 270,
  panelMaxWidth: 244,
  riseMs: 250,
  returnMs: 220,
  purchaseExitMs: 330,
  reducedPurchaseExitMs: 170,
  dragThreshold: 8,
  purchaseExitEasing: 'cubic-bezier(.42,0,.62,1)',
  purchaseReflowMs: 300,
  purchaseReflowEasing: 'cubic-bezier(.25,.46,.45,.94)',
  raiseDelayMs: 55,
  lowerDelayMs: 185,
  easing: 'cubic-bezier(.28,.08,.24,1)',
} as const;

export const cardMotionStyle = {
  '--card-rise-offset': `${-cardPresentation.lift * 100}%`,
  '--card-rise': `${cardPresentation.riseMs}ms`,
  '--card-return': `${cardPresentation.returnMs}ms`,
  '--card-motion-easing': cardPresentation.easing,
} as CSSProperties;

export function rowGap(count: number) {
  if (count <= 3) return 24;
  if (count <= 5) return 20;
  if (count === 6) return 16;
  if (count <= 8) return 12;
  if (count <= 10) return 8;
  return 5;
}

export function fanLayout(count: number, width: number, available: number, { spread = 1, arc = 23, angle = 8, preferredStep, edgeAllowance = 1.3 }: { spread?: number; arc?: number; angle?: number; preferredStep?: number; edgeAllowance?: number } = {}) {
  const exposure = fanExposure[count] ?? 3.2 / count;
  const step = Math.max(0, Math.min(preferredStep ?? width * Math.min(.9, exposure * spread), (available - width * edgeAllowance) / Math.max(1, count - 1)));
  return Array.from({ length: count }, (_, index) => {
    const offset = index - (count - 1) / 2;
    const fraction = offset / Math.max(2, (count - 1) / 2);
    return { x: offset * step, y: fraction ** 2 * arc, angle: fraction * angle };
  });
}
