import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { AnimalStatus } from '../../data/animals';
import { AnimalCard } from './AnimalCard';
import { cardPresentation, fanLayout } from './cardArrangement';
import { animalCardSize } from './cardLayout';

const handCardHeight = cardPresentation.cardHeight;
const handScale = handCardHeight / animalCardSize.height;
const handCardWidth = animalCardSize.width * handScale;

export function CardFan({ animals }: { animals: Array<{ id: string; status?: AnimalStatus }> }) {
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = area.current;
    if (!element) return;
    setWidth(element.clientWidth);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const positions = fanLayout(animals.length, handCardWidth, width);
  return <div ref={area} className="animal-card-fan" data-layout="fan" role="group" aria-label="携带动物"
    style={{ '--hand-card-height': `${handCardHeight}px` } as CSSProperties}>
    {animals.map(({ id, status }, index) => {
      const { x, y, angle } = positions[index];
      return <AnimalCard key={id} animalId={id} level={1} status={status} scale={handScale} liftOnHover
        style={{
          left: `calc(50% + ${x - handCardWidth / 2}px)`,
          top: 44 + y,
          '--card-rest-angle': `${angle}deg`,
          '--card-rest-layer': index + 1,
          '--card-display-layer': animals.length + 1,
        } as CSSProperties} />;
    })}
  </div>;
}
