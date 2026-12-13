import { isSummonedSoul } from './animalHealth';
import { carryLimit, levels, stageSize } from '../data/levels';
import type { Session } from '../state/session';

export function selectionRoster(game: Session) {
  const owned = [...new Set(game.owned)];
  const eligible = [...new Set([...owned, ...(game.souls ?? []).filter(id => isSummonedSoul(game, id))])];
  const carried = [...new Set(game.carried)].filter(id => eligible.includes(id)).slice(0, carryLimit);
  const openStageSlots = levels[game.night - 1].stage;
  const onStage = [...new Set(openStageSlots.flatMap(slot => {
    const id = game.stage[slot];
    return id && carried.includes(id) ? [id] : [];
  }))].slice(0, stageSize);

  return {
    owned, eligible, carried, onStage,
    limits: { carry: carryLimit, stage: openStageSlots.length, maximumStage: stageSize },
    programSlots: Array<string | null>(carryLimit).fill(null),
  };
}
