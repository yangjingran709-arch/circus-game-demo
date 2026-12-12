import audienceC3 from '../../assets/story/performance/portraits/audience_C3.png';
import audienceC2 from '../../assets/story/performance/portraits/audience_C2.png';
import audienceC1 from '../../assets/story/performance/portraits/audience_C1.png';
import audienceB3 from '../../assets/story/performance/portraits/audience_B3.png';
import audienceB2 from '../../assets/story/performance/portraits/audience_B2.png';
import audienceB1 from '../../assets/story/performance/portraits/audience_B1.png';
import audienceA3 from '../../assets/story/performance/portraits/audience_A3.png';
import audienceA2 from '../../assets/story/performance/portraits/audience_A2.png';
import audienceA1 from '../../assets/story/performance/portraits/audience_A1.png';
import availableArrow from '../../assets/story/performance/seat-available.webp';
import patience from '../../assets/story/performance/patience.png';
import audienceChild from '../../assets/story/performance/audience_character.png';
import curtainClosed from '../../assets/story/performance/curtain_closed_reference.png';
import curtainRight from '../../assets/story/performance/curtain_right_panel.png';
import curtainLeft from '../../assets/story/performance/curtain_left_panel.png';
import background from '../../assets/story/selection/background.jpg';
import type { Sprite } from '../art';
import clockHand from '../../assets/story/performance/clock-hand.png';
import panel from '../../assets/story/performance/panel.png';
import stageSlot from '../../assets/story/performance/stage-slot.png';
import seat from '../../assets/story/performance/seat.png';
import upgradedSeat from '../../assets/story/performance/seat-upgraded.webp';
import lockedArrow from '../../assets/story/performance/seat-unavailable.webp';
import upgradedBadge from '../../assets/story/performance/seat-max.webp';
import power from '../../assets/story/performance/power.png';
import divine from '../../assets/story/performance/divine.png';
import dazzling from '../../assets/story/performance/dazzling.png';
import crowd from '../../assets/story/performance/crowd.png';
import oddity from '../../assets/story/performance/oddity.png';

export const performanceArt = {
  background: { src: background, size: [5086, 2862], ink: [0, 0, 5086, 2862] },
  curtainLeft: { src: curtainLeft, size: [308, 510], ink: [60, 32, 283, 471] },
  curtainRight: { src: curtainRight, size: [313, 499], ink: [35, 23, 258, 461] },
  curtainClosed: { src: curtainClosed, size: [494, 529], ink: [24, 34, 467, 477] },
  patience: { src: patience, size: [536, 168], ink: [46, 47, 487, 137] },
  clockHand: { src: clockHand, size: [214, 252], ink: [37, 106, 174, 168] },
  panel: { src: panel, size: [759, 1861], ink: [60, 117, 671, 1768] },
  stageSlot: { src: stageSlot, size: [619, 819], ink: [48, 57, 562, 778] },
  seat: { src: seat, size: [517, 517], ink: [29, 35, 471, 478] },
  upgradedSeat: { src: upgradedSeat, size: [519, 504], ink: [35, 30, 477, 473] },
  availableArrow: { src: availableArrow, size: [311, 232], ink: [60, 8, 246, 210] },
  lockedArrow: { src: lockedArrow, size: [256, 234], ink: [30, 11, 216, 213] },
  upgradedBadge: { src: upgradedBadge, size: [263, 234], ink: [37, 15, 223, 217] },
  power: { src: power, size: [378, 334], ink: [57, 41, 308, 282] },
  divine: { src: divine, size: [418, 328], ink: [97, 60, 328, 299] },
  dazzling: { src: dazzling, size: [437, 339], ink: [67, 22, 362, 294] },
  crowd: { src: crowd, size: [356, 318], ink: [54, 58, 298, 277] },
  oddity: { src: oddity, size: [393, 348], ink: [43, 63, 332, 301] },
} satisfies Record<string, Sprite>;

export const audiencePortraits = new Map<string, Sprite>([
  ['儿童', { src: audienceChild, size: [477, 529], ink: [19, 43, 456, 479] }],
  ['主教', { src: audienceA1, size: [224, 224], ink: [19, 25, 204, 198] }],
  ['商人', { src: audienceA2, size: [224, 224], ink: [20, 23, 204, 200] }],
  ['批评家', { src: audienceA3, size: [224, 224], ink: [20, 19, 203, 204] }],
  ['农夫', { src: audienceB1, size: [224, 224], ink: [12, 30, 212, 193] }],
  ['国王', { src: audienceB2, size: [224, 224], ink: [25, 23, 199, 201] }],
  ['灵媒', { src: audienceB3, size: [224, 224], ink: [20, 22, 203, 202] }],
  ['士兵', { src: audienceC1, size: [224, 224], ink: [20, 20, 204, 203] }],
  ['小偷', { src: audienceC2, size: [224, 224], ink: [19, 21, 205, 202] }],
  ['猎奇', { src: audienceC3, size: [224, 224], ink: [26, 24, 197, 199] }],
]);

export function preloadPerformanceArt() {
  return Promise.all([...Object.values(performanceArt), ...audiencePortraits.values()].map(({ src }) => {
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  }));
}
