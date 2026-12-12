import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { CardFan } from '../../components/cards/CardFan';
import { animalCardSize } from '../../components/cards/cardLayout';
import { mothSelfBurn } from '../../data/animalFears';
import type { AnimalStatus } from '../../data/animals';
import { audienceProfiles } from '../../data/audienceProfiles';
import { levels, seatCount } from '../../data/levels';
import type { NightPhase } from '../../data/nightPhases';
import { audienceArrivalTimes, createNightAudience, type NightAudience } from '../../mechanics/nightAudience';
import type { Session } from '../../state/session';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { referenceScale } from '../layout';
import { selectionLayout } from '../selection/layout';
import { programTagTotals, type SelectionCard } from '../selection/programSelection';
import { stageCardScale, stageCardStyle } from './stageCardLayout';
import { usePerformanceCards } from './usePerformanceCards';
import { performanceArt as art } from './art';
import { createPerformance, updatePerformance } from './state';
import { PerformanceClock, performancePanelAt } from './PerformanceClock';
import { TutorialFrame } from '../map/MapTutorial';
import { performanceTutorialLines, performanceTutorialPlacement } from './tutorial';
import { AudienceArrival } from './AudienceArrival';
import './performance.css';

const tutorialChild = audienceProfiles.find(profile => profile.group === '儿童')!;

const stageColumns = [370, 624];
const stageRows = [71, 377, 685];
const seatColumns = [1168, 1429];
const seatRows = [76, 297, 517, 738];
const badges = [
  { tag: '强力', sprite: art.power },
  { tag: '神技', sprite: art.divine },
  { tag: '炫目', sprite: art.dazzling },
  { tag: '势众', sprite: art.crowd },
  { tag: '怪诞', sprite: art.oddity },
] as const;
const handCurve = { spread: 1.02, arc: 14, angle: 10 };
const handHeight = selectionLayout.cards.width * referenceScale * animalCardSize.height / animalCardSize.width;

