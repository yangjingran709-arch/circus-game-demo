import type { CSSProperties } from 'react';
import { referenceScale, storyLayout } from '../../story/layout';

// Full existing Act One card footprint, including the protruding badges.
const width = storyLayout.cardWidth * referenceScale;
const height = width * 1040 / 791;

export const animalCardSize = { width, height };
const designHeight = 837;
const designWidth = designHeight * width / height;

export type Box = readonly [left: number, top: number, width: number, height: number];

export const animalCardLayout = {
  frame: { box: [0, 51, 562, 786], layer: 0 },
  // Shared safe area inside the colored border. Position the visible art without trimming its canvas.
  portrait: { box: [69, 125, 422, 628], layer: 1 },
  growth: { box: [26, 83, 104, 108], layer: 2 },
  skillPlate: { box: [434, 0, 181, 183], layer: 2 },
  skill: { box: [482, 40, 80, 94], layer: 3 },
  skillLevel: { box: [554, 107, 38, 38], layer: 4 },
  tagRows: [
    [461, 194, 136, 76],
    [456, 290, 136, 76],
    [456, 382, 136, 76],
  ],
  tagIcon: [12, 13, 65, 50],
  tagCount: [74, 0, 55, 76],
  tagLayer: 4,
  price: { box: [150, 778, 275, 43], layer: 5 },
  back: { box: [0, 51, 562, 786], layer: 0 },
} as const;

// The fox's two badges stay beside the frame without crossing the edge of its inspection paper.
export const foxBadgeLayout = {
  skillPlate: { box: [401, 0, 181, 183] as Box, layer: animalCardLayout.skillPlate.layer },
  skill: { box: [449, 40, 80, 94] as Box, layer: animalCardLayout.skill.layer },
  skillLevel: { box: [521, 107, 38, 38] as Box, layer: animalCardLayout.skillLevel.layer },
  tagRows: [[444, 194, 136, 76] as Box],
  tagCount: [80, 0, 55, 76] as Box,
};

const portraitOverrides: Partial<Record<string, Box>> = {
  owl: [104, 174, 364, 545],
  beetle: [82, 144, 396, 590],
  'aye-aye': [82, 144, 396, 590],
};

export const animalCardFrameRight = (animalCardLayout.frame.box[0] + animalCardLayout.frame.box[2]) / designWidth;

export function portraitBox(animalId: string): Box {
  return portraitOverrides[animalId] ?? animalCardLayout.portrait.box;
}

export function boxStyle([x, y, w, h]: Box, layer?: number, basis = [designWidth, designHeight]): CSSProperties {
  return {
    left: `${x * 100 / basis[0]}%`,
    top: `${y * 100 / basis[1]}%`,
    width: `${w * 100 / basis[0]}%`,
    height: `${h * 100 / basis[1]}%`,
    zIndex: layer,
  };
}
