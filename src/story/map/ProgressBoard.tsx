import { levels } from '../../data/levels';
import { useHighestScore } from '../../state/highestScore';
import { SpriteImage, spriteStyle } from '../SpriteFrame';
import { mapArt, mapLayout } from './mapArt';

export function ProgressBoard({ completedNight }: { completedNight: number }) {
  const highestScore = useHighestScore();
  return <div className="story-sprite map-progress" style={spriteStyle(mapArt.progress, mapLayout.progress)}>
    <SpriteImage sprite={mapArt.progress} />
    <p>已通关：{completedNight}/{levels.length}</p>
    <p>最高分：{highestScore ?? '？？？'}</p>
  </div>;
}
