export const audienceGroups = ['儿童', '低苛刻', '中苛刻', '极度苛刻', '猎奇', '灵媒'] as const;

export const audience = [
  { id: '儿童', name: '好奇的小看客', patience: 35, gain: 10, loss: 4, admission: 2, reward: 20 },
  { id: '农夫', name: '疲惫的农夫', patience: 20, gain: 8, loss: 5, admission: 4, reward: 35 },
  { id: '小偷', name: '顺手牵羊的人', patience: 10, gain: 8, loss: 6, admission: 0, reward: 45 },
  { id: '商人', name: '傲慢的商人', patience: 5, gain: 7, loss: 7, admission: 6, reward: 65 },
  { id: '主教', name: '古板的主教', patience: 0, gain: 7, loss: 8, admission: 6, reward: 75 },
  { id: '士兵', name: '暴躁的士兵', patience: -5, gain: 7, loss: 10, admission: 6, reward: 85 },
  { id: '国王', name: '挑剔的国王', patience: -10, gain: 6, loss: 11, admission: 10, reward: 150 },
  { id: '批评家', name: '无情的批评家', patience: -20, gain: 5, loss: 12, admission: 10, reward: 180 },
  { id: '猎奇', name: '古怪的人', patience: -25, gain: 9, loss: 14, admission: 8, reward: 220 },
  { id: '灵媒', name: '沉默的灵媒', patience: -30, gain: 9, loss: 15, admission: 8, reward: 250 },
];
