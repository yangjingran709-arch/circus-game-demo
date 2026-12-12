import { SpriteImage, spriteStyle } from '../SpriteFrame';
import { mapArt, mapLayout } from './mapArt';

export const mapFeatures = { training: '训练', sacrifice: '献祭', summon: '召唤', healing: '治疗' } as const;
export type MapFeature = keyof typeof mapFeatures;

export function MapFeatures({ onOpen, disabled }: {
  onOpen: (feature: MapFeature) => void;
  disabled: boolean;
}) {
  return <>{(Object.keys(mapFeatures) as MapFeature[]).map(feature =>
    <button key={feature} type="button" className="story-sprite story-hit map-feature"
      style={spriteStyle(mapArt[feature], mapLayout[feature])}
      aria-label={mapFeatures[feature]} disabled={disabled} onClick={() => onOpen(feature)}>
      <SpriteImage sprite={mapArt[feature]} />
      {feature === 'training' && <span className="map-training-label">训练</span>}
    </button>
  )}</>;
}
