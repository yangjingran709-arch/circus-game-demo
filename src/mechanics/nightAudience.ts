import { animals, type Animal } from '../data/animals';
import { mothSelfBurn } from '../data/animalFears';
import { audienceGroups } from '../data/audience';
import { audienceProfiles, type AudienceProfile } from '../data/audienceProfiles';
import { audienceProgression } from '../data/audienceProgression';
import { levels } from '../data/levels';
import { phaseWeightMultipliers, type NightPhase } from '../data/nightPhases';
import type { Skill } from '../data/skills';
import { tags, type Tag } from '../data/tags';
import type { Session } from '../state/session';

type TagRequirement = { tag: Tag; count: number };
type Preferences = { preferences: Skill[]; tagRequirements: TagRequirement[] };
export type NightAudience = {
  night: number;
  members: { profile: AudienceProfile & Preferences; share: number }[];
  popular: readonly Skill[];
};

type AudienceInput = Pick<Session, 'night' | 'popular' | 'owned' | 'audienceSeed' | 'mothBurn'>;

function matchesTag(animal: Animal, tag: Tag) {
  return animal.tags.includes(`${tag}×2`) ? 2 : Number(animal.tags.includes(tag));
}

// Separate streams keep crowd size and difficulty independent of preference draws.
function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(items: readonly T[], weight: (item: T) => number, roll: number): T {
  const weights = items.map(weight);
  let remaining = roll * weights.reduce((sum, value) => sum + value, 0);
  for (const [index, item] of items.entries()) {
    remaining -= weights[index];
    if (remaining < 0) return item;
  }
  return items[items.length - 1];
}

export function audienceWeights(night: number, phase?: NightPhase) {
  return levels[night - 1].composition.map((weight, index) =>
    weight * (phase ? phaseWeightMultipliers[phase][index] : 1));
}

export function audienceArrivalTimes(seed: number, night: number, count: number) {
  const roll = seededRandom(seed ^ Math.imul(night, 0x517cc1b7));
  return Array.from({ length: count }, () => roll() * 3000).sort((a, b) => a - b);
}

export function createNightAudience(
  { night, popular, owned, audienceSeed = 0, mothBurn }: AudienceInput,
  phase?: NightPhase,
): NightAudience {
  const { seats } = levels[night - 1];
  const progress = [...audienceProgression].reverse().find(stage => night >= stage.firstNight)!;
  const unlocked = animals.filter(animal => animal.tier <= progress.abilityTier);
  const available = animals.filter(animal => owned.includes(animal.id) &&
    (animal.id !== mothSelfBurn.animalId || (mothBurn?.injuries ?? 0) < mothSelfBurn.injuriesBeforeDeath ||
      mothBurn?.lastBurnNight === night));
  const unlockedSkills = [...new Set(unlocked.map(animal => animal.skill))];
  const unlockedTags = tags.filter(tag => unlocked.some(animal => matchesTag(animal, tag)));
  const ownedSkills = new Set(available.map(animal => animal.skill));
  const ownedTags = new Map(tags.map(tag => [tag, available.reduce((sum, animal) => sum + matchesTag(animal, tag), 0)]));
  const supportedSkills = unlockedSkills.filter(skill => ownedSkills.has(skill));
  const crowdRoll = seededRandom(audienceSeed ^ Math.imul(night, 0x9e3779b9));
  const preferenceRoll = seededRandom(audienceSeed ^ Math.imul(night, 0x85ebca6b));
  const count = Math.max(1, seats - Number(crowdRoll() < .35));
  let challenges = 0;
  let weightedTagAssigned = false;

  function preferences(profile: AudienceProfile): Preferences {
    const limit = challenges >= progress.challengeSeats && supportedSkills.length > 0;
    const harder = profile.group !== '儿童' && profile.group !== '低苛刻';
    const combined = harder && preferenceRoll() < progress.comboChance;
    const requiredSkills = profile.group === '儿童' ? 1 : profile.group === '极度苛刻' ? 3 : 2;
    const skillPool = limit && supportedSkills.length >= requiredSkills ? supportedSkills : unlockedSkills;
    const chooseSkill = (pool: Skill[]) => pickWeighted(pool, skill =>
      (ownedSkills.has(skill) ? progress.ownedBias : 1) *
      (profile.preferences.includes(skill) ? 2 : 1) * (popular.includes(skill) ? 1.2 : 1), preferenceRoll());
    const firstSkill = chooseSkill(skillPool);
    const preferences = [firstSkill];
    const tagRequirements: TagRequirement[] = [];
    const remaining = skillPool.filter(skill => skill !== firstSkill);
    while (!profile.special && preferences.length < requiredSkills && remaining.length) {
      const next = chooseSkill(remaining);
      preferences.push(next);
      remaining.splice(remaining.indexOf(next), 1);
    }

    if (preferenceRoll() < progress.tagChance) {
      const pool = [...unlockedTags];
      const tagCount = combined && night >= 9 ? 2 : 1;
      for (let index = 0; index < tagCount && pool.length; index++) {
        // Reserve weighted tag requirements for a small subset of the crowd.
        const count = combined && !weightedTagAssigned ? progress.tagWeight : 1;
        weightedTagAssigned ||= count > 1;
        const supported = pool.filter(tag => ownedTags.get(tag)! >= count);
        const candidates = limit && supported.length ? supported : pool;
        const tag = pickWeighted(candidates, value => ownedTags.get(value)! >= count ? progress.ownedBias : 1, preferenceRoll());
        tagRequirements.push({ tag, count });
        pool.splice(pool.indexOf(tag), 1);
      }
    }
    if (preferences.some(skill => !ownedSkills.has(skill)) ||
      tagRequirements.some(({ tag, count }) => ownedTags.get(tag)! < count)) challenges++;
    return { preferences, tagRequirements };
  }

  const weights = audienceWeights(night, phase);
  const groups = audienceGroups.map((group, index) => ({ group, weight: weights[index] }));
  const members = Array.from({ length: count }, (_, seat) => {
    // One draw per interval gives variety without volatile all-easy/all-hard nights.
    const { group } = pickWeighted(groups, item => item.weight, (seat + crowdRoll()) / count);
    const profiles = audienceProfiles.filter(profile => profile.group === group);
    const profile = pickWeighted(profiles, candidate => candidate.weight, crowdRoll());
    return { profile: { ...profile, ...preferences(profile) }, share: 1 / count };
  });
  for (let index = members.length - 1; index > 0; index--) {
    const next = Math.floor(crowdRoll() * (index + 1));
    [members[index], members[next]] = [members[next], members[index]];
  }
  return { night, popular, members };
}
