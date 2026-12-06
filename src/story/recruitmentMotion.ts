import type { CSSProperties } from 'react';
import { referenceScale, storyLayout } from './layout';

export const recruitmentMotion = {
  firstLineIndex: 3,
  entranceMs: 450,
  flipMs: 350,
  entranceEasing: 'cubic-bezier(.16, 1, .3, 1)',
  flipEasing: 'ease-in-out',
  perspective: 1100,
  dropDistance: 1080,
} as const;

export const recruitmentMotionStyle = {
  '--recruitment-entrance': `${recruitmentMotion.entranceMs}ms`,
  '--recruitment-flip': `${recruitmentMotion.flipMs}ms`,
  '--recruitment-entrance-easing': recruitmentMotion.entranceEasing,
  '--recruitment-flip-easing': recruitmentMotion.flipEasing,
  '--recruitment-perspective': `${recruitmentMotion.perspective}px`,
  '--recruitment-drop': `${recruitmentMotion.dropDistance}px`,
  '--recruitment-reply-shift': `${(storyLayout.replyBeforeRecruitment[0] - storyLayout.reply[0]) * referenceScale}px`,
} as CSSProperties;
