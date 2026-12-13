import { animalsById } from '../data/animals';
import type { Skill } from '../data/skills';
import type { Tag } from '../data/tags';
import type { SelectionCard } from '../story/selection/programSelection';
import type { NightAudience } from './nightAudience';

export type AudienceMember = NightAudience['members'][number]['profile'];
type TagTotals = Readonly<Record<Tag, number>>;

const tierAbility = [100, 120, 145, 175, 210];
const growthAbility = [1, 1.45, 2];

export function atTagThreshold(count: number, base: number, two: number, four: number) {
  return count >= 4 ? four : count >= 2 ? two : base;
}

function combinedAbility(abilities: readonly number[]) {
  return [...abilities].sort((a, b) => b - a)
    .reduce((sum, value, index) => sum + value * (index === 0 ? 1 : index === 1 ? .5 : .25), 0);
}

export function stagePatienceContext(cards: readonly SelectionCard[], totals: TagTotals) {
  const skills = new Map<Skill, { ability: number; level: number }[]>();
  const injured: number[] = [];
  const spirits: number[] = [];
  for (const card of cards) {
    const animal = animalsById[card.id];
    if (card.status === '灵魂') {
      spirits.push(tierAbility[animal.tier]);
      continue;
    }
    let ability = tierAbility[animal.tier] * growthAbility[card.level - 1];
    if (card.status === '伤残') ability *= .7;
    if (animal.tags.some(tag => tag === '神技' || tag === '神技×2')) {
      ability *= atTagThreshold(totals.神技, 1, 1.2, 1.4);
    }
    if (card.status === '伤残') injured.push(ability);
    const entries = skills.get(animal.skill) ?? [];
    entries.push({ ability, level: card.level });
    skills.set(animal.skill, entries);
  }
  return { skills, injured, spirits, totals };
}

export type PatienceStage = ReturnType<typeof stagePatienceContext>;

export function patienceRate(profile: AudienceMember, stage: PatienceStage, upgraded: boolean, mediumPresent = profile.special === 'spirits') {
  const { skills, injured, totals } = stage;
  const spirits = mediumPresent ? stage.spirits : [];
  const special = profile.special === 'curiosity' ? injured : profile.special === 'spirits' ? spirits : null;
  const matches = [...new Set(profile.preferences)].flatMap(skill => {
    const entries = skills.get(skill);
    return entries?.length ? [{
      ability: combinedAbility(entries.map(entry => entry.ability)),
      level: Math.max(...entries.map(entry => entry.level)),
    }] : [];
  });
  const best = profile.group === '儿童' || profile.group === '低苛刻';
  const requiredLevel = profile.id === '国王' ? 2 : profile.id === '批评家' ? 3 : 1;
  const allTags = profile.tagRequirements.every(({ tag, count }) => totals[tag] >= count);
  const fulfilled = special ? special.length > 0 :
    matches.some(match => match.level >= requiredLevel) &&
    (best || matches.length === new Set(profile.preferences).size) && allTags;
  if (fulfilled) {
    const ability = special ? combinedAbility(special) : best ? Math.max(...matches.map(match => match.ability)) :
      matches.reduce((sum, match) => sum + match.ability, 0) / matches.length;
    return Math.min(30, profile.gain * ability / 100 * (special ? 1 : atTagThreshold(totals.强力, 1, 1.1, 1.25)));
  }
  const partial = !special && (matches.length > 0 || profile.tagRequirements.some(({ tag, count }) => totals[tag] >= count));
  const identity = profile.id === '主教' && spirits.length ? 1.25 : 1;
  return -profile.loss * (partial ? .6 : 1) * (upgraded ? .8 : 1) *
    atTagThreshold(totals.炫目, 1, .85, .7) * identity;
}
