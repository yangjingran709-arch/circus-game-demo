import { animalsById } from './animals';

export const animalCounters: Readonly<Record<string, readonly string[]>> = {
  frog: ['firefly'],
  nightjar: ['firefly', 'moth'],
  bat: ['moth'],
  viper: ['frog'],
  owl: ['aye-aye', 'bushbaby'],
  panther: ['aardvark', 'wombat'],
};

export const soulEligibleAnimals = new Set(Object.values(animalCounters).flat());

export const mothSelfBurn = {
  animalId: 'moth',
  stageSeconds: 30,
  fear: '我每晚第30秒可能会灼伤自己',
} as const;

export function animalFear(animalId: string) {
  if (animalId === mothSelfBurn.animalId) return mothSelfBurn.fear;

  const enemies = Object.entries(animalCounters)
    .filter(([, victims]) => victims.includes(animalId))
    .map(([enemy]) => animalsById[enemy].name);
  return enemies.length ? `别让我紧挨${enemies.join('、')}，求您了` : '您不用为我担心。';
}
