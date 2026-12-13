import board from '../../assets/story/map/board.png';
import route from '../../assets/story/map/route.png';
import tutorial from '../../assets/story/map/tutorial.png';
import progress from '../../assets/story/map/progress.png';
import training from '../../assets/story/map/training.png';
import sacrifice from '../../assets/story/map/sacrifice.png';
import summon from '../../assets/story/map/summon.png';
import healing from '../../assets/story/map/healing.png';
import type { Sprite } from '../art';
import type { Placement } from '../layout';

export const mapArt = {
  board: { src: board, paper: "sheet", size: [4884,2748], ink: [776,591,4112,2748] },
  route: { src: route, size: [3178,2084], ink: [356,173,2738,2018] },
  tutorial: { src: tutorial, paper: "sheet", size: [1162,485], ink: [62,48,1084,434] },
  progress: { src: progress, paper: "sheet", size: [917,930], ink: [83,84,813,929] },
  training: { src: training, size: [651,601], ink: [80,121,575,511] },
  sacrifice: { src: sacrifice, size: [966,746], ink: [169,102,826,582] },
  summon: { src: summon, size: [950,779], ink: [95,58,770,661] },
  healing: { src: healing, size: [791,673], ink: [77,68,716,564] },
} satisfies Record<string, Sprite>;

export const mapLayout = {
  board: [318,250,1413],
  route: [659,352,997],
  tutorial: [865,179,407],
  progress: [224,720,376],
  training: [1199,477,208],
  sacrifice: [872,883,277],
  summon: [1279,672,285],
  healing: [386,545,268],
} satisfies Record<keyof typeof mapArt, Placement>;
