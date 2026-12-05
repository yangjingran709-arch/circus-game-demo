import type { ReactNode } from 'react';
import { tiers, type Animal, type AnimalStatus, type Growth } from '../data/animals';
import { Placeholder } from './UI';

export function AnimalCard({ animal, level = 1, status = '健康', children }: {
  animal: Animal; level?: Growth; status?: AnimalStatus; children?: ReactNode;
}) {
  return <article className="animal-card">
    <Placeholder label={`${animal.name}立绘`} />
    <div className="card-details">
      <div className="card-title"><h3>{animal.name}</h3><span>{status}</span></div>
      <p>{tiers[animal.tier]} · {level} 阶</p>
      <p><strong>{animal.skill}</strong> <span className="muted">· {animal.tags.join(' / ')}</span></p>
      {children}
    </div>
  </article>;
}
