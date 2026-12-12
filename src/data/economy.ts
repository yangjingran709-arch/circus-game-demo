export const startingGold = 500;
export const seatUpgradePrice = (upgradedCount: number) => 300 + 100 * upgradedCount;
export const tierPrices = [
  { recruit: 100, growth2: 75, growth3: 150, heal: 60, summon: 75, sacrifice: 25 },
  { recruit: 180, growth2: 120, growth3: 240, heal: 100, summon: 130, sacrifice: 45 },
  { recruit: 300, growth2: 190, growth3: 380, heal: 170, summon: 210, sacrifice: 75 },
  { recruit: 480, growth2: 300, growth3: 600, heal: 270, summon: 320, sacrifice: 120 },
  { recruit: 750, growth2: 450, growth3: 900, heal: 420, summon: 500, sacrifice: 180 },
];
