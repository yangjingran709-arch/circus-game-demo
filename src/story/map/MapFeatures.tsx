import type { CSSProperties } from 'react';
import { SpriteImage, spriteStyle } from '../SpriteFrame';
import { mapArt, mapLayout } from './mapArt';

export const mapFeatures = { training: '训练', sacrifice: '献祭', summon: '召唤', healing: '治疗' } as const;
export type MapFeature = keyof typeof mapFeatures;

// Centers of the four yellow rectangles, measured inside each sprite's visible bounds.
const featureLabels = {
  training: [49.9, 73.97],
  healing: [58.92, 79.44],
  sacrifice: [47.26, 78.85],
  summon: [53.85, 83.25],
} satisfies Record<MapFeature, readonly [number, number]>;

export function MapFeatures({ onOpen, disabled }: {
  onOpen: (feature: MapFeature) => void;
  disabled: boolean;
}) {
  return <>{(Object.keys(mapFeatures) as MapFeature[]).map(feature =>
    <button key={feature} type="button" className="story-sprite story-hit map-feature"
      style={spriteStyle(mapArt[feature], mapLayout[feature])}
      aria-label={mapFeatures[feature]} disabled={disabled} onClick={() => onOpen(feature)}>
      <SpriteImage sprite={mapArt[feature]} />
      <span className="map-feature-label" aria-hidden="true" style={{
        left: `${featureLabels[feature][0]}%`, top: `${featureLabels[feature][1]}%`,
      } satisfies CSSProperties}>{mapFeatures[feature]}</span>
    </button>
  )}</>;
}
