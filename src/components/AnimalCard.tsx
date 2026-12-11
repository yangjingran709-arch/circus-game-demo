import type { HTMLAttributes, ReactNode } from 'react';
import { tiers, type Animal, type AnimalStatus, type Growth } from '../data/animals';
import { AnimalCard as AnimalCardArt } from './cards/AnimalCard';
import { animalCardSize } from './cards/cardLayout';
import { cardPresentation } from './cards/cardArrangement';

const illustrationHeight = cardPresentation.cardHeight;

export function AnimalCard({ animal, level = 1, status = '健康', liftOnHover = false, leaving = false, inspectable = true, className, children, ...events }: HTMLAttributes<HTMLElement> & {
  animal: Animal; level?: Growth; status?: AnimalStatus; liftOnHover?: boolean; leaving?: boolean; inspectable?: boolean; children?: ReactNode;
}) {
  return <article {...events} className={className ? `animal-card ${className}` : 'animal-card'} data-animal-id={animal.id} data-offer-leaving={leaving || undefined}>
    <div className="animal-card-illustration" style={{ height: illustrationHeight }}>
      <AnimalCardArt animalId={animal.id} level={level} status={status} liftOnHover={liftOnHover} inspectable={inspectable && !leaving}
        scale={illustrationHeight / animalCardSize.height} />
    </div>
    <div className="card-details">
      <div className="card-title"><h3>{animal.name}</h3><span>{status}</span></div>
      <p>{tiers[animal.tier]} · {level} 阶</p>
      <p><strong>{animal.skill}</strong> <span className="muted">· {animal.tags.join(' / ')}</span></p>
      {children}
    </div>
  </article>;
}
