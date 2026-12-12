import type { Session } from '../../state/session';
import type { PerformanceState } from './state';

const key = 'circus-performance-objectives-v1';
type PerformanceSnapshot = { runId: string; state: PerformanceState; spentIncome: number };

export function loadPerformanceSnapshot(game: Session): PerformanceSnapshot | null {
  if (!game.performanceRunId) return null;
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null') as PerformanceSnapshot | null;
    return data?.runId === game.performanceRunId ? data : null;
  } catch {
    return null;
  }
}

export function savePerformanceSnapshot(runId: string, state: PerformanceState, spentIncome: number) {
  try {
    localStorage.setItem(key, JSON.stringify({ runId, state, spentIncome }));
  } catch {
    // The live reducer remains the source of truth when storage is unavailable.
  }
}

export function clearPerformanceSnapshot(game: Session) {
  try {
    if (loadPerformanceSnapshot(game)) localStorage.removeItem(key);
  } catch {
    // The saved checkpoint and run ID determine whether a snapshot can resume.
  }
}
