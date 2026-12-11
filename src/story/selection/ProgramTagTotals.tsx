import { Art } from '../../components/cards/AnimalCard';
import { tagIcons } from '../../components/cards/cardArtwork';
import { tags, type Tag } from '../../data/tags';

export function ProgramTagTotals({ totals }: { totals: Record<Tag, number> }) {
  return <ul className="program-tag-totals" aria-label="辅助特长统计" aria-live="polite">
    {tags.map(tag => <li key={tag} data-program-tag={tag} aria-label={`${tag} ×${totals[tag]}`}>
      <span className="program-tag-icon"><Art art={tagIcons[tag]} box={[0, 0, 100, 100]} basis={[100, 100]} /></span>
      <span>×{totals[tag]}</span>
    </li>)}
  </ul>;
}
