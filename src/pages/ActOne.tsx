import { DoctorScene } from '../story/doctor/DoctorScene';
import { preloadDoctorArt } from '../story/doctor/art';
import { RitualScene } from '../story/ritual/RitualScene';
import { preloadRitualArt } from '../story/ritual/art';
import { SummonScene } from '../story/summon/SummonScene';
import { preloadSummonArt } from '../story/summon/art';
import { ritualNight } from '../data/levels';
import { createObjectives, replaceLegacyObjectives } from '../story/performance/objectives';
import { TrainingScene } from '../story/training/TrainingScene';
import { preloadTrainingArt } from '../story/training/art';
import type { AudienceSeatId } from '../data/audienceSeats';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import type { HomeTransitionContext } from '../components/useHomeTransition';
import { ActionLink, Button, Modal } from '../components/UI';
import { animalsById } from '../data/animals';
import { closeRecruitment, settleNight } from '../mechanics/nightProgression';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';
import { actOne } from '../story/config';
import { ActOneStage } from '../story/ActOneStage';
import { StoryHud, type StoryMenu } from '../story/StoryHud';
import { useSceneTransition } from '../story/sceneTransition';
import { FailureBanner, preloadFailureBanner } from '../story/performance/FailureBanner';
import { PerformanceScene } from '../story/performance/PerformanceScene';
import { preloadPerformanceArt } from '../story/performance/art';
import { preloadProgramPortraits, preloadSelectionArt } from '../story/selection/art';
import { MapTransition, useMapTransition } from '../story/selection/MapTransition';
import { SelectionScene } from '../story/selection/SelectionScene';
import { MapChapter } from '../story/map/MapChapter';
import { createStarterSession } from '../story/createStarterSession';
import { DialogueScene } from '../story/DialogueScene';
import { MerchantScene, preloadMerchantArt } from '../story/MerchantScene';
import { recruitmentMotion, recruitmentMotionStyle } from '../story/recruitmentMotion';

const performanceTransition = { fadeOut: 400, hold: 1500, fadeIn: 600 };
const afterPaint = () => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

