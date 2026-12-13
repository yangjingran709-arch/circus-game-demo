import { PaperImage } from '../components/PaperImage';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import settlement from '../assets/story/final/settlement.webp';
import background from '../assets/story/selection/background.jpg';
import type { HomeTransitionContext } from '../components/useHomeTransition';
import { animals } from '../data/animals';
import { useGame } from '../state/GameContext';
import { readRunStatistics } from '../state/runStatistics';
import './final.css';

const format = new Intl.NumberFormat('en-US');

export function Final() {
  const { game } = useGame();
  const { returnToHome, homeTransitionActive } = useOutletContext<HomeTransitionContext>();
  const [arrived, setArrived] = useState(false);
  const { earnedGold, training, healing, summoning, sacrifice, acquired } = readRunStatistics(game);
  const rows = [
    ['累计获得金币', format.format(earnedGold)],
    ['训练次数', `${format.format(training)} 次`],
    ['治疗次数', `${format.format(healing)} 次`],
    ['召唤 / 献祭次数', `${format.format(summoning)} / ${format.format(sacrifice)} 次`],
    ['获得动物数量', `${acquired.length} / ${animals.length}`],
  ];

  useEffect(() => {
    if (!arrived || homeTransitionActive) return;
    function continueOnSpace(event: KeyboardEvent) {
      if (event.code !== 'Space') return;
      event.preventDefault();
      if (!event.repeat) returnToHome();
    }
    window.addEventListener('keydown', continueOnSpace);
    return () => window.removeEventListener('keydown', continueOnSpace);
  }, [arrived, homeTransitionActive, returnToHome]);

  return <main className="final-scene" tabIndex={-1}>
    <PaperImage paper="backdrop" className="final-backdrop" src={background} fit="cover" />
    <section className="final-settlement" aria-labelledby="final-title"
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && event.animationName === 'final-settlement-enter') setArrived(true);
      }}>
      <PaperImage paper="sheet" className="final-frame" src={settlement} />
      <h1 id="final-title">精彩的演出！</h1>
      {arrived && <dl className="final-statistics">
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
    </section>
    {arrived && <p className="final-continue">点击空格键继续</p>}
  </main>;
}
