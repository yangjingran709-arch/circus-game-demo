import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionLink, Button, Modal } from '../components/UI';
import { animalsById } from '../data/animals';
import { startingGold } from '../data/economy';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';
import { actOne } from '../story/config';
import { ActOneStage, type StoryMenu } from '../story/ActOneStage';
import { createStarterSession } from '../story/createStarterSession';
import { DialogueScene } from '../story/DialogueScene';
import { storyLayout } from '../story/layout';
import { recruitmentMotion, recruitmentMotionStyle } from '../story/recruitmentMotion';

export function ActOne() {
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState<StoryMenu | null>(null);
  const { update } = useGame();
  const navigate = useNavigate();

  function select(id: string) {
    setSelected(current => {
      if (current.includes(id)) return current.filter(item => item !== id);
      return current.length < 3 ? [...current, id] : current;
    });
  }

  function finish(path: string) {
    if (selected.length !== 3) return;
    update(createStarterSession(selected, startingGold));
    navigate(path, { replace: true });
  }

  return <DialogueScene scene={actOne} paused={menu !== null} onFinish={finish}
    style={recruitmentMotionStyle}
    replyMotion={{ before: storyLayout.replyBeforeRecruitment, firstLineIndex: recruitmentMotion.firstLineIndex }}
    canAdvance={action => action === 'choosePerformers' && selected.length === 3}
    renderExtras={(line, complete, index) =>
      <ActOneStage recruitment={index >= recruitmentMotion.firstLineIndex}
        choosing={line.action === 'choosePerformers' && complete} selected={selected} onSelect={select} onMenu={setMenu}>
        {menu && <Modal title={menu === 'pause' ? '剧情已暂停' : '已得卡牌'} close={() => setMenu(null)}>
          {menu === 'collection' && <p>{selected.length ? selected.map(id => animalsById[id].name).join('、') : '尚未选择演员。'}</p>}
          <div className="actions"><Button primary onClick={() => setMenu(null)}>返回剧情</Button>
            {menu === 'pause' && <ActionLink to={paths.home}>返回主页</ActionLink>}</div>
        </Modal>}
      </ActOneStage>
    } />;
}
