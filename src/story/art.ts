import curtain from '../assets/story/backgrounds/curtain-blurred.jpg';
import formerDirector from '../assets/story/characters/former-director.png';
import nameplate from '../assets/story/ui/nameplate.png';
import pause from '../assets/story/ui/pause.png';
import gold from '../assets/story/ui/gold-banner.png';
import dialogue from '../assets/story/ui/dialogue.png';
import reply from '../assets/story/ui/reply.png';
import rack from '../assets/story/ui/rack.png';
import coin from '../assets/story/ui/coin.png';
import tag from '../assets/story/ui/price-tag.png';
import collection from '../assets/story/ui/collection.png';

import type { PaperSurface } from '../components/PaperImage';

type Pair = readonly [number, number];

export type Sprite = {
  src: string;
  paper?: PaperSurface;
  size: Pair;
  ink: readonly [number, number, number, number];
};

export const artwork = {
  curtain: { src: curtain, paper: "backdrop", size: [5086, 2862], ink: [0, 0, 5086, 2862] },
  formerDirector: { src: formerDirector, paper: "print", size: [2087, 1983], ink: [167, 122, 1917, 1872] },
  nameplate: { src: nameplate, paper: "sheet", size: [736, 397], ink: [85, 94, 664, 289] },
  pause: { src: pause, size: [660, 534], ink: [63, 122, 528, 391] },
  gold: { src: gold, paper: "sheet", size: [1110, 436], ink: [136, 70, 965, 382] },
  dialogue: { src: dialogue, paper: "sheet", size: [1835, 1073], ink: [239, 132, 1657, 938] },
  reply: { src: reply, paper: "sheet", size: [1062, 582], ink: [112, 142, 967, 423] },
  rack: { src: rack, paper: "print", size: [4974, 1522], ink: [329, 99, 4805, 1237] },
  coin: { src: coin, size: [350, 302], ink: [65, 61, 242, 229] },
  tag: { src: tag, paper: "sheet", size: [814, 1056], ink: [205, 257, 644, 891] },
  collection: { src: collection, size: [682, 515], ink: [129, 101, 593, 370] },
} satisfies Record<string, Sprite>;
