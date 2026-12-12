import type { Session } from '../state/session';
import { burnMoth } from './animalHealth';

export function applyMothStageExposure(game: Session, secondsOnStage: number): Session {
  return burnMoth(game, secondsOnStage * 1000);
}