export function ActOne() {
  const { homeTransitionActive } = useOutletContext<HomeTransitionContext>();
  const [selected, setSelected] = useState<string[]>([]);
  const nightSettled = useRef(false);
  const [performanceFailed, setPerformanceFailed] = useState(false);
  const [performanceAttempt, setPerformanceAttempt] = useState(0);
  const [leavingSelection, setLeavingSelection] = useState(false);
  const [trainingLeaving, setTrainingLeaving] = useState(false);
  const [trainingEntrance, setTrainingEntrance] = useState<{ path: string; ready: Promise<void> } | null>(null);
  const [menu, setMenu] = useState<StoryMenu | null>(null);
  const { game, audience, hasSave, update, transact, upgradeSeat, buyRecruitmentOffer, trainAnimal, collectSoul, woundSacrificeDonor, completeSacrifice, buyTreatment, completeTreatment } = useGame();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const directMap = pathname === paths.map;
  const directSummon = pathname === paths.summon;
  const directTraining = pathname === paths.training;
  const directRitual = pathname === paths.ritual;
  const directDoctor = pathname === paths.doctor;
  const directWorkshop = directTraining || directSummon || directRitual || directDoctor;
  const directSelection = pathname === paths.selection;
  const directPerformance = pathname === paths.performance;
  const directMerchant = pathname === paths.merchant;
  const transition = useSceneTransition(directMap || directWorkshop || directSelection || directPerformance || directMerchant);
  const mapTransition = useMapTransition();
  useEffect(() => {
    if (directPerformance) void preloadFailureBanner();
    else if (mapTransition.phase === 'clear') setPerformanceFailed(false);
  }, [directPerformance, mapTransition.phase]);
  const completedNight = game.completedNight ?? game.night - 1;
  useEffect(() => {
    if (!directWorkshop) setTrainingLeaving(false);
  }, [directWorkshop]);

  const savedObjectives = game.nightObjectives?.[game.night];
  const legacyObjectives = savedObjectives?.some(goal => goal.kind === 'calm');
  const onMap = transition.phase === 'map';

  useEffect(() => {
    if (onMap && !directMap && !directWorkshop && !directSelection && !directPerformance && !directMerchant) navigate(paths.map, { replace: true });
  }, [onMap, directMap, directWorkshop, directSelection, directPerformance, directMerchant, navigate]);

  useEffect(() => {
    if (directPerformance && hasSave && game.checkpoint === paths.performance &&
        (!game.performanceRunId || !savedObjectives || legacyObjectives)) {
      transact(session => {
        if (session.checkpoint !== paths.performance) return null;
        const objectives = session.nightObjectives?.[session.night];
        if (session.performanceRunId && objectives && !objectives.some(goal => goal.kind === 'calm')) return null;
        return {
          ...session, performanceRunId: session.performanceRunId ?? crypto.randomUUID(),
          nightObjectives: { ...session.nightObjectives, [session.night]: replaceLegacyObjectives(session,
            objectives ?? session.performance?.state?.objectives ?? createObjectives(session)) },
        };
      });
    }
  }, [directPerformance, game, hasSave, legacyObjectives, savedObjectives, transact]);

  const finishPerformance = useCallback((runId: string) => {
    if (nightSettled.current) return;
    const next = transact(session => {
      const state = session.performance?.state;
      if (session.checkpoint !== paths.performance || session.performanceRunId !== runId || state?.phase !== 'complete') return null;
      const { income, objectives, ledger } = state;
      const success = objectives.length > 0 && objectives.every(goal => goal.complete);
      const nightObjectives = { ...session.nightObjectives };
      if (success) delete nightObjectives[session.night];
      else nightObjectives[session.night] = objectives;
      const settled = settleNight({ ...session, nightObjectives }, income, success, ledger.admission + ledger.reward);
      return success ? settled : { ...settled, result: { success: false, income, actual: true, objectiveFailure: true } };
    });
    if (!next) return;
    nightSettled.current = true;
    if (next.result?.objectiveFailure) {
      setPerformanceFailed(true);
      return;
    }
    if (next.checkpoint === paths.merchant) {
      const assetsReady = preloadMerchantArt();
      mapTransition.start(async () => {
        await assetsReady;
        navigate(paths.merchant, { replace: true });
        await afterPaint();
      });
      return;
    }
    navigate(next.checkpoint, { replace: true });
  }, [mapTransition, navigate, transact]);

  function buySeat(id: AudienceSeatId) {
    return !!game.performanceRunId && upgradeSeat(id, game.performanceRunId);
  }

  function select(id: string) {
    setSelected(current => current.includes(id) || current.length >= 3 ? current : [...current, id]);
  }

  function finish() {
    if (selected.length !== 3) return;
    update({ ...createStarterSession(selected), checkpoint: paths.map });
    transition.begin();
  }

  function openSelection() {
    if (game.recruitmentPending) return;
    const assetsReady = Promise.all([preloadSelectionArt(), preloadProgramPortraits(game.owned)]);
    mapTransition.start(async () => {
      await assetsReady;
      if (!transact(session => session.checkpoint === paths.map && !session.recruitmentPending
        ? { ...session, mapTutorialComplete: true, checkpoint: paths.selection } : null)) return;
      navigate(paths.selection);
    });
  }

  function openPerformance(carried: string[]) {
    if (!carried.length || mapTransition.phase !== 'clear') return;
    const assetsReady = preloadPerformanceArt();
    setLeavingSelection(true);
    mapTransition.start(async () => {
      const blackHold = new Promise<void>(resolve => setTimeout(resolve, performanceTransition.hold));
      await Promise.all([assetsReady, afterPaint()]);
      nightSettled.current = false;
      const next = transact(session => {
        if (session.checkpoint !== paths.selection) return null;
        const roster = { ...session, carried };
        const objectives = session.nightObjectives?.[session.night] ?? createObjectives(roster);
        return {
          ...roster, stage: session.stage.map(() => null), result: null, performance: undefined,
          checkpoint: paths.performance, performanceRunId: crypto.randomUUID(),
          nightObjectives: { ...session.nightObjectives, [session.night]: replaceLegacyObjectives(roster, objectives) },
        };
      });
      if (!next) {
        setLeavingSelection(false);
        return;
      }
      navigate(paths.performance);
      await afterPaint();
      const images = document.querySelectorAll<HTMLImageElement>('.performance-scene img');
      await Promise.all([blackHold, document.fonts.ready, ...Array.from(images, image => image.decode().catch(() => {}))]);
      setLeavingSelection(false);
    });
  }

  function restartPerformance() {
    const next = transact(session => {
      if (session.checkpoint !== paths.performance || session.performanceRunId !== game.performanceRunId) return null;
      const state = session.performance?.state;
      const income = state?.income ?? 0;
      const earned = state ? state.ledger.admission + state.ledger.reward : 0;
      const settled = settleNight(session, income, false, earned);
      return {
        ...settled, checkpoint: paths.performance, result: null,
        stage: session.stage.map(() => null), performanceRunId: crypto.randomUUID(),
        nightObjectives: { ...session.nightObjectives, [session.night]: state?.objectives ??
          session.nightObjectives?.[session.night] ?? createObjectives(session) },
      };
    });
    if (!next) return;
    setPerformanceAttempt(attempt => attempt + 1);
    setMenu(null);
  }

  const leaveTraining = useCallback(() => {
    setMenu(null);
    setTrainingLeaving(true);
  }, []);

  if (directWorkshop && hasSave && ((game.checkpoint !== paths.map && !(directRitual && game.checkpoint === paths.prep)) || game.recruitmentPending || ((directSummon || directRitual) && game.night < ritualNight))) {
    return <Navigate to={game.checkpoint} replace />;
  }

  if (((directWorkshop || directMap || directSelection || directPerformance || directMerchant) && !hasSave) ||
    (pathname !== paths.actOne && !directMap && !directWorkshop && !directSelection && !directPerformance && !directMerchant)) {
    return <Navigate to={paths.home} replace />;
  }

  // The save can update before the router commits the new scene during a blackout.
  if (mapTransition.phase === 'clear' && !(directPerformance && performanceFailed) && (directMap || directSelection || directPerformance || directMerchant) &&
      game.checkpoint !== pathname) return <Navigate to={game.checkpoint} replace />;

  function returnToMap() {
    setMenu(null);
    if (transact(session => session.checkpoint === paths.selection ? { ...session, checkpoint: paths.map } : null)) navigate(paths.map);
  }

  function finishMerchant() {
    const next = transact(session => session.checkpoint === paths.merchant ? closeRecruitment(session) : null);
    if (!next) return;
    navigate(paths.map, { replace: true });
  }

  const owned = onMap ? game.owned : selected;
  const hud = <StoryHud newGamePreview={pathname === paths.actOne && !onMap} onMenu={next => {
    if (mapTransition.phase === 'clear' && !performanceFailed && !trainingEntrance && !trainingLeaving && !(directRitual && game.pendingSacrifice) && !(directDoctor && game.pendingTreatment)) setMenu(next);
  }} />;
  return <DialogueScene scene={actOne} paused={menu !== null} onFinish={finish}
    style={recruitmentMotionStyle} phase={directDoctor ? 'doctor' : directRitual ? 'ritual' : directSummon ? 'summon' : directTraining ? 'training' : directMerchant ? 'merchant' : directPerformance ? 'performance' : directSelection ? 'selection' : transition.phase} onExitLayer={transition.exitLayer}
    merchant={directMerchant && <MerchantScene key={game.night} hud={hud} revealed={mapTransition.phase === 'clear'}
      arriving={mapTransition.phase === 'in' || mapTransition.phase === 'clear'} paused={menu !== null} game={game} onBuy={buyRecruitmentOffer} onFinish={finishMerchant} />}
    selection={<SelectionScene game={game} audience={audience} start={mapTransition.phase === 'clear' || leavingSelection} paused={menu !== null || mapTransition.phase !== 'clear'} onConfirm={openPerformance} />}
    performance={directPerformance && ((game.performanceRunId && savedObjectives && !legacyObjectives) || nightSettled.current) && <PerformanceScene key={performanceAttempt} game={game} audience={audience} interactive={!performanceFailed && !homeTransitionActive && menu === null && mapTransition.phase === 'clear'}
      onUpgradeSeat={buySeat} onFinish={finishPerformance} />}
    training={directDoctor ? <DoctorScene game={game} paused={menu !== null} buy={buyTreatment} heal={completeTreatment}
      leaving={trainingLeaving} onReturn={leaveTraining} onExit={() => navigate(paths.map, { replace: true })} />
      : directRitual ? <RitualScene game={game} paused={menu !== null} wound={woundSacrificeDonor} sacrifice={completeSacrifice}
      leaving={trainingLeaving} onReturn={leaveTraining} onExit={() => {
        transact(session => session.checkpoint === paths.prep ? { ...session, checkpoint: paths.map } : null);
        navigate(paths.map, { replace: true });
      }} />
      : directSummon ? <SummonScene game={game} paused={menu !== null} collect={collectSoul}
      leaving={trainingLeaving} onReturn={leaveTraining} onExit={() => navigate(paths.map, { replace: true })} />
      : directTraining && <TrainingScene game={game} paused={menu !== null} train={trainAnimal}
      leaving={trainingLeaving} onReturn={leaveTraining} onExit={() => navigate(paths.map, { replace: true })} />}
    map={<div className="training-map-exit" inert={trainingEntrance !== null} data-leaving={trainingEntrance !== null || undefined}
      onAnimationEnd={async event => {
        if (event.target !== event.currentTarget || !trainingEntrance) return;
        await trainingEntrance.ready;
        setTrainingEntrance(null);
        navigate(trainingEntrance.path);
      }}>
      <MapChapter paused={menu !== null || mapTransition.phase !== 'clear' || !!trainingEntrance} currentDay={game.night}
        completedNight={completedNight} tutorialComplete={game.mapTutorialComplete === true} onSelect={openSelection}
        onRitual={() => { if (!game.recruitmentPending && !trainingEntrance) setTrainingEntrance({ path: paths.ritual, ready: preloadRitualArt() }); }}
        onSummon={() => { if (!game.recruitmentPending && !trainingEntrance) setTrainingEntrance({ path: paths.summon, ready: preloadSummonArt(game) }); }}
        onHealing={() => { if (!game.recruitmentPending && !trainingEntrance) setTrainingEntrance({ path: paths.doctor, ready: preloadDoctorArt() }); }}
        onTraining={() => { if (!game.recruitmentPending && !trainingEntrance) setTrainingEntrance({ path: paths.training, ready: preloadTrainingArt() }); }} />
    </div>}
    overlay={<>
      {!directMerchant && hud}
      {directPerformance && performanceFailed && <FailureBanner onPresented={() => {
        mapTransition.start(async () => {
          await new Promise<void>(resolve => setTimeout(resolve, 240));
          navigate(paths.map, { replace: true });
          await afterPaint();
        });
      }} />}
      <MapTransition phase={mapTransition.phase} onFinish={mapTransition.finish}
        fullViewport={performanceFailed || game.checkpoint === paths.merchant}
        timing={performanceFailed || leavingSelection || directPerformance || directMerchant ? performanceTransition : undefined} />
      {menu && <Modal title={menu === 'pause' ? (directPerformance ? '演出已暂停' : '剧情已暂停') : '已得卡牌'} close={() => setMenu(null)}>
        {menu === 'collection' && <p>{owned.length ? owned.map(id => animalsById[id].name).join('、') : '尚未选择演员。'}</p>}
        <div className="actions"><Button primary onClick={() => setMenu(null)}>{directPerformance ? '返回演出' : directSelection ? '返回选人界面' : directTraining ? '返回训练' : '返回剧情'}</Button>
          {directPerformance && menu === 'pause' && <Button onClick={restartPerformance}>重新开始本夜</Button>}
          {(directSelection || directTraining) && menu === 'pause' && <Button onClick={directTraining ? leaveTraining : returnToMap}>返回地图</Button>}
          {menu === 'collection' && (directMap || directSelection) && <ActionLink to={paths.animals}>动物管理与治疗</ActionLink>}
          {menu === 'pause' && <ActionLink to={paths.home}>返回主页</ActionLink>}</div>
      </Modal>}
    </>}
    canAdvance={action => action === 'choosePerformers' && selected.length === 3}
    renderExtras={(line, complete, index) =>
      <ActOneStage recruitment={index >= recruitmentMotion.firstLineIndex}
        choosing={line.action === 'choosePerformers' && complete} selected={selected} onSelect={select} />
    } />;
}
