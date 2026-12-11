import type { CSSProperties, ReactNode } from 'react';
import { cardPresentation, rowGap } from './cardArrangement';

export function CardRow({ count, children }: { count: number; children: ReactNode }) {
  return <div className="animal-card-row" data-layout="row"
    style={{
      '--card-gap': `${rowGap(count)}px`,
      '--card-row-width': `${cardPresentation.rowItemWidth}px`,
      '--card-panel-width': `${cardPresentation.panelMaxWidth}px`,
      '--card-lift-room': `${Math.ceil(cardPresentation.cardHeight * cardPresentation.lift)}px`,
    } as CSSProperties}>{children}</div>;
}
