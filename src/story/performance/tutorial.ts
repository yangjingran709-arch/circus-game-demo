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
  '正向的一侧满格，才会赚到钱。',
  '你可以通过点击观众头像查看信息。',
  '要时刻注意右边的钟。',
  '指针转一圈，这一夜就结束了。',
  '想办法赚够每晚的目标，祝你好运。',
] as const;

export function performanceTutorialPlacement(line: number): Placement {
  return line < 9 ? [283, 409, mapLayout.tutorial[2]] : [1291, 166, mapLayout.tutorial[2]];
}
