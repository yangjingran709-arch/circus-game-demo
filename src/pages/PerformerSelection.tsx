import { useNavigate } from 'react-router-dom';
import { AnimalCard } from '../components/AnimalCard';
import { CardRow } from '../components/cards/CardRow';
import { animalsById } from '../data/animals';
import { Screen } from '../components/Layout';
import { Button, Placeholder } from '../components/UI';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function PerformerSelection() {
  const { game, update } = useGame();
  const navigate = useNavigate();

  function proceed(checkpoint: typeof paths.map | typeof paths.briefing) {
    update({ ...game, checkpoint });
    navigate(checkpoint);
  }

  return <Screen title="选人界面" footer={<>
    <Button onClick={() => proceed(paths.map)}>返回地图</Button>
    <Button primary onClick={() => proceed(paths.briefing)}>前往关卡情报</Button>
  </>}>
    {game.owned.length > 0
      ? <CardRow count={game.owned.length}>{game.owned.map(id =>
        <AnimalCard key={id} animal={animalsById[id]} liftOnHover />)}</CardRow>
      : <Placeholder label="选人功能占位" />}
  </Screen>;
}
