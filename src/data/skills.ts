export const skills = ['火技', '叠罗汉', '接抛球', '小丑', '平衡', '空中吊环', '变魔术'] as const;
export type Skill = typeof skills[number] | '可爱';
