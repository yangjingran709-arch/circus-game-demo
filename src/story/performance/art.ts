import seatUpgradePaper from '../../assets/story/performance/seat-upgrade-paper.webp';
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
import seat from '../../assets/story/performance/seat_unupgraded.png';
import upgradedSeat from '../../assets/story/performance/seat_upgraded.png';
import lockedArrow from '../../assets/story/performance/seat-unavailable.webp';
import upgradedBadge from '../../assets/story/performance/seat-max.webp';
import power from '../../assets/story/performance/power.png';
import divine from '../../assets/story/performance/divine.png';
import dazzling from '../../assets/story/performance/dazzling.png';
import crowd from '../../assets/story/performance/crowd.png';
import oddity from '../../assets/story/performance/oddity.png';

// The shared display box keeps the previous seat geometry. The new PNGs are
// positioned in that box at their native aspect ratio, including transparent padding.
const seatHeight = 750;
const seatHalfWidth = seatHeight * 442 / 443 / 2;
const seatInk = [376 - seatHalfWidth, 10.5, 376 + seatHalfWidth, 10.5 + seatHeight] as const;

export const performanceArt = {
  background: { src: background, paper: "backdrop", size: [5086, 2862], ink: [0, 0, 5086, 2862] },
  curtainLeft: { src: curtainLeft, paper: "print", size: [308, 510], ink: [60, 32, 283, 471] },
  curtainRight: { src: curtainRight, paper: "print", size: [313, 499], ink: [35, 23, 258, 461] },
  curtainClosed: { src: curtainClosed, paper: "print", size: [494, 529], ink: [24, 34, 467, 477] },
  patience: { src: patience, size: [536, 168], ink: [46, 47, 487, 137] },
  clockHand: { src: clockHand, size: [214, 252], ink: [37, 106, 174, 168] },
  panel: { src: panel, paper: "sheet", size: [759, 1861], ink: [60, 117, 671, 1768] },
  stageSlot: { src: stageSlot, paper: "print", size: [619, 819], ink: [48, 57, 562, 778] },
  seat: { src: seat, paper: "print", size: [750, 770], ink: seatInk },
  upgradedSeat: { src: upgradedSeat, paper: "print", size: [750, 770], ink: seatInk },
  availableArrow: { src: availableArrow, size: [311, 232], ink: [60, 8, 246, 210] },
  lockedArrow: { src: lockedArrow, size: [256, 234], ink: [30, 11, 216, 213] },
  seatUpgradePaper: { src: seatUpgradePaper, paper: "sheet", size: [869, 682], ink: [218, 146, 662, 477] },
  upgradedBadge: { src: upgradedBadge, size: [263, 234], ink: [37, 15, 223, 217] },
  power: { src: power, size: [378, 334], ink: [57, 41, 308, 282] },
  divine: { src: divine, size: [418, 328], ink: [97, 60, 328, 299] },
  dazzling: { src: dazzling, size: [437, 339], ink: [67, 22, 362, 294] },
  crowd: { src: crowd, size: [356, 318], ink: [54, 58, 298, 277] },
  oddity: { src: oddity, size: [393, 348], ink: [43, 63, 332, 301] },
} satisfies Record<string, Sprite>;

export const audiencePortraits = new Map<string, Sprite>([
  ['儿童', { src: audienceChild, paper: "print", size: [477, 529], ink: [19, 43, 456, 479] }],
  ['主教', { src: audienceA1, paper: "print", size: [460, 460], ink: [15, 45, 446, 445] }],
  ['商人', { src: audienceA2, paper: "print", size: [460, 460], ink: [15, 33, 443, 445] }],
  ['批评家', { src: audienceA3, paper: "print", size: [460, 460], ink: [22, 17, 440, 445] }],
  ['农夫', { src: audienceB1, paper: "print", size: [460, 460], ink: [15, 65, 443, 441] }],
  ['国王', { src: audienceB2, paper: "print", size: [460, 460], ink: [26, 29, 434, 441] }],
  ['灵媒', { src: audienceB3, paper: "print", size: [460, 460], ink: [17, 21, 441, 437] }],
  ['士兵', { src: audienceC1, paper: "print", size: [460, 460], ink: [17, 16, 446, 442] }],
  ['小偷', { src: audienceC2, paper: "print", size: [460, 460], ink: [16, 24, 444, 444] }],
  ['猎奇', { src: audienceC3, paper: "print", size: [460, 460], ink: [32, 40, 431, 444] }],
]);

// Original silhouette proportions reserve the same display area for each portrait.
export const audiencePortraitBoxRatios = new Map<string, number>([
  ['主教', 185 / 173],
  ['商人', 184 / 177],
  ['批评家', 183 / 185],
  ['农夫', 200 / 163],
  ['国王', 174 / 178],
  ['灵媒', 183 / 180],
  ['士兵', 184 / 183],
  ['小偷', 186 / 181],
  ['猎奇', 171 / 175],
]);

export function preloadPerformanceArt() {
  return Promise.all([...Object.values(performanceArt), ...audiencePortraits.values()].map(({ src }) => {
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  }));
}
