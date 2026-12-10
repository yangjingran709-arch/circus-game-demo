import { mothSelfBurn } from '../data/animalFears';
import type { Session } from '../state/session';

export function applyMothStageExposure(game: Session, secondsOnStage: number): Session {
  const { animalId, stageSeconds, injuriesBeforeDeath } = mothSelfBurn;
  if (secondsOnStage < stageSeconds || !game.stage.includes(animalId) ||
    game.mothBurn?.lastBurnNight === game.night) return game;

  const injuries = (game.mothBurn?.injuries ?? 0) + 1;
  const mothBurn = { injuries, lastBurnNight: game.night };
  if (injuries < injuriesBeforeDeath) return { ...game, mothBurn };

  return {
    ...game,
    mothBurn,
    owned: game.owned.filter(id => id !== animalId),
    carried: game.carried.filter(id => id !== animalId),
    stage: game.stage.map(id => id === animalId ? null : id),
  };
}
