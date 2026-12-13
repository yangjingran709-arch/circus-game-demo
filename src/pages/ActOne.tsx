import { DoctorScene } from '../story/doctor/DoctorScene';
import { preloadDoctorArt } from '../story/doctor/art';
import { RitualScene } from '../story/ritual/RitualScene';
import { preloadRitualArt } from '../story/ritual/art';
import { SummonScene } from '../story/summon/SummonScene';
import { preloadSummonArt } from '../story/summon/art';
import { ritualNight } from '../data/levels';
import { clearPerformanceSnapshot, loadPerformanceSnapshot } from '../story/performance/objectiveSave';
import { createObjectives, replaceLegacyObjectives, type NightObjective } from '../story/performance/objectives';
import { TrainingScene } from '../story/training/TrainingScene';
import { preloadTrainingArt } from '../story/training/art';
import type { AudienceSeatId } from '../data/audienceSeats';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import type { HomeTransitionContext } from '../components/useHomeTransition';
import { ActionLink, Button, Modal } from '../components/UI';
import { animalsById } from '../data/animals';
import { startingGold } from '../data/economy';
import { closeRecruitment, performanceBalance, settleNight } from '../mechanics/nightProgression';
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
  const { game, audience, hasSave, update, upgradeSeat, buyRecruitmentOffer, trainAnimal, collectSoul, woundSacrificeDonor, completeSacrifice, buyTreatment, completeTreatment } = useGame();
  const [resume] = useState(() => game.checkpoint === paths.performance ? loadPerformanceSnapshot(game) : null);
  const [performanceIncome, setPerformanceIncome] = useState(resume?.state.income ?? 0);
  const spentIncomeRef = useRef(resume?.spentIncome ?? 0);
  const [spentIncome, setSpentIncome] = useState(resume?.spentIncome ?? 0);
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
      update({
        ...game, performanceRunId: game.performanceRunId ?? crypto.randomUUID(),
        nightObjectives: { ...game.nightObjectives, [game.night]: replaceLegacyObjectives(game, savedObjectives ?? resume?.state.objectives ?? createObjectives(game)) },
      });
    }
  }, [directPerformance, game, hasSave, legacyObjectives, resume, savedObjectives, update]);

  const finishPerformance = useCallback((income: number, objectives: NightObjective[], earnedGold: number) => {
    if (nightSettled.current) return;
    nightSettled.current = true;
    const success = objectives.length > 0 && objectives.every(goal => goal.complete);
    const nightObjectives = { ...game.nightObjectives };
    if (success) delete nightObjectives[game.night];
    else nightObjectives[game.night] = objectives;
    const next = settleNight({ ...game, performanceRunId: undefined, nightObjectives }, income, success, spentIncomeRef.current, earnedGold);
    if (!success) {
      update({ ...next, result: { success: false, income, actual: true, objectiveFailure: true } });
      clearPerformanceSnapshot(game);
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
      update(next);
      clearPerformanceSnapshot(game);
      return;
    }
    update(next);
    clearPerformanceSnapshot(game);
    navigate(next.checkpoint, { replace: true });
  }, [game, mapTransition, navigate, update]);

  function buySeat(id: AudienceSeatId) {
    const advanced = upgradeSeat(id, performanceIncome - spentIncomeRef.current);
    if (advanced === null) return false;
    spentIncomeRef.current += advanced;
    setSpentIncome(spentIncomeRef.current);
    return true;
  }

  function select(id: string) {
    setSelected(current => current.includes(id) || current.length >= 3 ? current : [...current, id]);
  }

  function finish() {
    if (selected.length !== 3) return;
    update({ ...createStarterSession(selected, startingGold), checkpoint: paths.map });
    transition.begin();
  }

  function openSelection() {
    if (game.recruitmentPending) return;
    const assetsReady = Promise.all([preloadSelectionArt(), preloadProgramPortraits(game.owned)]);
    mapTransition.start(async () => {
      await assetsReady;
      update({ ...game, mapTutorialComplete: true, checkpoint: paths.selection });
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
      spentIncomeRef.current = 0;
      setSpentIncome(0);
      setPerformanceIncome(0);
      const stage = game.stage.map(() => null);
      update({
        ...game, carried, stage, result: null, checkpoint: paths.performance, performanceRunId: crypto.randomUUID(),
        nightObjectives: { ...game.nightObjectives, [game.night]: replaceLegacyObjectives({ ...game, carried }, savedObjectives ?? createObjectives({ ...game, carried })) },
      });
      navigate(paths.performance);
      await afterPaint();
      const images = document.querySelectorAll<HTMLImageElement>('.performance-scene img');
      await Promise.all([blackHold, document.fonts.ready, ...Array.from(images, image => image.decode().catch(() => {}))]);
      setLeavingSelection(false);
    });
  }

  function restartPerformance() {
    const snapshot = loadPerformanceSnapshot(game)?.state;
    const objectives = snapshot?.objectives ?? game.nightObjectives?.[game.night];
    const income = snapshot?.income ?? performanceIncome;
    const earned = snapshot ? snapshot.ledger.admission + snapshot.ledger.reward : income;
    const settled = settleNight(game, income, false, spentIncomeRef.current, earned);
    setPerformanceIncome(0);
    spentIncomeRef.current = 0;
    setSpentIncome(0);
    update({
      ...game, gold: settled.gold, statistics: settled.statistics, stage: game.stage.map(() => null), performanceRunId: crypto.randomUUID(),
      nightObjectives: { ...game.nightObjectives, [game.night]: objectives ?? createObjectives(game) },
    });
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
    update({ ...game, checkpoint: paths.map });
    navigate(paths.map);
  }

  function finishMerchant() {
    if (game.checkpoint !== paths.merchant) return;
    const next = closeRecruitment(game);
    if (next === game) return;
    update(next);
    navigate(paths.map, { replace: true });
  }

  const owned = onMap ? game.owned : selected;
  const hud = <StoryHud gold={directPerformance && game.checkpoint === paths.performance ? performanceBalance(game, performanceIncome, spentIncome) : onMap ? game.gold : startingGold} onMenu={next => {
    if (mapTransition.phase === 'clear' && !performanceFailed && !trainingEntrance && !trainingLeaving && !(directRitual && game.pendingSacrifice) && !(directDoctor && game.pendingTreatment)) setMenu(next);
  }} />;
  return <DialogueScene scene={actOne} paused={menu !== null} onFinish={finish}
    style={recruitmentMotionStyle} phase={directDoctor ? 'doctor' : directRitual ? 'ritual' : directSummon ? 'summon' : directTraining ? 'training' : directMerchant ? 'merchant' : directPerformance ? 'performance' : directSelection ? 'selection' : transition.phase} onExitLayer={transition.exitLayer}
    merchant={directMerchant && <MerchantScene key={game.night} hud={hud} revealed={mapTransition.phase === 'clear'}
      arriving={mapTransition.phase === 'in' || mapTransition.phase === 'clear'} paused={menu !== null} game={game} onBuy={buyRecruitmentOffer} onFinish={finishMerchant} />}
    selection={<SelectionScene game={game} audience={audience} start={mapTransition.phase === 'clear' || leavingSelection} paused={menu !== null || mapTransition.phase !== 'clear'} onConfirm={openPerformance} />}
    performance={directPerformance && ((game.performanceRunId && savedObjectives && !legacyObjectives) || nightSettled.current) && <PerformanceScene key={performanceAttempt} game={game} audience={audience} interactive={!performanceFailed && !homeTransitionActive && menu === null && mapTransition.phase === 'clear'}
      onGameChange={update} onUpgradeSeat={buySeat} spentIncome={spentIncome} onIncome={setPerformanceIncome} onFinish={finishPerformance} onTutorialComplete={() => update({ ...game, performanceTutorialComplete: true })} />}
    training={directDoctor ? <DoctorScene game={game} paused={menu !== null} buy={buyTreatment} heal={completeTreatment}
      leaving={trainingLeaving} onReturn={leaveTraining} onExit={() => navigate(paths.map, { replace: true })} />
      : directRitual ? <RitualScene game={game} paused={menu !== null} wound={woundSacrificeDonor} sacrifice={completeSacrifice}
      leaving={trainingLeaving} onReturn={leaveTraining} onExit={() => {
        if (game.checkpoint === paths.prep) update({ ...game, checkpoint: paths.map });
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
