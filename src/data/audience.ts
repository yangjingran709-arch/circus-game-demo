export const audienceGroups = ['儿童', '低苛刻', '中苛刻', '极度苛刻', '猎奇', '灵媒'] as const;

export const audience = [
  { name: '儿童', patience: 35, gain: 10, loss: 4, admission: 2, reward: 20 },
  { name: '农夫', patience: 20, gain: 8, loss: 5, admission: 4, reward: 35 },
  { name: '小偷', patience: 10, gain: 8, loss: 6, admission: 0, reward: 45 },
  { name: '商人', patience: 5, gain: 7, loss: 7, admission: 6, reward: 65 },
  { name: '主教', patience: 0, gain: 7, loss: 8, admission: 6, reward: 75 },
  { name: '士兵', patience: -5, gain: 7, loss: 10, admission: 6, reward: 85 },
  { name: '国王', patience: -10, gain: 6, loss: 11, admission: 10, reward: 150 },
  { name: '批评家', patience: -20, gain: 5, loss: 12, admission: 10, reward: 180 },
  { name: '猎奇', patience: -25, gain: 9, loss: 14, admission: 8, reward: 220 },
  { name: '灵媒', patience: -30, gain: 9, loss: 15, admission: 8, reward: 250 },
];
