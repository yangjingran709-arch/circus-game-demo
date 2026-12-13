import type { Session } from '../../state/session';
import { replaceLegacyObjectives } from './objectives';
import type { PerformanceState } from './state';

const key = 'circus-performance-objectives-v1';
type LegacyPerformanceSnapshot = { runId: string; state: PerformanceState; spentIncome: number };
export type PerformanceRecord = {
  state?: PerformanceState;
  // Seat spending is already reflected in Session.gold. Legacy saves only tracked advances.
  seatSpending: number;
};

export function loadLegacyPerformanceSnapshot(game: Session): LegacyPerformanceSnapshot | null {
  if (!game.performanceRunId) return null;
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null') as LegacyPerformanceSnapshot | null;
    if (data?.runId !== game.performanceRunId || !Number.isSafeInteger(data.state?.income) ||
        !Number.isSafeInteger(data.spentIncome) || data.spentIncome < 0) return null;
    const { state } = data;
    const objectives = replaceLegacyObjectives(game, state.objectives);
    if (objectives === state.objectives) return data;
    const objectiveStart = state.objectiveStart?.filter(goal => goal.kind !== 'calm');
    return { ...data, state: { ...state, objectives, objectiveStart } };
  } catch {
    return null;
  }
}
