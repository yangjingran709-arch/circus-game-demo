import { generateAudienceIntel } from '../../mechanics/audienceIntel';
import type { NightAudience } from '../../mechanics/nightAudience';
import { selectionRoster } from '../../mechanics/selectionRoster';
import { useMemo, useState, type AnimationEvent, type CSSProperties } from 'react';
import type { Session } from '../../state/session';
import { mothSelfBurn } from '../../data/animalFears';
import type { AnimalStatus } from '../../data/animals';
import { SpriteFrame } from '../SpriteFrame';
import { selectionArt } from './art';
import { IntelVendorPanel } from './IntelVendorPanel';
import { ProgramBoard } from './ProgramBoard';
import { SelectionCardList } from './SelectionCardList';
import { selectionLayout, selectionMotion } from './layout';
import './selection.css';

export function SelectionScene({ game, audience, start, paused }: { game: Session; audience: NightAudience; start: boolean; paused: boolean }) {
  const [arrived, setArrived] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const roster = selectionRoster(game);
  const intel = useMemo(() => generateAudienceIntel(audience), [audience]);
  const cards = roster.eligible.map(id => {
    const injuries = id === mothSelfBurn.animalId ? game.mothBurn?.injuries ?? 0 : 0;
    const status: AnimalStatus = injuries >= mothSelfBurn.injuriesBeforeDeath ? '灵魂' : injuries ? '伤残' : '健康';
    return { id, status };
  });

  function onPanelEnd(event: AnimationEvent<HTMLElement>) {
    const group = event.currentTarget.dataset.panel!;
    if (event.animationName !== `selection-${group}-in` || event.target !== event.currentTarget.firstElementChild) return;
    setArrived(current => current.includes(group) ? current : [...current, group]);
  }

  return <div className="selection-scene" data-selection-phase={!start ? 'initial' : arrived.length < 2 ? 'panels' : ready ? 'ready' : 'cards'}
    style={{
      '--selection-panel-duration': `${selectionMotion.panels}ms`,
      '--selection-card-duration': `${selectionMotion.cards}ms`,
    } as CSSProperties}>
    <SpriteFrame className="story-background" sprite={selectionArt.background} at={selectionLayout.background} />
    {start && <>
      <div className="selection-vendor-layer" data-panel="vendor" onAnimationEnd={onPanelEnd}><IntelVendorPanel intel={intel} paused={paused || !arrived.includes('vendor')} /></div>
      <div className="selection-program-layer" data-panel="program" onAnimationEnd={onPanelEnd}><ProgramBoard slots={roster.programSlots} /></div>
      {arrived.length === 2 && <SelectionCardList carryLimit={roster.limits.carry} cards={cards} ready={ready} onArrive={() => setReady(true)} />}
    </>}
  </div>;
}
