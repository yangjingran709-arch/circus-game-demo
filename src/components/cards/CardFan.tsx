import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { AnimalStatus, Growth } from '../../data/animals';
import { AnimalCard } from './AnimalCard';
import { cardPresentation, fanLayout } from './cardArrangement';
import { animalCardSize } from './cardLayout';

export function CardFan({ animals, height = cardPresentation.cardHeight, curve, exposure, leftInFront = false, dragging, hits, compact = false, interactive = true, inspectionInset, straightenOnHover = false, onActivate, onGrab }: {
  animals: Array<{ id: string; status?: AnimalStatus; level?: Growth }>;
  height?: number;
  exposure?: number;
  leftInFront?: boolean;
  dragging?: string;
  hits?: ReadonlySet<string>;
  compact?: boolean;
  interactive?: boolean;
  inspectionInset?: number;
  straightenOnHover?: boolean;
  onActivate?: (id: string) => void;
  onGrab?: (event: PointerEvent<HTMLElement>, id: string) => void;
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

  const ordered = animals.filter(card => !compact || card.id !== dragging);
  const positions = width === null ? [] : fanLayout(ordered.length, handCardWidth, width, curve);
  const layoutById = new Map(ordered.map((card, index) => [card.id, positions[index]]));
  return <div ref={area} className="animal-card-fan" data-layout="fan" role="group" aria-label="携带动物"
    style={{ '--hand-card-height': `${height}px` } as CSSProperties}>
    {width !== null && animals.map(({ id, status, level = 1 }) => {
      // Keep the hidden source mounted while it owns pointer capture.
      const { x, y, angle } = layoutById.get(id) ?? { x: 0, y: 0, angle: 0 };
      const order = ordered.findIndex(card => card.id === id);
      return <AnimalCard key={id} animalId={id} level={level} status={status} scale={handScale} liftOnHover
        inspectable={interactive && !dragging} data-inspection-canvas-inset={inspectionInset} data-injury-hit={hits?.has(id) || undefined} data-fan-card={id} data-dragging={dragging === id || undefined}
        preciseHit={straightenOnHover} data-inspection-straighten={straightenOnHover || undefined}
        onClick={interactive && onActivate ? () => onActivate(id) : undefined}
        onPointerDown={interactive && onGrab ? (event => onGrab(event, id)) : undefined}
        style={{
          left: `calc(50% + ${x - handCardWidth / 2}px)`,
          top: (exposure === undefined ? 44 : -height * exposure) + y,
          '--card-rest-angle': `${angle}deg`,
          '--card-rest-layer': leftInFront ? ordered.length - order : order + 1,
          '--card-display-layer': animals.length + 1,
        } as CSSProperties} />;
    })}
  </div>;
}
