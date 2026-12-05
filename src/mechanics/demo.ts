import { animals, animalsById } from '../data/animals';
import { skills } from '../data/skills';

function sample<T>(items: readonly T[], count: number): T[] {
  const pool = [...items];
  return Array.from({ length: Math.min(count, pool.length) }, () =>
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
  );
}

export function popularSkills(night: number, owned: string[]) {
  const available = night <= 3 ? skills.filter(skill => owned.some(id => animalsById[id].skill === skill)) : skills;
  return sample(available, 3);
}

// 页面样例使用简单无放回抽取，正式档位权重及保底规则在接入经营机制时实现。
export function recruitSamples(owned: string[], count: number) {
  return sample(animals.filter(animal => !owned.includes(animal.id)), count).map(animal => animal.id);
}
