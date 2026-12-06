// Positions describe visible ink in the 2048 × 1152 reference, including overlap order.
export type Placement = readonly [x: number, y: number, width: number];

export const storyLayout = {
  background: [0, 0, 2048],
  portrait: [73, 353, 513],
  dialogue: [408, 295, 415],
  nameplate: [358, 271, 178],
  reply: [601, 887, 276],
  replyBeforeRecruitment: [193, 887, 276],
  rack: [605, 523, 1354],
  gold: [74, 72, 250],
  goldCoin: [146, 80, 50],
  collection: [1603, 69, 135],
  pause: [1770, 69, 134],
  calendar: [1765, 186, 144],
  cardTop: 372,
  cardFrameTop: 383,
  cardFrameWidth: 305,
  cardWidth: 332,
  cardLeft: [862, 1101, 1338, 1575],
  tagTop: 805,
  tagLeft: [1041, 1282, 1519, 1760],
  tagWidth: 105,
} as const;

export const referenceScale = 1920 / 2048;
