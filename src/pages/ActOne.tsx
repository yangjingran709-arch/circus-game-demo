import { createNightAudience } from '../mechanics/nightAudience';
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ActionLink, Button, Modal } from '../components/UI';
import { animalsById } from '../data/animals';
import { startingGold } from '../data/economy';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';
import { actOne } from '../story/config';
import { ActOneStage } from '../story/ActOneStage';
import { StoryHud, type StoryMenu } from '../story/StoryHud';
import { useSceneTransition } from '../story/sceneTransition';
import { preloadSelectionArt } from '../story/selection/art';
import { MapTransition, useMapTransition } from '../story/selection/MapTransition';
import { SelectionScene } from '../story/selection/SelectionScene';
import { MapChapter } from '../story/map/MapChapter';
import { createStarterSession } from '../story/createStarterSession';
import { DialogueScene } from '../story/DialogueScene';
import { recruitmentMotion, recruitmentMotionStyle } from '../story/recruitmentMotion';

export function ActOne() {
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState<StoryMenu | null>(null);
  const { game, hasSave, update } = useGame();
  const nightAudience = useMemo(() => createNightAudience(game.night, game.popular), [game.night, game.popular]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const directMap = pathname === paths.map;
  const directSelection = pathname === paths.selection;
  const transition = useSceneTransition(directMap || directSelection);
  const mapTransition = useMapTransition();
  const onMap = transition.phase === 'map';

  useEffect(() => {
    if (onMap && !directMap && !directSelection) navigate(paths.map, { replace: true });
  }, [onMap, directMap, directSelection, navigate]);

  function select(id: string) {
    setSelected(current => current.includes(id) || current.length >= 3 ? current : [...current, id]);
  }

  function finish() {
    if (selected.length !== 3) return;
    update({ ...createStarterSession(selected, startingGold), checkpoint: paths.map });
    transition.begin();
  }

  function openSelection() {
    const assetsReady = preloadSelectionArt();
    mapTransition.start(async () => {
      await assetsReady;
      update({ ...game, mapTutorialComplete: true, checkpoint: paths.selection });
      navigate(paths.selection);
    });
  }

  if (((directMap || directSelection) && !hasSave) || (pathname !== paths.actOne && !directMap && !directSelection)) {
    return <Navigate to={paths.home} replace />;
  }

  if (directSelection && game.checkpoint !== paths.selection) return <Navigate to={game.checkpoint} replace />;

  function returnToMap() {
    setMenu(null);
    update({ ...game, checkpoint: paths.map });
    navigate(paths.map);
  }

  const owned = onMap ? game.owned : selected;
  return <DialogueScene scene={actOne} paused={menu !== null} onFinish={finish}
    style={recruitmentMotionStyle} phase={directSelection ? 'selection' : transition.phase} onExitLayer={transition.exitLayer}
    selection={<SelectionScene game={game} audience={nightAudience} start={mapTransition.phase === 'clear'} paused={menu !== null} />}
    map={<MapChapter paused={menu !== null || mapTransition.phase !== 'clear'} currentDay={game.night}
      tutorialComplete={game.mapTutorialComplete === true} onSelect={openSelection} />}
    overlay={<>
      <StoryHud gold={onMap ? game.gold : startingGold} onMenu={next => {
        if (mapTransition.phase === 'clear') setMenu(next);
      }} />
      <MapTransition phase={mapTransition.phase} onFinish={mapTransition.finish} />
      {menu && <Modal title={menu === 'pause' ? '剧情已暂停' : '已得卡牌'} close={() => setMenu(null)}>
        {menu === 'collection' && <p>{owned.length ? owned.map(id => animalsById[id].name).join('、') : '尚未选择演员。'}</p>}
        <div className="actions"><Button primary onClick={() => setMenu(null)}>{directSelection ? '返回选人界面' : '返回剧情'}</Button>
          {directSelection && menu === 'pause' && <Button onClick={returnToMap}>返回地图</Button>}
          {menu === 'pause' && <ActionLink to={paths.home}>返回主页</ActionLink>}</div>
      </Modal>}
    </>}
    canAdvance={action => action === 'choosePerformers' && selected.length === 3}
    renderExtras={(line, complete, index) =>
      <ActOneStage recruitment={index >= recruitmentMotion.firstLineIndex}
        choosing={line.action === 'choosePerformers' && complete} selected={selected} onSelect={select} />
    } />;
}
