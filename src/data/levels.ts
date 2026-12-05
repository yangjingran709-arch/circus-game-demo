export const stageSize = 6;
export const seatCount = 10;
export const carryLimit = 10;
export const ritualNight = 5;

const rows = [
  [60, 180, 60, 80, 20, 0, 0, 0, 0],
  [90, 400, 75, 65, 35, 0, 0, 0, 0],
  [120, 650, 90, 50, 40, 10, 0, 0, 0],
  [120, 850, 110, 35, 45, 20, 0, 0, 0],
  [120, 1050, 130, 24, 40, 30, 0, 3, 3],
  [120, 1250, 150, 20, 30, 35, 5, 5, 5],
  [120, 1450, 180, 15, 30, 35, 10, 5, 5],
  [120, 1650, 200, 10, 30, 35, 13, 6, 6],
  [120, 1850, 220, 10, 25, 35, 14, 8, 8],
  [120, 2100, 240, 5, 25, 35, 15, 10, 10],
  [120, 2350, 260, 5, 20, 35, 18, 11, 11],
  [120, 2600, 280, 5, 15, 35, 21, 12, 12],
  [120, 2900, 300, 0, 15, 30, 25, 15, 15],
  [120, 3200, 350, 0, 10, 30, 26, 17, 17],
  [120, 3600, 500, 0, 10, 25, 25, 20, 20],
];

export const levels = rows.map(([seconds, target, reward, ...composition], index) => ({
  night: index + 1, seconds, target, reward, composition,
  stage: index === 0 ? [0, 1, 2] : index === 1 ? [0, 1, 2, 4] : [0, 1, 2, 3, 4, 5],
  seats: index === 0 ? 4 : index === 1 ? 7 : seatCount,
  shopSize: index < 2 ? 3 : index < 5 ? 4 : index < 14 ? 5 : 0,
}));
