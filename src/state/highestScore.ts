import { useSyncExternalStore } from 'react';

export const highestScoreKey = 'circus-highest-score-v1';
const scoreChanged = 'circus-highest-score-changed';
let sessionScore: number | null = null;

function isScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function readHighestScore(): number | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(highestScoreKey) ?? 'null');
    if (isScore(saved)) return sessionScore === null ? saved : Math.max(saved, sessionScore);
  } catch {
    // Keep the in-memory record if browser storage is unavailable.
  }
  return sessionScore;
}

/** Called by a future scoring system when it produces a valid result. */
export function recordScore(score: number): number | null {
  const previous = readHighestScore();
  if (!isScore(score) || (previous !== null && score <= previous)) return previous;
  sessionScore = score;
  try {
    localStorage.setItem(highestScoreKey, JSON.stringify(score));
  } catch {
    // The record remains available for the rest of this browser session.
  }
  window.dispatchEvent(new Event(scoreChanged));
  return score;
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === highestScoreKey || event.key === null) onChange();
  }

  window.addEventListener(scoreChanged, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(scoreChanged, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function useHighestScore() {
  return useSyncExternalStore(subscribe, readHighestScore);
}
