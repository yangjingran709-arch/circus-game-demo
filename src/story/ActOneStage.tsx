import { preload } from 'react-dom';
import { starters } from '../data/animals';
import { getCardArtwork } from '../components/cards/cardArtwork';
import { artwork } from './art';
import { RecruitmentArea } from './RecruitmentArea';

export function ActOneStage({ recruitment, choosing, selected, onSelect }: {
  recruitment: boolean; choosing: boolean; selected: string[]; onSelect: (id: string) => void;
}) {
  for (const sprite of [artwork.rack, artwork.tag]) {
    preload(sprite.src, { as: 'image' });
  }
  for (const animal of starters) {
    const art = getCardArtwork(animal.id, '健康');
    if (!art) continue;
    preload(art.tier.frame.src, { as: 'image' });
    preload(art.tier.back.src, { as: 'image' });
    if (art.portrait) preload(art.portrait.src, { as: 'image' });
  }

  return recruitment ? <RecruitmentArea choosing={choosing} selected={selected} onSelect={onSelect} /> : null;
}
