import { audience, audienceGroups } from './audience';
import type { Skill } from './skills';

type Group = typeof audienceGroups[number];
export type SpecialInterest = 'curiosity' | 'spirits';
type ProfileDefaults = {
  group: Group;
  weight: number;
  preferences: readonly Skill[];
  special?: SpecialInterest;
};

// Prototype defaults for fields the original audience table does not define.
// Weights are relative within a group. The nightly group shares come from levels.ts.
const prototypeDefaults: Record<string, ProfileDefaults> = {
  儿童: { group: '儿童', weight: 1, preferences: ['火技', '小丑'] },
  农夫: { group: '低苛刻', weight: 1, preferences: ['叠罗汉', '平衡'] },
  小偷: { group: '低苛刻', weight: 1, preferences: ['接抛球', '小丑'] },
  商人: { group: '中苛刻', weight: 1, preferences: ['接抛球', '变魔术'] },
  主教: { group: '中苛刻', weight: 1, preferences: ['平衡', '变魔术'] },
  士兵: { group: '中苛刻', weight: 1, preferences: ['火技', '叠罗汉'] },
  国王: { group: '极度苛刻', weight: 1, preferences: ['火技', '空中吊环'] },
  批评家: { group: '极度苛刻', weight: 1, preferences: ['平衡', '空中吊环'] },
  猎奇: { group: '猎奇', weight: 1, preferences: ['小丑', '变魔术'], special: 'curiosity' },
  灵媒: { group: '灵媒', weight: 1, preferences: ['变魔术', '空中吊环'], special: 'spirits' },
};

export const audienceProfiles = audience.map(person => ({ ...person, ...prototypeDefaults[person.name] }));
export type AudienceProfile = typeof audienceProfiles[number];
