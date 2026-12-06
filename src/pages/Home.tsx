import { useState } from 'react';
import { ActionLink, Button, Modal, Placeholder } from '../components/UI';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Home() {
  const { hasSave, game } = useGame();
  const [confirm, setConfirm] = useState(false);

  return <main className="home">
    <section className="home-menu">
      <div className="home-edition"><span /> CIRCUS MANAGEMENT DEMO</div>
      <h1>夜幕<br />马戏团</h1>
      <p>从三只动物开始，经营一座只在夜晚开演的马戏团。</p>
      <div className="home-actions">
        {hasSave
          ? <Button primary onClick={() => setConfirm(true)}>开始游戏 <span aria-hidden="true">→</span></Button>
          : <ActionLink primary to={paths.actOne}>开始游戏 <span aria-hidden="true">→</span></ActionLink>}
        {hasSave
          ? <ActionLink to={game.checkpoint}>继续游戏 <span>第 {game.night} 夜</span></ActionLink>
          : <Button disabled>继续游戏 <span>暂无存档</span></Button>}
      </div>
    </section>
    <section className="home-visual" aria-label="主界面背景占位">
      <div className="visual-top">主幕布</div>
      <Placeholder className="hero-placeholder" label="马戏团主界面背景美术" />
    </section>
    {confirm && <Modal title="开始新游戏？" close={() => setConfirm(false)}>
      <p>确认初始动物后，现有存档将被替换。</p>
      <div className="actions"><ActionLink primary to={paths.actOne}>进入第一幕</ActionLink><Button onClick={() => setConfirm(false)}>取消</Button></div>
    </Modal>}
  </main>;
}
