import { useState } from 'react';
import { Link } from 'react-router-dom';
import background from '../assets/home/02_background.webp';
import chineseTitle from '../assets/home/03_chinese_title.webp';
import buttonFrame from '../assets/home/04_button_frame.webp';
import englishTitle from '../assets/home/05_english_title.webp';
import { ActionLink, Button, Modal } from '../components/UI';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';
import type { Sprite } from '../story/art';
import { SpriteFrame, SpriteImage, spriteStyle } from '../story/SpriteFrame';
import './home.css';

const art = {
  background: { src: background, size: [2048, 1152], ink: [0, 0, 2048, 1152] },
  // Frame the title lettering inside the source canvas's extra whitespace and guide border.
  chinese: { src: chineseTitle, size: [2048, 1346], ink: [150, 505, 1845, 842] },
  english: { src: englishTitle, size: [2048, 715], ink: [0, 0, 2048, 715] },
  button: { src: buttonFrame, size: [1955, 912], ink: [397, 275, 1554, 532] },
} satisfies Record<string, Sprite>;

const startStyle = spriteStyle(art.button, [839, 803, 370]);
const continueStyle = spriteStyle(art.button, [839, 917, 370]);

export function Home() {
  const { hasSave, game } = useGame();
  const [confirm, setConfirm] = useState(false);
  const start = <><SpriteImage sprite={art.button} /><span>开始游戏</span></>;
  const resume = <><SpriteImage sprite={art.button} /><span>继续游戏</span></>;

  return <main className="home">
    <SpriteFrame sprite={art.background} at={[0, 0, 2048]} />
    <h1 aria-label="掌声之后 · After the Applause">
      <span className="story-sprite home-title-art" style={spriteStyle(art.chinese, [907, 198, 234])}><SpriteImage sprite={art.chinese} /></span>
      <span className="story-sprite home-title-art" style={spriteStyle(art.english, [591, 274, 866])}><SpriteImage sprite={art.english} /></span>
    </h1>
    <nav aria-label="游戏主菜单">
      {hasSave
        ? <button type="button" className="home-action" style={startStyle} onClick={() => setConfirm(true)}>{start}</button>
        : <Link className="home-action" style={startStyle} to={paths.actOne}>{start}</Link>}
      {hasSave
        ? <Link className="home-action" style={continueStyle} to={game.checkpoint}>{resume}</Link>
        : <button type="button" className="home-action" style={continueStyle} disabled>{resume}</button>}
    </nav>
    {confirm && <Modal title="开始新游戏？" close={() => setConfirm(false)}>
      <p>确认初始动物后，现有存档将被替换。</p>
      <div className="actions"><ActionLink primary to={paths.actOne}>进入第一幕</ActionLink><Button onClick={() => setConfirm(false)}>取消</Button></div>
    </Modal>}
  </main>;
}
