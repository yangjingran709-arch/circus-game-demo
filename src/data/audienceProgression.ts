// Audience ability availability follows recruit tiers. The prototype shop itself
// still draws from its existing pool.
export const audienceProgression = [
  { firstNight: 1, abilityTier: 0, ownedBias: 4, comboChance: 0, tagChance: .2, tagWeight: 1, challengeSeats: 1 },
  { firstNight: 3, abilityTier: 1, ownedBias: 3, comboChance: .3, tagChance: .5, tagWeight: 1, challengeSeats: 1 },
  { firstNight: 6, abilityTier: 2, ownedBias: 2.5, comboChance: .55, tagChance: .65, tagWeight: 2, challengeSeats: 2 },
  { firstNight: 9, abilityTier: 3, ownedBias: 2, comboChance: .7, tagChance: .8, tagWeight: 2, challengeSeats: 2 },
  { firstNight: 12, abilityTier: 4, ownedBias: 1.75, comboChance: .85, tagChance: .9, tagWeight: 2, challengeSeats: 2 },
] as const;
