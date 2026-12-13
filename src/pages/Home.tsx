import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import background from '../assets/home/02_background.webp';
import chineseTitle from '../assets/home/03_chinese_title.webp';
import buttonFrame from '../assets/home/04_button_frame.webp';
import englishTitle from '../assets/home/05_english_title.webp';
import type { HomeTransitionContext } from '../components/useHomeTransition';
import { Button, Modal } from '../components/UI';
import { paths } from '../routes/paths';
import { loadSession } from '../state/session';
import { useGame } from '../state/GameContext';
import { artwork, type Sprite } from '../story/art';
import { mapArt } from '../story/map/mapArt';
import { SpriteFrame, SpriteImage, spriteStyle } from '../story/SpriteFrame';
import './home.css';

const art = {
  background: { src: background, paper: "backdrop", size: [2048, 1152], ink: [0, 0, 2048, 1152] },
  // Frame the title lettering inside the source canvas's extra whitespace and guide border.
  chinese: { src: chineseTitle, paper: "title", size: [2048, 1346], ink: [150, 505, 1845, 842] },
  english: { src: englishTitle, paper: "title", size: [2048, 715], ink: [0, 0, 2048, 715] },
  button: { src: buttonFrame, paper: "sheet", size: [1955, 912], ink: [397, 275, 1554, 532] },
} satisfies Record<string, Sprite>;

const startStyle = spriteStyle(art.button, [839, 803, 370]);
const entryArt = [artwork.curtain, artwork.formerDirector, artwork.dialogue, artwork.nameplate, artwork.reply];
const continueStyle = spriteStyle(art.button, [839, 917, 370]);

export function Home() {
  const { hasSave, game, update } = useGame();
  const { enterFromHome, homeTransitionError } = useOutletContext<HomeTransitionContext>();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const { src } of game.checkpoint === paths.map ? [...entryArt, ...Object.values(mapArt)] : entryArt) {
        const image = new Image();
        image.src = src;
        void image.decode().catch(() => {});
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [game.checkpoint]);

  const begin = () => {
    setConfirm(false);
    enterFromHome(() => paths.actOne);
  };
  const continueGame = () => enterFromHome(() => {
    const save = loadSession();
    if (!save) throw new Error('无法读取存档，请检查浏览器存储后重试。');
    update(save);
    return save.checkpoint;
  });
  const [confirm, setConfirm] = useState(false);
  const start = <><SpriteImage sprite={art.button} /><span>开始游戏</span></>;
  const resume = <><SpriteImage sprite={art.button} /><span>继续游戏</span></>;

  return <main className="home" tabIndex={-1}>
    <SpriteFrame sprite={art.background} at={[0, 0, 2048]} />
    <h1 aria-label="掌声之后 · After the Applause">
      <span className="story-sprite home-title-art" style={spriteStyle(art.chinese, [907, 198, 234])}><SpriteImage sprite={art.chinese} /></span>
      <span className="story-sprite home-title-art" style={spriteStyle(art.english, [591, 274, 866])}><SpriteImage sprite={art.english} /></span>
    </h1>
    <nav aria-label="游戏主菜单">
      <button type="button" className="home-action" style={startStyle}
        onClick={() => { if (hasSave) setConfirm(true); else begin(); }}>{start}</button>
      <button type="button" className="home-action" style={continueStyle}
        disabled={!hasSave} onClick={continueGame}>{resume}</button>
    </nav>
    {homeTransitionError && <p role="alert" className="home-transition-error">{homeTransitionError}</p>}
    {confirm && <Modal title="开始新游戏？" close={() => setConfirm(false)}>
      <p>确认初始动物后，现有存档将被替换。</p>
      <div className="actions"><Button primary onClick={begin}>进入第一幕</Button><Button onClick={() => setConfirm(false)}>取消</Button></div>
    </Modal>}
  </main>;
}
