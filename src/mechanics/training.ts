import { changeGold } from './gold';
import { recordRunStatistic } from '../state/runStatistics';
import { animalsById, type Growth } from '../data/animals';
import { tierPrices } from '../data/economy';
import type { Session } from '../state/session';

export function animalGrowth(game: Session, id: string): Growth {
  const growth = game.growth?.[id];
  return growth === 2 || growth === 3 ? growth : 1;
}

export function canTrain(game: Session, id: string): boolean {
  const health = game.injuries?.[id]?.state;
  return Object.hasOwn(animalsById, id) && game.owned.includes(id) &&
    animalGrowth(game, id) < 3 && health !== 'injured' && health !== 'dead' && !game.souls?.includes(id);
}

export function trainingRoster(game: Session): string[] {
  // Keep the acquisition order in the save, including after a card returns from the stage.
  return [...new Set(game.owned)].filter(id => {
    const price = trainingPrice(game, id);
    return price !== null && game.gold >= price;
  });
}

export function trainingPrice(game: Session, id: string): number | null {
  if (!canTrain(game, id)) return null;
  return tierPrices[animalsById[id].tier][animalGrowth(game, id) === 1 ? 'growth2' : 'growth3'];
}

export function trainAnimal(game: Session, id: string): Session {
  const price = trainingPrice(game, id);
  const paid = price === null ? null : changeGold(game, -price);
  if (!paid) return game;
  const growth = animalGrowth(game, id) === 1 ? 2 : 3;
  return { ...paid, statistics: recordRunStatistic(game, 'training'), growth: { ...game.growth, [id]: growth } };
}
