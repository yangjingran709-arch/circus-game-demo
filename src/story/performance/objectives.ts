import { animalsById } from '../../data/animals';
import type { AudienceProfile } from '../../data/audienceProfiles';
import { levels } from '../../data/levels';
import { audienceSeatIds } from '../../data/audienceSeats';
import { cardHealth } from '../../mechanics/animalHealth';
import { patienceRate, stagePatienceContext, type AudienceMember } from '../../mechanics/audiencePatience';
import { createNightAudience } from '../../mechanics/nightAudience';
import { animalGrowth } from '../../mechanics/training';
import type { Session } from '../../state/session';
import { programTagTotals } from '../selection/programSelection';

type Metric = 'gold' | 'admitted' | 'satisfied';
type AudienceId = AudienceProfile['id'];
type Count = { target: number; progress: number; complete: boolean };
type CountGoal = Count & { kind: Metric };
type AudienceGoal = Count & { kind: 'audience'; audience: AudienceId };
type LegacyGoal = Count & { kind: 'calm' };
export type NightObjective = CountGoal | AudienceGoal | LegacyGoal;
export type AudienceReceipts = Partial<Record<AudienceId, number>>;

const audienceChallenges = {
  儿童: { label: '小看客的欢笑', from: 1 },
  农夫: { label: '农夫的掌声', from: 1 },
  士兵: { label: '士兵的喝彩', from: 6 },
  商人: { label: '商人的认可', from: 6 },
  国王: { label: '国王的赏识', from: 11 },
  批评家: { label: '挑剔的目光', from: 11 },
} satisfies Partial<Record<AudienceId, { label: string; from: number }>>;

function challengeFor(id: AudienceId) {
  return audienceChallenges[id as keyof typeof audienceChallenges];
}

function count(kind: Metric, target: number): CountGoal {
  return { kind, target, progress: 0, complete: false };
}

function audienceGoal(game: Session, random: () => number): AudienceGoal | undefined {
  const level = levels[game.night - 1];
  const ids = game.carried.length ? game.carried : game.owned;
  const roster = [...new Set(ids)].filter(id => animalsById[id] && game.injuries?.[id]?.state !== 'dead')
    .map(id => ({ id, level: animalGrowth(game, id), status: cardHealth(game, id) }));
  const cards = new Map(roster.map(card => [card.id, card]));
  const opening = createNightAudience(game, '入夜').members;
  const eligible = new Map<AudienceId, number>();

  function canSatisfy(profile: AudienceMember, seat: number) {
    const upgraded = game.seats.includes(audienceSeatIds[seat]);
    const entry = profile.patience + (upgraded ? 15 : 0);
    // Leave time for the curtain and changes to the performing lineup.
    function fastEnough(lineup: typeof roster) {
      const totals = programTagTotals(lineup.map(card => card.id), cards);
      const stage = stagePatienceContext(lineup, totals);
      return patienceRate(profile, stage, upgraded) * (level.seconds - 15) >= 100 - entry;
    }
    if (!fastEnough(roster)) return false;
    const slots = level.stage.length;
    if (roster.length <= slots) return true;
    const lineup: typeof roster = [];
    function findLineup(start: number): boolean {
      if (lineup.length === slots) return fastEnough(lineup);
      for (let index = start; index <= roster.length - (slots - lineup.length); index++) {
        lineup.push(roster[index]);
        if (findLineup(index + 1)) return true;
        lineup.pop();
      }
      return false;
    }
    return findLineup(0);
  }

  opening.forEach(({ profile }, seat) => {
    const challenge = challengeFor(profile.id);
    if (!challenge || game.night < challenge.from || (!game.performanceTutorialComplete && seat === 0)) return;
    if (canSatisfy(profile, seat)) eligible.set(profile.id, (eligible.get(profile.id) ?? 0) + 1);
  });
  const candidates = [...eligible].flatMap(([id, available]) => {
    const challenge = challengeFor(id);
    // Keep a spare opening guest for repeat targets, and cap extreme challenges at one.
    const target = challenge.from < 11 && game.night >= challenge.from + 2 && available >= 3 ? 2 : 1;
    return Array.from({ length: challenge.from === 1 ? 1 : challenge.from === 6 ? 3 : 5 }, () => ({ id, target }));
  });
  if (!candidates.length) return undefined;
  const { id, target } = candidates[Math.floor(random() * candidates.length)];
  return { kind: 'audience', audience: id, target, progress: 0, complete: false };
}

