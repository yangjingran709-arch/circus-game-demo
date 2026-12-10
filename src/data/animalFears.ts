import { animalsById } from './animals';

export const animalCounters: Readonly<Record<string, readonly string[]>> = {
  frog: ['firefly'],
  nightjar: ['beetle'],
  bat: ['firefly'],
  viper: ['frog'],
  owl: ['aye-aye', 'bushbaby'],
  panther: ['aardvark', 'wombat'],
};

export const mothSelfBurn = {
  animalId: 'moth',
  stageSeconds: 30,
  burnsPerNight: 1,
  injuriesBeforeDeath: 2,
  fear: '我每隔30秒就会灼伤自己',
} as const;

export function animalFear(animalId: string) {
  if (animalId === mothSelfBurn.animalId) return mothSelfBurn.fear;

  const enemies = Object.entries(animalCounters)
    .filter(([, victims]) => victims.includes(animalId))
    .map(([enemy]) => animalsById[enemy].name);
  return enemies.length ? `别让我紧挨${enemies.join('、')}，求您了` : '您不用为我担心。';
}
