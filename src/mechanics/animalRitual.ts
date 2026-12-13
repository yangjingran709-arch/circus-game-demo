import { changeGold } from './gold';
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
  if ((game.souls?.length ?? 0) >= 2) return game;
  const paid = changeGold(game, -cost);
  if (!paid) return game;
  return { ...paid, statistics: recordRunStatistic(game, 'summoning'), souls: [...(game.souls ?? []), id] };
}

export function beginSacrifice(game: Session, target: string, donor: string): Session {
  if (game.night < ritualNight || game.pendingSacrifice || !soulEligibleAnimals.has(target) ||
      game.injuries?.[target]?.state !== 'dead' || !game.souls?.includes(target) ||
      donor === target || !game.owned.includes(donor) || game.injuries[donor] || game.souls.includes(donor)) return game;
  return {
    ...game, pendingSacrifice: { target, donor },
    injuries: { ...game.injuries, [donor]: { state: 'injured', source: 'sacrifice', night: game.night } },
  };
}

export function finishSacrifice(game: Session, target: string): Session {
  if (game.pendingSacrifice?.target !== target || game.injuries?.[target]?.state !== 'dead' ||
      !game.souls?.includes(target)) return game;
  const injuries = { ...game.injuries };
  delete injuries[target];
  const { pendingSacrifice: _pending, ...rest } = game;
  return {
    ...rest, statistics: recordRunStatistic(game, 'sacrifice'), injuries,
    souls: game.souls.filter(id => id !== target), owned: game.owned.filter(id => id !== target),
    carried: game.carried.filter(id => id !== target), stage: game.stage.map(id => id === target ? null : id),
  };
}