export function PerformanceScene({ game, audience, interactive, onTutorialComplete }: {
  game: Session;
  audience: NightAudience;
  interactive: boolean;
  onTutorialComplete: () => void;
}) {
  const [performance, dispatch] = useReducer(updatePerformance, { audience, seatCount }, createPerformance);
  const nextArrival = useRef(0);
  const [tutorialVisible, setTutorialVisible] = useState(false);
  const needsTutorial = game.performanceTutorialComplete !== true;
  const playing = interactive && !needsTutorial;

  useEffect(() => {
    if (!interactive || !needsTutorial || tutorialVisible) return;
    const timer = window.setTimeout(() => {
      const profile = createNightAudience(game, '入夜').members.find(item => item.profile.group === '儿童')?.profile
        ?? { ...tutorialChild, preferences: [...tutorialChild.preferences], tagRequirements: [] };
      dispatch({ type: 'audience-enter', seat: 0, profile });
      nextArrival.current = 1;
      setTutorialVisible(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [game, interactive, needsTutorial, tutorialVisible]);
  const activeSeats = Math.min(audience.members.length, seatRows.length * seatColumns.length);
  const arrivalTimes = useMemo(() => audienceArrivalTimes(game.audienceSeed ?? 0, game.night, activeSeats),
    [game.audienceSeed, game.night, activeSeats]);
  const tick = useCallback((elapsedMs: number, phase: NightPhase, finished: boolean) => {
    if (finished) {
      if (performance.phase !== 'complete') dispatch({ type: 'phase', phase: 'complete' });
      return;
    }
    if (performance.phase === 'ready') dispatch({ type: 'phase', phase: 'performing' });
    if (nextArrival.current >= arrivalTimes.length || elapsedMs < arrivalTimes[nextArrival.current]) return;
    const incoming = createNightAudience(game, phase);
    while (nextArrival.current < arrivalTimes.length && elapsedMs >= arrivalTimes[nextArrival.current]) {
      const seat = nextArrival.current++;
      dispatch({ type: 'audience-enter', seat, profile: incoming.members[seat].profile });
    }
  }, [arrivalTimes, game, performance.phase]);
  const level = levels[game.night - 1];
  const cards = game.carried.map<SelectionCard>(id => {
    const injuries = id === mothSelfBurn.animalId ? game.mothBurn?.injuries ?? 0 : 0;
    const status: AnimalStatus = injuries >= mothSelfBurn.injuriesBeforeDeath ? '灵魂' : injuries ? '伤残' : '健康';
    return { id, status, level: 1 };
  });
  const drag = usePerformanceCards(level.stage.length, playing && performance.phase !== 'complete', stageColumns.length * stageRows.length);
  const cardsById = new Map(cards.map(card => [card.id, card]));
  const totals = programTagTotals(drag.stage, cardsById);
  const waiting = cards.filter(card => !drag.stage.includes(card.id));
  const compact = !!drag.flight && !drag.flight.fromStage &&
    (!drag.flight.target || 'slot' in drag.flight.target);

  return <div className="performance-scene" ref={drag.root} data-performance-phase={performance.phase}
    onPointerMove={drag.move} onPointerUp={event => drag.finish(event)}
    onPointerCancel={event => drag.finish(event, true)} onLostPointerCapture={event => drag.finish(event, true)}>
    <SpriteFrame className="story-background" sprite={art.background} at={[0, 0, 2048]} />
    <section aria-label="登台动物的辅助特长">
      {badges.map(({ tag, sprite }, index) => {
        const width = 96;
        const [left, top, right, bottom] = sprite.ink;
        const height = width * (bottom - top) / (right - left);
        return <div key={tag} className="story-sprite performance-badge"
          style={spriteStyle(sprite, [72, 245 + index * 103 - height / 2, width])} aria-label={`${tag} ×${totals[tag]}`}>
          <SpriteImage sprite={sprite} /><span aria-hidden="true">×{totals[tag]}</span>
        </div>;
      })}
    </section>
    <section aria-label="演出位置">
      {drag.stage.map((id, index) => {
        const card = id ? cardsById.get(id) : undefined;
        const x = stageColumns[index % 2];
        const y = stageRows[Math.floor(index / 2)];
        return <div key={index} className="story-sprite performance-stage-slot" data-stage-slot={index}
          style={spriteStyle(art.stageSlot, [x, y, 212])}
          data-stage-animal={card?.id} data-drop-target={drag.targetSlot === index || undefined}
          aria-label={`演出位 ${index + 1}`}>
          {card ? <AnimalCard animalId={card.id} status={card.status} level={card.level}
            scale={stageCardScale} style={stageCardStyle} inspectable={false}
            data-dragging={drag.flight?.card.id === card.id || undefined}
            onPointerDown={event => drag.start(event, card, true)}
            onClick={event => drag.withdraw(card, event.currentTarget)} />
            : <SpriteImage sprite={art.stageSlot} />}
        </div>;
      })}
    </section>
    <section aria-label="观众席">
      {seatRows.flatMap((y, row) => seatColumns.map((x, column) => {
        const index = row * seatColumns.length + column;
        const upgraded = game.seats.includes(index);
        const seat = performance.seats[index];
        return <div key={index} className="performance-seat" data-audience-seat={index} data-status={seat.status}
          aria-label={`观众席 ${index + 1}${upgraded ? ' · 已升级' : index >= level.seats ? ' · 未解锁' : ''}`}>
          <SpriteFrame sprite={upgraded ? art.upgradedSeat : art.seat} at={[x, y, 190]} />
          <SpriteFrame className="performance-seat-badge" sprite={upgraded ? art.upgradedBadge : art.lockedArrow} at={[x + 138, y + 122, 79]} />
          {seat.status === 'seated' && <AudienceArrival key={seat.arrival} at={[x, y, 190]} name={seat.planned?.name}>
            {seat.planned?.group === '儿童'
              ? <SpriteFrame sprite={art.audienceChild} at={[2, 2, 186]} />
              : <output>{seat.planned?.name}</output>}
          </AudienceArrival>}
        </div>;
      }))}
    </section>
    <section aria-label="演出统计和信息">
      <SpriteFrame sprite={art.panel} at={performancePanelAt} />
      <PerformanceClock night={game.night} seconds={level.seconds} paused={!playing} onTick={tick} />
    </section>
    <div className="performance-hand" inert={!playing}>
      <div className="performance-return-zone" data-card-return-zone />
      <CardFan animals={waiting} height={handHeight} curve={handCurve} exposure={.59} leftInFront
        dragging={drag.flight?.card.id} compact={compact} onGrab={(event, id) => {
          const card = cardsById.get(id);
          if (card) drag.start(event, card);
        }} />
    </div>
    {drag.image}
    {needsTutorial && tutorialVisible && <TutorialFrame paused={!interactive} lines={performanceTutorialLines}
      placement={performanceTutorialPlacement} label="推进演出教学" dismissible onComplete={onTutorialComplete} />}
  </div>;
}
