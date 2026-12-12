import { seatUpgradePrice } from '../../data/economy';
import { audienceSeatIds, type AudienceSeatId } from '../../data/audienceSeats';
import { SeatUpgrade } from './SeatUpgrade';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { CardFan } from '../../components/cards/CardFan';
import { animalCardSize } from '../../components/cards/cardLayout';
import { mothSelfBurn } from '../../data/animalFears';
import type { AnimalStatus } from '../../data/animals';
import { audienceProfiles } from '../../data/audienceProfiles';
import { levels, seatCount } from '../../data/levels';
import { nightPhaseAt } from '../../data/nightPhases';
import { audienceArrivalTimes, createNightAudience, type NightAudience } from '../../mechanics/nightAudience';
import type { Session } from '../../state/session';
import { SpriteFrame, SpriteImage, spriteStyle } from '../SpriteFrame';
import { referenceScale, type Placement } from '../layout';
import { selectionLayout } from '../selection/layout';
import { programTagTotals, type SelectionCard } from '../selection/programSelection';
import { stageCardScale, stageCardStyle } from './stageCardLayout';
import { usePerformanceCards } from './usePerformanceCards';
import { audiencePortraitBoxRatios, audiencePortraits, performanceArt as art } from './art';
import { stagePatienceContext } from '../../mechanics/audiencePatience';
import { createPerformance, patienceStepMs, updatePerformance } from './state';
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

export function PerformanceScene({ game, audience, interactive, onTutorialComplete, onIncome, onFinish, onUpgradeSeat, spentIncome }: {
  game: Session;
  audience: NightAudience;
  interactive: boolean;
  onTutorialComplete: () => void;
  onIncome: (income: number) => void;
  onFinish: (income: number) => void;
  onUpgradeSeat: (id: AudienceSeatId) => boolean;
  spentIncome: number;
}) {
  const [performance, dispatch] = useReducer(updatePerformance, { audience, seatCount }, createPerformance);
  const nextArrival = useRef(0);
  const lastTick = useRef(0);
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const syncVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);
  useEffect(() => onIncome(performance.income), [onIncome, performance.income]);
  useEffect(() => {
    if (performance.phase === 'complete') onFinish(performance.income);
  }, [onFinish, performance.phase, performance.income]);
  const [tutorialVisible, setTutorialVisible] = useState(false);
  const needsTutorial = game.performanceTutorialComplete !== true;
  const playing = interactive && !hidden && !needsTutorial;

  useEffect(() => {
    if (!interactive || hidden || !needsTutorial || tutorialVisible) return;
    const timer = window.setTimeout(() => {
      const profile = createNightAudience(game, '入夜').members.find(item => item.profile.group === '儿童')?.profile
        ?? { ...tutorialChild, preferences: [...tutorialChild.preferences], tagRequirements: [] };
      dispatch({ type: 'audience-enter', night: game.night, seat: 0, profile, at: 0, upgraded: game.seats.includes(audienceSeatIds[0]) });
      nextArrival.current = 1;
      setTutorialVisible(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [game, hidden, interactive, needsTutorial, tutorialVisible]);
  const activeSeats = Math.min(audience.members.length, seatRows.length * seatColumns.length);
  const arrivalTimes = useMemo(() => audienceArrivalTimes(game.audienceSeed ?? 0, game.night, activeSeats),
    [game.audienceSeed, game.night, activeSeats]);
  const level = levels[game.night - 1];
  const cards = game.carried.map<SelectionCard>(id => {
    const injuries = id === mothSelfBurn.animalId ? game.mothBurn?.injuries ?? 0 : 0;
    const status: AnimalStatus = injuries >= mothSelfBurn.injuriesBeforeDeath ? '灵魂' : injuries ? '伤残' : '健康';
    return { id, status, level: 1 };
  });
  const drag = usePerformanceCards(level.stage.length, playing && performance.phase !== 'complete', game.stage);
  const cardsById = new Map(cards.map(card => [card.id, card]));
  const totals = programTagTotals(drag.stage, cardsById);
  const stage = stagePatienceContext(drag.stage.flatMap(id => {
    const card = id ? cardsById.get(id) : undefined;
    return card ? [card] : [];
  }), totals);
  const tick = useCallback((elapsedMs: number, _phase: ReturnType<typeof nightPhaseAt>, finished: boolean) => {
    while (lastTick.current + patienceStepMs <= elapsedMs + 1e-7) {
      const at = lastTick.current += patienceStepMs;
      const phase = nightPhaseAt(game.night, at / (level.seconds * 1000));
      while (nextArrival.current < arrivalTimes.length && at >= arrivalTimes[nextArrival.current]) {
        const seat = nextArrival.current++;
        const profile = createNightAudience(game, phase).members[seat].profile;
        dispatch({ type: 'audience-enter', night: game.night, seat, profile, at, upgraded: game.seats.includes(audienceSeatIds[seat]) });
      }
      dispatch({ type: 'tick', at, stage, game, spentIncome, phase });
    }
    if (finished && performance.phase !== 'complete') dispatch({ type: 'complete' });
  }, [arrivalTimes, game, level.seconds, performance.phase, spentIncome, stage]);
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
        const upgraded = game.seats.includes(audienceSeatIds[index]);
        const seat = performance.seats[index];
        const identity = seat.planned?.id ?? '';
        const portrait = audiencePortraits.get(identity);
        let portraitAt: Placement = [2, 2, 186];
        const boxRatio = audiencePortraitBoxRatios.get(identity);
        if (portrait && boxRatio !== undefined) {
          const [left, top, right, bottom] = portrait.ink;
          const ratio = (right - left) / (bottom - top);
          const boxWidth = Math.min(186, 186 * boxRatio);
          const width = Math.min(boxWidth, boxWidth / boxRatio * ratio);
          portraitAt = [(190 - width) / 2, 188 - width / ratio, width];
        }
        return <div key={audienceSeatIds[index]} className="performance-seat" data-audience-seat={index} data-status={seat.status}
          aria-label={`观众席 ${index + 1}${upgraded ? ' · 已升级' : index >= level.seats ? ' · 未解锁' : ''}`}>
          <SeatUpgrade x={x} y={y} number={index + 1} upgraded={upgraded}
            eligible={interactive && index < level.seats && performance.phase !== 'complete'}
            seatPrice={seatUpgradePrice(game.seats.length)} balance={game.gold + performance.income - spentIncome} onUpgrade={() => onUpgradeSeat(audienceSeatIds[index])} />
          {seat.patience !== null && <AudienceArrival key={`${seat.arrival}:${seat.status}`} at={[x, y, 190]}
            name={seat.planned?.name} patience={seat.patience} leaving={seat.status === 'leaving'} paused={!interactive || hidden}>
            {portrait
              ? <SpriteFrame sprite={portrait} at={portraitAt} />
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
