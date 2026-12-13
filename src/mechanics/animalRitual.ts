import { recordRunStatistic } from '../state/runStatistics';
import { soulEligibleAnimals } from '../data/animalFears';
import { animalsById } from '../data/animals';
import { tierPrices } from '../data/economy';
import { ritualNight } from '../data/levels';
import type { Session } from '../state/session';

export function summonSoul(game: Session, id: string) {
  if (game.night < ritualNight || !soulEligibleAnimals.has(id) || !Object.hasOwn(animalsById, id) ||
      game.injuries?.[id]?.state !== 'dead' || game.souls?.includes(id)) return game;
  const cost = tierPrices[animalsById[id].tier].summon;
  if (game.gold < cost || (game.souls?.length ?? 0) >= 2) return game;
  return { ...game, statistics: recordRunStatistic(game, 'summoning'), gold: game.gold - cost, souls: [...(game.souls ?? []), id] };
}

export function sacrificeForRecruitment(game: Session, target: string, donors: string[]): Session {
  if (game.night < ritualNight || game.injuries?.[target]?.state !== 'dead' ||
      !game.souls?.includes(target) || donors.length !== 2 || donors[0] === donors[1] ||
      donors.some(id => !game.owned.includes(id) || !!game.injuries?.[id] || game.souls?.includes(id))) return game;

  const injuries = { ...game.injuries };
  delete injuries[target];
  for (const id of donors) injuries[id] = { state: 'injured', source: 'sacrifice', night: game.night };
  return {
    ...game, statistics: recordRunStatistic(game, 'sacrifice'), injuries, souls: game.souls.filter(id => id !== target),
    owned: game.owned.filter(id => id !== target),
    carried: game.carried.filter(id => id !== target), stage: game.stage.map(id => id === target ? null : id),
  };
}
