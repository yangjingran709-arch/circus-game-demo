import { animalsById } from '../data/animals';
import type { Session } from './session';

export interface RunStatistics {
  earnedGold: number;
  training: number;
  healing: number;
  summoning: number;
  sacrifice: number;
  acquired: string[];
}

export function readRunStatistics(game: Session): RunStatistics {
  const saved = game.statistics;
  const count = (value: number | undefined) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const acquired = Array.isArray(saved?.acquired) ? saved.acquired : Object.keys(game.injuries ?? {});
  return {
    earnedGold: count(saved?.earnedGold),
    training: count(saved?.training),
    healing: count(saved?.healing),
    summoning: count(saved?.summoning),
    sacrifice: count(saved?.sacrifice),
    acquired: [...new Set([...acquired, ...game.owned].filter(id => Object.hasOwn(animalsById, id)))],
  };
}

export function recordRunStatistic(game: Session, key: Exclude<keyof RunStatistics, 'acquired'>, amount = 1) {
  const statistics = readRunStatistics(game);
  statistics[key] += amount;
  return statistics;
}

export function recordAcquisition(game: Session, ids: string[]) {
  const statistics = readRunStatistics(game);
  return { ...statistics, acquired: [...new Set([...statistics.acquired, ...ids])] };
}
