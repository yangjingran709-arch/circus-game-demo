import { SpriteFrame } from '../SpriteFrame';
import { currentLocationStyle } from './currentLocation';
import { MapFeatures, type MapFeature } from './MapFeatures';
import { mapArt as art, mapLayout as layout } from './mapArt';
import { ProgressBoard } from './ProgressBoard';
import './map.css';

export function CircusMap({ currentDay, completedNight, arrived, canSelect, onArrived, onSelect, onFeature }: {
  currentDay: number;
  completedNight: number;
  arrived: boolean;
  canSelect: boolean;
  onArrived: () => void;
  onSelect: () => void;
  onFeature: (feature: MapFeature) => void;
}) {
  return <div className="act-two-map" aria-label="马戏团地图" data-map-stage
    onAnimationEnd={event => { if (event.target === event.currentTarget) onArrived(); }}>
    <SpriteFrame sprite={art.board} at={layout.board} />
    <SpriteFrame sprite={art.route} at={layout.route} />
    <button type="button" className="story-sprite story-hit map-current-location"
      style={currentLocationStyle} aria-label="当前位置" disabled={!canSelect} onClick={onSelect} />
    <MapFeatures disabled={!arrived} onOpen={onFeature} />
    <ProgressBoard currentDay={currentDay} completedNight={completedNight} />
  </div>;
}
