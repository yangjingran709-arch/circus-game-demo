import banner from '../../assets/story/performance/failure-banner.webp';
import { SpriteImage, spriteStyle } from '../SpriteFrame';
import './failure-banner.css';

const art = { src: banner, paper: "sheet", size: [1822, 539], ink: [249, 130, 1596, 437] } as const;
const width = 810;
const height = width * (art.ink[3] - art.ink[1]) / (art.ink[2] - art.ink[0]);
const placement = [(2048 - width) / 2, (1152 - height) / 2, width] as const;

export function preloadFailureBanner() {
  const image = new Image();
  image.src = banner;
  return image.decode().catch(() => {});
}

export function FailureBanner({ onPresented }: { onPresented: () => void }) {
  return <div className="performance-failure">
    <div className="story-sprite performance-failure-banner" style={spriteStyle(art, placement)}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && event.animationName === 'performance-failure-unfold') onPresented();
      }}>
      <SpriteImage sprite={art} />
      <h2 role="status">经营失败</h2>
    </div>
  </div>;
}
