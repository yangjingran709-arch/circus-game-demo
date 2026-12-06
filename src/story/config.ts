import { paths } from '../routes/paths';
import { actOneScript } from './actOneScript';
import { artwork, type Sprite } from './art';
import { storyLayout, type Placement } from './layout';

type Speaker = { name: string; portrait: Sprite; motion?: 'former-director' };

export type DialogueLine = {
  speaker: string;
  text: string;
  reply: string;
  action?: string;
  sound?: string;
};

export type SceneConfig = {
  title: string;
  background: Sprite;
  people: Record<string, Speaker>;
  lines: readonly [DialogueLine, ...DialogueLine[]];
  layout: Record<'background' | 'portrait' | 'dialogue' | 'nameplate' | 'reply', Placement>;
  millisecondsPerCharacter: number;
  nextPath: string;
};

export const actOne: SceneConfig = {
  title: '第一幕 · 新团长',
  background: artwork.curtain,
  people: { formerDirector: { name: '老团长', portrait: artwork.formerDirector, motion: 'former-director' } },
  lines: actOneScript,
  layout: storyLayout,
  millisecondsPerCharacter: 48,
  nextPath: paths.briefing,
};