export function createObjectives(game: Session, random = Math.random): NightObjective[] {
  const { night } = game;
  const { seats, target } = levels[night - 1];
  const objectives: NightObjective[] = [count('gold', Math.round(target * .25 / 5) * 5)];
  const specific = audienceGoal(game, random);
  if (specific) objectives.push(specific);
  else if (night >= 4) objectives.push(count('satisfied', 2 + Math.floor((night - 4) / 3)));
  if (night >= 9 && specific) objectives.push(random() < .5
    ? count('admitted', seats + Math.floor(night / 3))
    : count('satisfied', 2 + Math.floor((night - 4) / 3)));
  return objectives;
}

export function replaceLegacyObjectives(game: Session, objectives: NightObjective[]) {
  if (!objectives.some(goal => goal.kind === 'calm')) return objectives;
  const retained = objectives.filter(goal => goal.kind !== 'calm');
  if (retained.length && objectives.some(goal => goal.kind === 'calm' && goal.complete)) return retained;
  // Retire the old requirement while preserving every other saved goal and its progress.
  const replacement = audienceGoal(game, () => .5);
  if (replacement && !retained.some(goal => goal.kind === 'audience')) return [...retained, replacement];
  return retained.length ? retained : createObjectives(game, () => .5);
}

export function objectiveKey(goal: NightObjective) {
  return goal.kind === 'audience' ? `audience-${goal.audience}` : goal.kind;
}

export function advanceObjectives(
  objectives: NightObjective[],
  stats: Record<Metric, number> & { audience?: AudienceReceipts },
  previous: NightObjective[] = [],
): NightObjective[] {
  return objectives.map(goal => {
    if (goal.complete || goal.kind === 'calm') return goal;
    const baseline = previous.find(item => objectiveKey(item) === objectiveKey(goal))?.progress ?? 0;
    const current = goal.kind === 'audience' ? stats.audience?.[goal.audience] ?? 0 : stats[goal.kind];
    const progress = Math.min(goal.target, baseline + current);
    return { ...goal, progress, complete: progress >= goal.target };
  });
}

export function describeObjective(goal: NightObjective) {
  const progress = `${goal.progress}/${goal.target}`;
  const status = goal.kind === 'calm' ? '已停用' : goal.complete ? '已完成' : '未完成';

  switch (goal.kind) {
    case 'gold':
      return {
        name: '累计获得金币', condition: `本夜从观众处累计赚取 ${goal.target} 金币`,
        detail: '观众入场费和满意离场打赏计入累计收入。消费和失窃不减少此目标的进度。',
        progress, status,
      };
    case 'admitted':
      return {
        name: '观众入场', condition: `本夜让 ${goal.target} 名观众入座`,
        detail: '观众完成入座即计数，同一座位后续入座的观众也会计入。',
        progress, status,
      };
    case 'satisfied':
      return {
        name: '满意离场', condition: `本夜让 ${goal.target} 名观众耐心达 +100 后离场`,
        detail: '观众的耐心条正向充满后离场才计数。负向满格离场不计。',
        progress, status,
      };
    case 'audience': {
      const levelHint = goal.audience === '批评家' ? '，且至少一名符合偏好的演员达到 3 阶'
        : goal.audience === '国王' ? '，且至少一名符合偏好的演员达到 2 阶' : '';
      return {
        name: challengeFor(goal.audience)?.label ?? goal.audience,
        condition: `本夜让 ${goal.target} 名${goal.audience}耐心达 +100 并付费离场`,
        detail: `悬停在观众头像上查看偏好，安排符合偏好的演员上场${levelHint}。只计入付费离场的${goal.audience}。`,
        progress, status,
      };
    }
    case 'calm':
      return { name: '旧版耐心挑战', condition: '旧存档中的目标，已停用。', detail: '', progress, status };
  }
}

export function objectiveText(goal: NightObjective) {
  const { name, condition, detail, progress, status } = describeObjective(goal);
  return `${name} · ${condition} · ${progress} · ${status}${detail ? `。 ${detail}` : ''}`;
}
