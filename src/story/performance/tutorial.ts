import type { Placement } from '../layout';
import { mapLayout } from '../map/mapArt';

export const performanceTutorialLines = [
  '这里是演出区域。',
  '将演员拖进来，就算上场了。',
  '对面是观众席。',
  '观众头上的是耐心条。',
  '演出合观众口味，它就会正向推进。',
  '反之就会负向推进。',
  '任意一边满格后，观众会离场。',
  '正向的一侧满格，观众离场时会给打赏。',
  '悬停在观众头像上可以查看信息。',
  '要时刻注意右边的钟。',
  '指针转一圈，这一夜就结束了。',
  '本夜结束前，完成右侧列出的全部目标。',
] as const;

export function performanceTutorialPlacement(line: number): Placement {
  return line < 9 ? [283, 409, mapLayout.tutorial[2]] : [1291, 166, mapLayout.tutorial[2]];
}
