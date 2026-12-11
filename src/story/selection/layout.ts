import { animalCardFrameRight } from '../../components/cards/cardLayout';
import { referenceScale } from '../layout';

export const selectionLayout = {
  background: [0, 0, 2048],
  vendor: [75, 266, 448],
  note: [75, 721, 455],
  dialogue: [419, 180, 410],
  nameplate: [371, 158, 179],
  program: [550, 318, 1360],
  finish: [645, 760, 276],
  slotColumns: [651, 831, 1007, 1187, 1374],
  slotRows: [425, 589],
  slotWidth: 126,
  cards: { first: 973, last: 1695, top: 817, width: 306, paperWidth: 168, inset: 24 },
} as const;

export const selectionMotion = { fadeOut: 320, fadeIn: 340, panels: 440, cards: 550 } as const;

export function selectionCardLeft(index: number, count: number) {
  const { first, last, width, paperWidth, inset } = selectionLayout.cards;
  const firstX = first * referenceScale;
  // Keep a fixed right endpoint with room for the attached information panel.
  const lastX = Math.min(last * referenceScale, 1920 - inset - paperWidth - 10 - width * referenceScale * animalCardFrameRight);
  return count === 1 ? (firstX + lastX) / 2 : firstX + index * (lastX - firstX) / (count - 1);
}
