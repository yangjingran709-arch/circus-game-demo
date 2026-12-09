import { levels } from '../../data/levels';
import { useHighestScore } from '../../state/highestScore';
import { SpriteImage, spriteStyle } from '../SpriteFrame';
import { mapArt, mapLayout } from './mapArt';

export function ProgressBoard({ currentDay }: { currentDay: number }) {
  const highestScore = useHighestScore();
  return <div className="story-sprite map-progress" style={spriteStyle(mapArt.progress, mapLayout.progress)}>
    <SpriteImage sprite={mapArt.progress} />
    <p>当前进度：{currentDay}/{levels.length}</p>
    <p>最高分：{highestScore ?? '？？？'}</p>
  </div>;
}
