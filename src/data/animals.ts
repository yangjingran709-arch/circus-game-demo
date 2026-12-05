import type { Skill } from './skills';
import type { Tag } from './tags';

export const tiers = ['初入门槛', '平平无奇', '小有水平', '熟能生巧', '天赋怪'] as const;
export type AnimalStatus = '健康' | '伤残' | '灵魂';
export type Growth = 1 | 2 | 3;
type Entry = [string, string, Skill, (Tag | `${Tag}×2`)[]];
const groups: Entry[][] = [
  [
    ['firefly', '萤火虫', '火技', ['炫目']],
    ['bushbaby', '婴猴', '叠罗汉', ['势众']],
    ['fox', '赤狐', '接抛球', ['神技']],
    ['beetle', '独角仙', '小丑', ['怪诞']],
  ],
  [
    ['aardvark', '土豚', '平衡', ['强力']],
    ['frog', '树蛙', '空中吊环', ['神技']],
    ['gecko', '壁虎', '叠罗汉', ['势众', '炫目']],
    ['salamander', '蝾螈', '小丑', ['怪诞', '炫目']],
    ['nightjar', '夜鹰', '变魔术', ['怪诞', '神技']],
  ],
  [
    ['raccoon', '浣熊', '接抛球', ['势众', '神技']],
    ['kiwi', '几维鸟', '平衡', ['强力', '怪诞']],
    ['viper', '蝰蛇', '空中吊环', ['强力', '神技']],
    ['leopard-cat', '豹猫', '变魔术', ['神技×2']],
    ['moth', '白灯蛾', '火技', ['炫目×2']],
    ['porcupine', '豪猪', '小丑', ['怪诞', '强力']],
  ],
  [
    ['owl', '仓鸮', '变魔术', ['神技×2', '炫目']],
    ['aye-aye', '指猴', '小丑', ['怪诞×2', '势众']],
    ['wolf', '狼', '平衡', ['强力×2', '势众']],
    ['bat', '蝙蝠', '接抛球', ['势众×2', '神技']],
  ],
  [
    ['kakapo', '鸮鹦鹉', '空中吊环', ['怪诞×2', '神技']],
    ['panther', '黑豹', '火技', ['炫目', '强力×2']],
    ['wombat', '袋熊', '可爱', ['势众', '怪诞', '强力']],
  ],
];
export const animals = groups.flatMap((group, tier) =>
  group.map(([id, name, skill, tags]) => ({ id, name, skill, tags, tier })),
);
export type Animal = typeof animals[number];
export const starters = animals.filter(animal => animal.tier === 0);
export const animalsById = Object.fromEntries(animals.map(animal => [animal.id, animal]));
