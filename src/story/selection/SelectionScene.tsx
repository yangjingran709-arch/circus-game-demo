import { generateAudienceIntel } from '../../mechanics/audienceIntel';
import type { NightAudience } from '../../mechanics/nightAudience';
import { selectionRoster } from '../../mechanics/selectionRoster';
import { useCallback, useMemo, useState, type AnimationEvent, type CSSProperties } from 'react';
import type { Session } from '../../state/session';
import { mothSelfBurn } from '../../data/animalFears';
import type { AnimalStatus } from '../../data/animals';
import { SpriteFrame } from '../SpriteFrame';
import { selectionArt } from './art';
import { IntelVendorPanel } from './IntelVendorPanel';
import { ProgramBoard } from './ProgramBoard';
import { SelectionCardList } from './SelectionCardList';
import { placeInProgram, removeFromProgram, type SelectionCard } from './programSelection';
import { useSelectionDrag } from './useSelectionDrag';
import { selectionLayout, selectionMotion } from './layout';
import './selection.css';

export function SelectionScene({ game, audience, start, paused, onConfirm }: { game: Session; audience: NightAudience; start: boolean; paused: boolean; onConfirm: (ids: string[]) => void }) {
  const [arrived, setArrived] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const roster = selectionRoster(game);
  const intel = useMemo(() => generateAudienceIntel(audience), [audience]);
  const [slots, setSlots] = useState(roster.programSlots);
  const place = useCallback((slot: number, id: string) => setSlots(current => placeInProgram(current, slot, id)), []);
  const drag = useSelectionDrag(slots, place, ready && !paused);
  const cards = roster.eligible.map<SelectionCard>(id => {
    const injuries = id === mothSelfBurn.animalId ? game.mothBurn?.injuries ?? 0 : 0;
    const status: AnimalStatus = injuries >= mothSelfBurn.injuriesBeforeDeath ? '灵魂' : injuries ? '伤残' : '健康';
    return { id, status, level: 1 };
  });

  const selected = slots.filter((id): id is string => id !== null);
  const cardsById = new Map(cards.map(card => [card.id, card]));
  // Filtering the original roster preserves its order after any sequence of withdrawals.
  const available = cards.filter(card => !slots.includes(card.id));

  function onPanelEnd(event: AnimationEvent<HTMLElement>) {
    const group = event.currentTarget.dataset.panel!;
    if (event.animationName !== `selection-${group}-in` || event.target !== event.currentTarget.firstElementChild) return;
    setArrived(current => current.includes(group) ? current : [...current, group]);
  }

  return <div className="selection-scene" ref={drag.root} onPointerMove={drag.move}
    onPointerUp={event => drag.release(event)} onPointerCancel={event => drag.release(event, true)}
    onLostPointerCapture={event => drag.release(event, true)}
    data-selection-phase={!start ? 'initial' : arrived.length < 2 ? 'panels' : ready ? 'ready' : 'cards'}
    style={{
      '--selection-panel-duration': `${selectionMotion.panels}ms`,
      '--selection-card-duration': `${selectionMotion.cards}ms`,
    } as CSSProperties}>
    <SpriteFrame className="story-background" sprite={selectionArt.background} at={selectionLayout.background} />
    {start && <>
      <div className="selection-vendor-layer" data-panel="vendor" onAnimationEnd={onPanelEnd}><IntelVendorPanel intel={intel} paused={paused || !arrived.includes('vendor')} /></div>
      <div className="selection-program-layer" data-panel="program" onAnimationEnd={onPanelEnd}><ProgramBoard slots={slots} cards={cardsById} targetSlot={drag.floating?.slot ?? null}
        onConfirm={ready && !paused && !drag.floating && selected.length > 0 ? () => onConfirm(selected) : undefined}
        onRemove={index => setSlots(current => removeFromProgram(current, index))} /></div>
      {arrived.length === 2 && <SelectionCardList carryLimit={roster.limits.carry} cards={available} ready={ready} paused={paused}
        dragging={drag.floating?.card.id} onGrab={drag.grab} onArrive={() => setReady(true)} />}
    </>}
    {drag.overlay}
  </div>;
}
