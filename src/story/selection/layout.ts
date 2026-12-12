export const selectionLayout = {
  background: [0, 0, 2048],
  vendor: [75, 266, 448],
  note: [75, 721, 455],
  dialogue: [419, 180, 410],
  nameplate: [371, 158, 179],
  program: [550, 318, 1360],
  finish: [645, 760, 276],
  slotColumns: [651, 831, 1007, 1187, 1374],
  slotRows: [425, 589],
  slotWidth: 126,
  cards: { width: 306, inset: 24, first: 973, last: 1695, top: 817, rowPaddingTop: 8, normalStep: 184, paperWidth: 168 },
} as const;

export const selectionMotion = { fadeOut: 320, fadeIn: 340, panels: 440, cards: 550 } as const;
