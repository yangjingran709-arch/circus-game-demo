import { useEffect, useState } from 'react';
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
import { MapChapter } from '../story/map/MapChapter';
import { createStarterSession } from '../story/createStarterSession';
import { DialogueScene } from '../story/DialogueScene';
import { recruitmentMotion, recruitmentMotionStyle } from '../story/recruitmentMotion';

export function ActOne() {
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState<StoryMenu | null>(null);
  const { game, hasSave, update } = useGame();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const directMap = pathname === paths.map;
  const transition = useSceneTransition(directMap);
  const onMap = transition.phase === 'map';

  useEffect(() => {
    if (onMap && !directMap) navigate(paths.map, { replace: true });
  }, [onMap, directMap, navigate]);

  function select(id: string) {
    setSelected(current => {
      if (current.includes(id)) return current.filter(item => item !== id);
      return current.length < 3 ? [...current, id] : current;
    });
  }

  function finish() {
    if (selected.length !== 3) return;
    update({ ...createStarterSession(selected, startingGold), checkpoint: paths.map });
    transition.begin();
  }

  function openSelection() {
    update({ ...game, mapTutorialComplete: true, checkpoint: paths.selection });
    navigate(paths.selection);
  }

  if ((directMap && !hasSave) || (pathname !== paths.actOne && !directMap)) {
    return <Navigate to={paths.home} replace />;
  }

  const owned = onMap ? game.owned : selected;
  return <DialogueScene scene={actOne} paused={menu !== null} onFinish={finish}
    style={recruitmentMotionStyle} phase={transition.phase} onExitLayer={transition.exitLayer}
    map={<MapChapter paused={menu !== null} currentDay={game.night}
      tutorialComplete={game.mapTutorialComplete === true} onSelect={openSelection} />}
    overlay={<>
      <StoryHud gold={onMap ? game.gold : startingGold} onMenu={setMenu} />
      {menu && <Modal title={menu === 'pause' ? '剧情已暂停' : '已得卡牌'} close={() => setMenu(null)}>
        {menu === 'collection' && <p>{owned.length ? owned.map(id => animalsById[id].name).join('、') : '尚未选择演员。'}</p>}
        <div className="actions"><Button primary onClick={() => setMenu(null)}>返回剧情</Button>
          {menu === 'pause' && <ActionLink to={paths.home}>返回主页</ActionLink>}</div>
      </Modal>}
    </>}
    canAdvance={action => action === 'choosePerformers' && selected.length === 3}
    renderExtras={(line, complete, index) =>
      <ActOneStage recruitment={index >= recruitmentMotion.firstLineIndex}
        choosing={line.action === 'choosePerformers' && complete} selected={selected} onSelect={select} />
    } />;
}
