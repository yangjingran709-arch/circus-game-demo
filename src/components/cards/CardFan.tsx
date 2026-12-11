import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { AnimalStatus } from '../../data/animals';
import { AnimalCard } from './AnimalCard';
import { cardPresentation, fanLayout } from './cardArrangement';
import { animalCardSize } from './cardLayout';

export function CardFan({ animals, height = cardPresentation.cardHeight, curve, exposure, centerInFront = false }: {
  animals: Array<{ id: string; status?: AnimalStatus }>;
  height?: number;
  exposure?: number;
  centerInFront?: boolean;
  curve?: Parameters<typeof fanLayout>[3];
}) {
  const handScale = height / animalCardSize.height;
  const handCardWidth = animalCardSize.width * handScale;
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const element = area.current;
    if (!element) return;
    setWidth(element.clientWidth);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const positions = width === null ? [] : fanLayout(animals.length, handCardWidth, width, curve);
  return <div ref={area} className="animal-card-fan" data-layout="fan" role="group" aria-label="携带动物"
    style={{ '--hand-card-height': `${height}px` } as CSSProperties}>
    {width !== null && animals.map(({ id, status }, index) => {
      const { x, y, angle } = positions[index];
      const distanceFromCenter = Math.abs(2 * index - (animals.length - 1));
      return <AnimalCard key={id} animalId={id} level={1} status={status} scale={handScale} liftOnHover
        style={{
          left: `calc(50% + ${x - handCardWidth / 2}px)`,
          top: (exposure === undefined ? 44 : -height * exposure) + y,
          '--card-rest-angle': `${angle}deg`,
          '--card-rest-layer': centerInFront ? animals.length - distanceFromCenter : index + 1,
          '--card-display-layer': animals.length + 1,
        } as CSSProperties} />;
    })}
  </div>;
}
