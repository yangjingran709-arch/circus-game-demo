import { animalCardFrameRight, animalCardLayout, animalCardSize } from '../../components/cards/cardLayout';
import { spriteStyle } from '../SpriteFrame';
import { performanceArt } from './art';

const slotArt = spriteStyle(performanceArt.stageSlot, [0, 0, 212]);
const frameTop = animalCardLayout.frame.box[1] / (animalCardLayout.frame.box[1] + animalCardLayout.frame.box[3]);
const frameHeight = 1 - frameTop;

export const stageCardScale = Math.min(
  Number(slotArt.width) / (animalCardSize.width * animalCardFrameRight),
  Number(slotArt.height) / (animalCardSize.height * frameHeight),
);
const width = animalCardSize.width * stageCardScale;
const height = animalCardSize.height * stageCardScale;

export const stageCardStyle = {
  position: 'absolute',
  left: (Number(slotArt.width) - width * animalCardFrameRight) / 2,
  top: (Number(slotArt.height) - height * frameHeight) / 2 - height * frameTop,
} as const;

export function stageCardPose(slot: HTMLElement) {
  const rect = slot.getBoundingClientRect();
  const scale = rect.width / Number(slotArt.width);
  return {
    x: rect.left + stageCardStyle.left * scale,
    y: rect.top + stageCardStyle.top * scale,
    width: width * scale,
    angle: 0,
  };
}
