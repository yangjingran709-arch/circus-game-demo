import { preload } from 'react-dom';
import { artwork } from './art';
import { RecruitmentArea } from './RecruitmentArea';

export function ActOneStage({ recruitment, choosing, selected, onSelect }: {
  recruitment: boolean; choosing: boolean; selected: string[]; onSelect: (id: string) => void;
}) {
  for (const sprite of [artwork.rack, artwork.card, artwork.cardBack, artwork.tag]) {
    preload(sprite.src, { as: 'image' });
  }

  return recruitment ? <RecruitmentArea choosing={choosing} selected={selected} onSelect={onSelect} /> : null;
}
