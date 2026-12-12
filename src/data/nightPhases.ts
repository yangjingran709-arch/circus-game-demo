export const nightPhases = ['入夜', '深夜', '午夜'] as const;
export type NightPhase = typeof nightPhases[number];

const phaseRatios = [
  { throughNight: 2, ratios: [.60, .35, .05] },
  { throughNight: 4, ratios: [.50, .35, .15] },
  { throughNight: 6, ratios: [.40, .35, .25] },
  { throughNight: 9, ratios: [.30, .35, .35] },
  { throughNight: 12, ratios: [.25, .30, .45] },
  { throughNight: 15, ratios: [.20, .25, .55] },
] as const;

// Same order as audienceGroups in the design document.
export const phaseWeightMultipliers = {
  入夜: [1.3, 1.2, 1, .7, .5, .5],
  深夜: [1, 1, 1, 1, 1, 1],
  午夜: [.6, .8, 1.1, 1.3, 1.5, 1.5],
} as const;

export function nightPhaseRatios(night: number) {
  return (phaseRatios.find(item => night <= item.throughNight) ?? phaseRatios[phaseRatios.length - 1]).ratios;
}

export function nightPhaseAt(night: number, progress: number): NightPhase {
  const [early, middle] = nightPhaseRatios(night);
  return progress < early ? '入夜' : progress < early + middle ? '深夜' : '午夜';
}
