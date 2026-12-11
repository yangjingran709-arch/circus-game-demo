import { audienceGroups } from '../data/audience';
import { audienceProfiles, type AudienceProfile } from '../data/audienceProfiles';
import { levels } from '../data/levels';
import type { Skill } from '../data/skills';

export type WeightedAudience = { profile: AudienceProfile; share: number };
export type NightAudience = { night: number; members: WeightedAudience[]; popular: readonly Skill[] };

export function createNightAudience(night: number, popular: readonly Skill[]): NightAudience {
  const { composition } = levels[night - 1];
  const total = composition.reduce((sum, share) => sum + share, 0);
  const members = audienceGroups.flatMap((group, index) => {
    const share = composition[index] / total;
    if (!share) return [];
    const profiles = audienceProfiles.filter(profile => profile.group === group);
    const groupWeight = profiles.reduce((sum, profile) => sum + profile.weight, 0);
    return profiles.map(profile => ({ profile, share: share * profile.weight / groupWeight }));
  });
  return { night, members, popular };
}
