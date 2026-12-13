import { useEffect, useRef, useState } from 'react';
import { ritualNight } from '../../data/levels';
import { Button, Modal } from '../../components/UI';
import { CircusMap } from './CircusMap';
import { MapTutorial } from './MapTutorial';
import { mapFeatures, type MapFeature } from './MapFeatures';

const tutorialDelayMs = 500;

export function MapChapter({ paused, currentDay, completedNight, tutorialComplete, onSelect, onTraining, onSummon, onRitual, onHealing }: {
  paused: boolean;
  currentDay: number;
  completedNight: number;
  tutorialComplete: boolean;
  onSummon: () => void;
  onRitual: () => void;
  onHealing: () => void;
  onTraining: () => void;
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

  const canSelect = arrived && (tutorialComplete || ready) && !paused && feature === null;
  function selectCurrentLocation() {
    if (selected.current || !canSelect) return;
    selected.current = true;
    onSelect();
  }

  return <>
    <CircusMap currentDay={currentDay} completedNight={completedNight} arrived={arrived} canSelect={canSelect}
      onArrived={() => setArrived(true)} onSelect={selectCurrentLocation} onFeature={item => {
        if (paused) return;
        if (item === 'training') onTraining();
        else if (item === 'healing') onHealing();
        else if (currentDay >= ritualNight && item === 'summon') onSummon();
        else if (currentDay >= ritualNight && item === 'sacrifice') onRitual();
        else setFeature(item);
      }} />
    {showTutorial && !tutorialComplete && <MapTutorial paused={paused || feature !== null} onReady={setReady} />}
    {feature && <Modal title={mapFeatures[feature]} close={() => setFeature(null)}>
      <p>功能开发中。</p>
      <Button onClick={() => setFeature(null)}>关闭</Button>
    </Modal>}
  </>;
}
