import { levels } from '../../data/levels';

type Metric = 'gold' | 'admitted' | 'satisfied';
type CountGoal = { kind: Metric; target: number; progress: number; complete: boolean };
type WindowGoal = { kind: 'calm'; target: number; progress: number; complete: boolean; failed: boolean };
export type NightObjective = CountGoal | WindowGoal;

export function createObjectives(night: number, random = Math.random): NightObjective[] {
  const { seats, target } = levels[night - 1];
  const count = (kind: Metric, amount: number): CountGoal => ({ kind, target: amount, progress: 0, complete: false });
  const objectives: NightObjective[] = [random() < .5
    ? count('admitted', seats + Math.floor(night / 3))
    : count('gold', Math.round(target * .25 / 5) * 5)];
  if (night >= 4) objectives.push(count('satisfied', 2 + Math.floor((night - 4) / 3)));
  if (night >= 9) objectives.push({
    kind: 'calm', target: 15 + Math.floor((night - 9) / 2) * 5, progress: 0, complete: false, failed: false,
  });
  return objectives;
}

export function advanceObjectives(
  objectives: NightObjective[],
  stats: Record<Metric, number>,
  timing?: { at: number; duration: number; unhappy: boolean },
  previous: NightObjective[] = [],
): NightObjective[] {
  return objectives.map(goal => {
    if (goal.complete) return goal;
    if (goal.kind !== 'calm') {
      const baseline = previous.find(item => item.kind === goal.kind)?.progress ?? 0;
      const progress = Math.min(goal.target, baseline + stats[goal.kind]);
      return { ...goal, progress, complete: progress >= goal.target };
    }
    if (!timing || goal.failed) return goal;
    const from = timing.duration - goal.target * 1000;
    if (timing.at <= from) return goal;
    const progress = Math.min(goal.target, (timing.at - from) / 1000);
    return {
      ...goal, progress, failed: timing.unhappy,
      complete: !timing.unhappy && timing.at >= timing.duration,
    };
  });
}


// A clean final window must be earned within a single performance.
export function retryObjectives(objectives: NightObjective[]): NightObjective[] {
  return objectives.map(goal => goal.kind === 'calm' && !goal.complete
    ? { ...goal, progress: 0, failed: false } : goal);
}

export function objectiveText(goal: NightObjective) {
  if (goal.kind === 'calm') {
    const status = goal.failed ? '未达成' : `${Math.floor(goal.progress)}/${goal.target}`;
    return `末${goal.target}秒无不满离场 ${status}`;
  }
  const label = goal.kind === 'gold' ? '累计获得金币' : goal.kind === 'admitted' ? '招待观众' : '满意离场';
  return `${label} ${goal.progress}/${goal.target}`;
}
