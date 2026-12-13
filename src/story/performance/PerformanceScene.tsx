import { changeGold } from '../../mechanics/gold';
import { paths } from '../../routes/paths';
import { useGame } from '../../state/GameContext';
import { useStageIdleMotion } from './useStageIdleMotion';
import { AudienceInfoPanel, AudiencePreferenceSummary } from './AudienceInfoPanel';
import { audienceHeadClip } from './audienceHead';
import { ObjectivePanel } from './ObjectivePanel';
import { animalGrowth } from '../../mechanics/training';
import { seatUpgradePrice } from '../../data/economy';
import { audienceSeatIds, type AudienceSeatId } from '../../data/audienceSeats';
import { SeatUpgrade } from './SeatUpgrade';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimalCard } from '../../components/cards/AnimalCard';
import { CardFan } from '../../components/cards/CardFan';
import { animalCardSize } from '../../components/cards/cardLayout';
import { burnMoth, cardHealth, placeOnStage } from '../../mechanics/animalHealth';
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
import { createPerformance, patienceStepMs, updatePerformance, type PerformanceState } from './state';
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

export function PerformanceScene({ game, audience, interactive, onFinish, onUpgradeSeat }: {
  game: Session;
  audience: NightAudience;
  interactive: boolean;
  onFinish: (runId: string) => void;
  onUpgradeSeat: (id: AudienceSeatId) => boolean;
}) {
  const { transact } = useGame();
  const [runId] = useState(game.performanceRunId);
  const [startElapsedMs] = useState(game.performance?.state?.elapsedMs ?? 0);
  const [performance, setPerformance] = useState(() => game.performance?.state ??
    createPerformance({ audience, seatCount, objectives: game.nightObjectives?.[game.night] ?? [] }));
  const advance = useCallback((apply: (state: PerformanceState, session: Session) => PerformanceState) => {
    const saved = transact(session => {
      if (!runId || session.performanceRunId !== runId || session.checkpoint !== paths.performance) return null;
      const state = session.performance?.state ?? performance;
      const next = apply(state, session);
      if (next === state) return null;
      const posted = changeGold(session, next.income - state.income);
      return posted && { ...posted, performance: { state: next, seatSpending: session.performance?.seatSpending ?? 0 } };
    });
    if (saved?.performance?.state) setPerformance(saved.performance.state);
  }, [performance, runId, transact]);
  const [hovered, setHovered] = useState<{ index: number; arrival: number } | null>(null);
  const hoveredSeat = hovered ? performance.seats[hovered.index] : undefined;
  const inspected = interactive && hoveredSeat?.status === 'seated' && hoveredSeat.arrival === hovered?.arrival
    ? hoveredSeat : undefined;
  useEffect(() => {
    if (!inspected) setHovered(null);
  }, [inspected]);

  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const syncVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);
  useEffect(() => {
    if (runId && performance.phase === 'complete') onFinish(runId);
  }, [onFinish, performance.phase, runId]);
  const [tutorialVisible, setTutorialVisible] = useState(() => performance.seats.some(seat => seat.arrival > 0));
  const completeTutorial = () => transact(session => session.performanceRunId === runId
    ? { ...session, performanceTutorialComplete: true } : null);
  const needsTutorial = game.performanceTutorialComplete !== true;
  const playing = interactive && !hidden && !needsTutorial;

  useEffect(() => {
    if (!interactive || hidden || !needsTutorial || tutorialVisible) return;
    const timer = window.setTimeout(() => {
      const profile = createNightAudience(game, '入夜').members.find(item => item.profile.group === '儿童')?.profile
        ?? { ...tutorialChild, preferences: [...tutorialChild.preferences], tagRequirements: [] };
      advance((state, session) => updatePerformance(state, {
        type: 'audience-enter', night: session.night, seat: 0, profile, at: 0,
        upgraded: session.seats.includes(audienceSeatIds[0]),
      }));
      setTutorialVisible(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [advance, game, hidden, interactive, needsTutorial, tutorialVisible]);
  const activeSeats = Math.min(audience.members.length, seatRows.length * seatColumns.length);
  const arrivalTimes = useMemo(() => audienceArrivalTimes(game.audienceSeed ?? 0, game.night, activeSeats),
    [game.audienceSeed, game.night, activeSeats]);
  const level = levels[game.night - 1];
  const [hits, setHits] = useState<ReadonlySet<string>>(new Set());
  const [fallen, setFallen] = useState(new Map<number, SelectionCard>());
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const cards = game.carried.map<SelectionCard>(id => ({ id, level: animalGrowth(game, id), status: cardHealth(game, id) }));

  function applyHealthChange(apply: (session: Session) => Session, positions: Session['stage']) {
    let before = game;
    const next = transact(session => {
      if (session.performanceRunId !== runId || session.checkpoint !== paths.performance) return null;
      before = session;
      return apply(session);
    });
    if (!next) return;
    const affected = Object.entries(next.injuries ?? {}).filter(([id, injury]) => injury !== before.injuries?.[id]);
    const deaths = new Map<number, SelectionCard>();
    const injuries = new Set<string>();
    for (const [id, injury] of affected) {
      if (injury.state === 'injured') injuries.add(id);
      else if (before.injuries?.[id]?.state !== 'dead') {
        const slot = positions.indexOf(id);
        if (slot >= 0) deaths.set(slot, { id, level: animalGrowth(before, id), status: cardHealth(before, id) });
      }
    }
    if (deaths.size) setFallen(current => new Map([...current, ...deaths]));
    if (injuries.size) {
      setHits(injuries);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setHits(new Set()), 520);
    }
  }

  const drag = usePerformanceCards(level.stage.length, playing && performance.phase !== 'complete' && !hits.size && !fallen.size, game.stage,
    positions => applyHealthChange(session => placeOnStage(session, positions), positions));
  const stopCardIdle = useStageIdleMotion(drag.root,
    playing && performance.phase !== 'complete' && !hits.size && !fallen.size && !drag.flight, drag.stage);
  const cardsById = new Map(cards.map(card => [card.id, card]));
  const totals = programTagTotals(drag.stage, cardsById);
  const stage = stagePatienceContext(drag.stage.flatMap(id => {
    const card = id ? cardsById.get(id) : undefined;
    return card ? [card] : [];
  }), totals);
  const tick = useCallback((elapsedMs: number, _phase: ReturnType<typeof nightPhaseAt>, finished: boolean) => {
    advance((previous, session) => {
      if (previous.phase === 'complete') return previous;
      let next = previous;
      let arrival = previous.seats.filter(seat => seat.arrival > 0).length;
      for (let at = previous.elapsedMs + patienceStepMs; at <= elapsedMs + 1e-7; at += patienceStepMs) {
        const phase = nightPhaseAt(session.night, at / (level.seconds * 1000));
        while (arrival < arrivalTimes.length && at >= arrivalTimes[arrival]) {
          const seat = arrival++;
          const profile = createNightAudience(session, phase).members[seat].profile;
          next = updatePerformance(next, { type: 'audience-enter', night: session.night, seat, profile, at,
            upgraded: session.seats.includes(audienceSeatIds[seat]) });
        }
        // Earlier events in this tick batch have not been posted to Session.gold yet.
        const balance = session.gold + next.income - previous.income;
        next = updatePerformance(next, { type: 'tick', at, stage, game: session, balance, phase });
      }
      return finished && !fallen.size ? updatePerformance(next, { type: 'complete' }) : next;
    });
  }, [advance, arrivalTimes, fallen.size, level.seconds, stage]);
  useEffect(() => {
    if (!playing || hits.size || fallen.size || drag.flight || performance.phase === 'complete') return;
    applyHealthChange(session => burnMoth(session, performance.elapsedMs), game.stage);
  });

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
        const dying = fallen.get(index);
        const card = dying ?? (id ? cardsById.get(id) : undefined);
        const x = stageColumns[index % 2];
        const y = stageRows[Math.floor(index / 2)];
        return <div key={index} className="story-sprite performance-stage-slot" data-stage-slot={index}
          style={spriteStyle(art.stageSlot, [x, y, 212])}
          data-stage-animal={id ?? undefined} data-drop-target={drag.targetSlot === index || undefined}
          aria-label={`演出位 ${index + 1}${!card && drag.stageFull ? ' · 不可使用' : ''}`}>
          {card ? <AnimalCard animalId={card.id} status={card.status} level={card.level}
            scale={stageCardScale} style={stageCardStyle} inspectable={false}
            data-injury-hit={hits.has(card.id) || undefined}
            data-dragging={drag.flight?.card.id === card.id || undefined}
            data-death-flip={dying?.id}
            inert={!!dying}
            onAnimationEnd={dying ? event => {
              if (event.animationName !== 'performance-death-flip') return;
              setFallen(current => {
                const remaining = new Map(current);
                remaining.delete(index);
                return remaining;
              });
            } : undefined}
            onPointerEnter={dying ? undefined : event => stopCardIdle(event.currentTarget)}
            onPointerDown={dying ? undefined : event => {
              stopCardIdle(event.currentTarget);
              drag.start(event, card, true);
            }}
            onClick={dying ? undefined : event => drag.withdraw(card, event.currentTarget)} />
            : <>
              <SpriteImage sprite={art.stageSlot} />
              {drag.stageFull && <span className="performance-stage-unavailable" aria-hidden="true">不可使用</span>}
            </>}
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
          <SeatUpgrade x={x} y={y} rowLeft={seatColumns[0]} number={index + 1} upgraded={upgraded}
            eligible={interactive && index < level.seats && performance.phase !== 'complete'}
            seatPrice={seatUpgradePrice(game.seats.length)} balance={game.gold} onUpgrade={() => onUpgradeSeat(audienceSeatIds[index])} />
          {seat.patience !== null && <AudienceArrival key={`${seat.arrival}:${seat.status}`} at={[x, y, 190]}
            name={seat.planned?.name} patience={seat.patience} leaving={seat.status === 'leaving'} paused={!interactive || hidden}>
            {portrait
              ? <>
                <SpriteFrame sprite={portrait} at={portraitAt} />
                {interactive && seat.status === 'seated' && <div className="story-sprite performance-audience-head"
                  aria-hidden="true" style={{ ...spriteStyle(portrait, portraitAt), clipPath: audienceHeadClip(identity, portrait) }}
                  onPointerEnter={event => {
                    if (event.pointerType === 'mouse') setHovered({ index, arrival: seat.arrival });
                  }}
                  onPointerLeave={() => setHovered(current =>
                    current?.index === index && current.arrival === seat.arrival ? null : current)} />}
              </>
              : <output>{seat.planned?.name}</output>}
          </AudienceArrival>}
        </div>;
      }))}
    </section>
    <section aria-label="演出统计和信息">
      <SpriteFrame sprite={art.panel} at={performancePanelAt} className={inspected?.planned ? 'performance-panel-art-trimmed' : undefined} />
      <PerformanceClock night={game.night} seconds={level.seconds} paused={!playing} startElapsedMs={startElapsedMs} onTick={tick} />
      <ObjectivePanel objectives={performance.objectives} />
      {inspected?.planned ? <AudienceInfoPanel profile={inspected.planned} />
        : <AudiencePreferenceSummary seats={performance.seats} elapsedMs={performance.elapsedMs} />}
    </section>
    <div className="performance-hand" inert={!playing}>
      <div className="performance-return-zone" data-card-return-zone />
      <CardFan animals={waiting} hits={hits} height={handHeight} curve={handCurve} exposure={.59} leftInFront
        dragging={drag.flight?.card.id} compact={compact} onGrab={(event, id) => {
          const card = cardsById.get(id);
          if (card) drag.start(event, card);
        }} />
    </div>
    {drag.image}
    {needsTutorial && tutorialVisible && <TutorialFrame paused={!interactive} lines={performanceTutorialLines}
      placement={performanceTutorialPlacement} label="推进演出教学" dismissible onComplete={completeTutorial} />}
  </div>;
}
