import { useEffect, useRef, useState } from 'react';
import { Button, Modal } from '../../components/UI';
import { CircusMap } from './CircusMap';
import { MapTutorial } from './MapTutorial';
import { mapFeatures, type MapFeature } from './MapFeatures';

const tutorialDelayMs = 500;

export function MapChapter({ paused, currentDay, completedNight, recruitmentPending, tutorialComplete, onSelect, onRecruit, onSkipRecruitment }: {
  paused: boolean;
  currentDay: number;
  completedNight: number;
  recruitmentPending: boolean;
  onRecruit: () => void;
  onSkipRecruitment: () => void;
  tutorialComplete: boolean;
  onSelect: () => void;
}) {
  const [arrived, setArrived] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [ready, setReady] = useState(false);
  const [feature, setFeature] = useState<MapFeature | null>(null);
  const selected = useRef(false);

  useEffect(() => {
    if (!arrived || tutorialComplete) return;
    const timer = window.setTimeout(() => setShowTutorial(true), tutorialDelayMs);
    return () => window.clearTimeout(timer);
  }, [arrived, tutorialComplete]);

  const canSelect = arrived && (tutorialComplete || ready) && !paused && feature === null && !recruitmentPending;
  function selectCurrentLocation() {
    if (selected.current || !canSelect) return;
    selected.current = true;
    onSelect();
  }

  return <>
    <CircusMap currentDay={currentDay} completedNight={completedNight} arrived={arrived} canSelect={canSelect}
      onArrived={() => setArrived(true)} onSelect={selectCurrentLocation} onFeature={setFeature} />
    {arrived && completedNight > 0 && <div className="map-night-actions">
      {recruitmentPending ? <>
        <Button primary disabled={paused || feature !== null} onClick={onRecruit}>动物招募</Button>
        <Button disabled={paused || feature !== null} onClick={onSkipRecruitment}>跳过招募</Button>
      </> : <Button primary disabled={!canSelect} onClick={selectCurrentLocation}>第 {currentDay} 夜</Button>}
    </div>}
    {showTutorial && !tutorialComplete && <MapTutorial paused={paused || feature !== null} onReady={setReady} />}
    {feature && <Modal title={mapFeatures[feature]} close={() => setFeature(null)}>
      <p>功能开发中。</p>
      <Button onClick={() => setFeature(null)}>关闭</Button>
    </Modal>}
  </>;
}
