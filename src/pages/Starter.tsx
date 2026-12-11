import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardRow } from '../components/cards/CardRow';
import { AnimalCard } from '../components/AnimalCard';
import { Screen } from '../components/Layout';
import { ActionLink, Button } from '../components/UI';
import { starters } from '../data/animals';
import { tierPrices, startingGold } from '../data/economy';
import { levels } from '../data/levels';
import { popularSkills } from '../mechanics/demo';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';
import { newSession } from '../state/session';

export function Starter() {
  const [selected, setSelected] = useState<string[]>([]);
  const navigate = useNavigate();
  const { update } = useGame();
  const price = tierPrices[0].recruit;
  const remaining = startingGold - price * selected.length;

  function start() {
    if (selected.length !== 3) return;
    const session = newSession();
    levels[0].stage.forEach((slot, index) => { session.stage[slot] = selected[index]; });
    update({ ...session, gold: remaining, owned: selected, carried: selected, popular: popularSkills(1, selected) });
    navigate(paths.briefing);
  }

  return <Screen title="初始动物选择" subtitle="从四只动物中购买三只，组建首夜阵容。"
    footer={<><ActionLink to={paths.home}>返回主页</ActionLink><span role="status">已选 {selected.length} / 3 · 剩余 {remaining} 金币</span>
      <Button primary onClick={start} disabled={selected.length !== 3}>确认阵容 →</Button></>}>
    <CardRow count={starters.length}>{starters.map(animal => {
      const active = selected.includes(animal.id);
      return <AnimalCard key={animal.id} animal={animal} liftOnHover>
        <Button aria-pressed={active} disabled={!active && selected.length === 3}
          onClick={() => setSelected(active ? selected.filter(id => id !== animal.id) : [...selected, animal.id])}>
          {active ? '已选 · 取消' : `选择 · ${price} 金币`}
        </Button>
      </AnimalCard>;
    })}</CardRow>
  </Screen>;
}
