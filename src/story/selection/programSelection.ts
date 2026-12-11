import type { AnimalStatus, Growth } from '../../data/animals';
import { getCardArtwork } from '../../components/cards/cardArtwork';
import { tags, type Tag } from '../../data/tags';

export type SelectionCard = { id: string; status: AnimalStatus; level: Growth };
export type ProgramSlots = (string | null)[];

export function placeInProgram(slots: ProgramSlots, slot: number, id: string) {
  if (slots[slot] !== null || slots.includes(id)) return slots;
  return slots.map((existing, index) => index === slot ? id : existing);
}

export function removeFromProgram(slots: ProgramSlots, slot: number) {
  return slots.map((id, index) => index === slot ? null : id);
}

export function programTagTotals(slots: ProgramSlots, cards: ReadonlyMap<string, SelectionCard>) {
  const totals = Object.fromEntries(tags.map(tag => [tag, 0])) as Record<Tag, number>;
  for (const id of new Set(slots)) {
    const card = id ? cards.get(id) : undefined;
    if (!card || card.status === '灵魂') continue;
    const artwork = getCardArtwork(card.id, card.status);
    for (const { tag, count } of artwork?.attributes ?? []) totals[tag] += count;
  }
  return totals;
}
