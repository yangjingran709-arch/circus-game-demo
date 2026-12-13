import { changeGold } from './gold';
import { recordRunStatistic } from '../state/runStatistics';
import { animalCounters, mothSelfBurn, soulEligibleAnimals } from '../data/animalFears';
import { animalsById, type AnimalStatus } from '../data/animals';
import { treatmentPrice } from '../data/economy';
import type { Session } from '../state/session';

export type Injury = { state: 'injured' | 'dead'; source: string; night: number };

export function isSummonedSoul(game: Session, id: string) {
  return soulEligibleAnimals.has(id) && game.injuries?.[id]?.state === 'dead' && game.souls?.includes(id) === true;
}

export function cardHealth(game: Session, id: string): AnimalStatus {
  if (isSummonedSoul(game, id)) return '灵魂';
  return game.injuries?.[id]?.state === 'injured' ? '伤残' : '健康';
}

export function removeDeadAnimals(game: Session): Session {
  const living = (id: string) => game.injuries?.[id]?.state !== 'dead';
  return { ...game, owned: game.owned.filter(living), carried: game.carried.filter(id => living(id) || isSummonedSoul(game, id)),
    offers: game.offers.filter(living), stage: game.stage.map(id => id && (living(id) || isSummonedSoul(game, id)) ? id : null) };
}

function applyHits(game: Session, hits: Map<string, string>): Session {
  if (!hits.size) return game;
  const injuries = { ...game.injuries };
  for (const [id, source] of hits) {
    if (injuries[id]?.state === 'dead') continue;
    injuries[id] = { state: injuries[id] ? 'dead' : 'injured', source, night: game.night };
  }
  return removeDeadAnimals({ ...game, injuries });
}

function adjacentCounters(game: Session, stage: Session['stage']) {
  const pairs: [string, string][] = [];
  for (const [slot, attacker] of stage.entries()) {
    if (!attacker || isSummonedSoul(game, attacker)) continue;
    for (const [target, victim] of stage.entries()) {
      const distance = Math.abs(slot % 2 - target % 2) + Math.abs(Math.floor(slot / 2) - Math.floor(target / 2));
      if (victim && !isSummonedSoul(game, victim) && distance === 1 && animalCounters[attacker]?.includes(victim)) pairs.push([attacker, victim]);
    }
  }
  return pairs;
}

export function placeOnStage(game: Session, stage: Session['stage']): Session {
  if (stage.every((id, slot) => id === game.stage[slot])) return game;
  const previous = new Set(adjacentCounters(game, game.stage).map(pair => pair.join(':')));
  const hits = new Map<string, string>();
  for (const [attacker, victim] of adjacentCounters(game, stage)) {
    if (!previous.has(`${attacker}:${victim}`) && !hits.has(victim)) hits.set(victim, attacker);
  }
  return applyHits({ ...game, stage }, hits);
}

export function burnMoth(game: Session, elapsedMs: number): Session {
  const { animalId, stageSeconds } = mothSelfBurn;
  if (elapsedMs < stageSeconds * 1000 || !game.carried.includes(animalId) ||
      game.mothBurnNight === game.night || game.injuries?.[animalId]) return game;
  return applyHits({ ...game, mothBurnNight: game.night }, new Map([[animalId, 'self-burn']]));
}

export function canTreatAnimal(game: Session, id: string) {
  return game.owned.includes(id) && game.injuries?.[id]?.state === 'injured' && !game.souls?.includes(id);
}

export function beginTreatment(game: Session, id: string): Session {
  if (game.pendingTreatment || !canTreatAnimal(game, id)) return game;
  const paid = changeGold(game, -treatmentPrice);
  return paid ? { ...paid, pendingTreatment: id } : game;
}

export function finishTreatment(game: Session, id: string): Session {
  if (game.pendingTreatment !== id) return game;
  const { pendingTreatment: _pending, ...rest } = game;
  if (!canTreatAnimal(game, id)) return changeGold(rest, treatmentPrice) ?? rest;
  const injuries = { ...game.injuries };
  delete injuries[id];
  return { ...rest, statistics: recordRunStatistic(game, 'healing'), injuries };
}

export function healAnimal(game: Session, id: string): Session {
  const paid = beginTreatment(game, id);
  return paid === game ? game : finishTreatment(paid, id);
}
