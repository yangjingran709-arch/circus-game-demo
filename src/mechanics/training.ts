import { animalsById, type Growth } from '../data/animals';
import { tierPrices } from '../data/economy';
import type { Session } from '../state/session';

export function animalGrowth(game: Session, id: string): Growth {
  const growth = game.growth?.[id];
  return growth === 2 || growth === 3 ? growth : 1;
}

export function trainingPrice(game: Session, id: string): number | null {
  const animal = animalsById[id];
  const growth = animalGrowth(game, id);
  if (!animal || !game.owned.includes(id) || game.injuries?.[id] || game.souls?.includes(id) || growth === 3) return null;
  return tierPrices[animal.tier][growth === 1 ? 'growth2' : 'growth3'];
}

export function trainAnimal(game: Session, id: string): Session {
  const price = trainingPrice(game, id);
  if (price === null || game.gold < price) return game;
  const growth = animalGrowth(game, id) === 1 ? 2 : 3;
  return { ...game, gold: game.gold - price, growth: { ...game.growth, [id]: growth } };
}
