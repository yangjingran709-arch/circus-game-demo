import { changeGold } from '../mechanics/gold';
import { recordAcquisition } from '../state/runStatistics';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCardSelectionFlight } from '../components/cards/useCardSelectionFlight';
import { CardRow } from '../components/cards/CardRow';
import { AnimalCard } from '../components/AnimalCard';
import { Screen } from '../components/Layout';
import { ActionLink, Button } from '../components/UI';
import { starters } from '../data/animals';
import { tierPrices } from '../data/economy';
import { levels } from '../data/levels';
import { popularSkills } from '../mechanics/demo';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';
import { newSession } from '../state/session';

export function Starter() {
  const [selected, setSelected] = useState<string[]>([]);
  const { flying, launch } = useCardSelectionFlight();
  const navigate = useNavigate();
  const { initialGame, update } = useGame();
  const price = tierPrices[0].recruit;
  const remaining = initialGame.gold - price * selected.length;

  function start() {
    if (selected.length !== 3 || flying.length) return;
    const session = changeGold(newSession(), -price * selected.length);
    if (!session) return;
    levels[0].stage.forEach((slot, index) => { session.stage[slot] = selected[index]; });
    update({ ...session, statistics: recordAcquisition(session, selected), owned: selected, carried: selected, popular: popularSkills(1, selected) });
    navigate(paths.briefing);
  }

  return <Screen title="初始动物选择" subtitle="从四只动物中购买三只，组建首夜阵容。"
    footer={<><ActionLink to={paths.home}>返回主页</ActionLink><span role="status">已选 {selected.length} / 3 · 购买后剩余 {remaining} 金币</span>
      <Button primary onClick={start} disabled={selected.length !== 3 || flying.length > 0}>确认阵容 →</Button></>}>
    <CardRow count={starters.length}>{starters.map(animal => {
      const active = selected.includes(animal.id);
      const moving = flying.includes(animal.id);
      const disabled = moving || (!active && (selected.length >= 3 || remaining < price));
      function select(card: HTMLElement) {
        if (disabled) return;
        if (!active) launch(animal.id, card);
        setSelected(active ? selected.filter(id => id !== animal.id) : [...selected, animal.id]);
      }
      return <AnimalCard key={animal.id} animal={animal} liftOnHover inspectable={!active}
        className={active ? 'starter-card-claimed' : undefined}
        role="button" tabIndex={0} aria-pressed={active} aria-disabled={disabled}
        aria-label={`${animal.name}，${active ? '已选，点击取消' : `${price} 金币`}`}
        onClick={event => select(event.currentTarget)}
        onKeyDown={event => {
          if ((event.key !== 'Enter' && event.key !== ' ') || event.repeat) return;
          event.preventDefault();
          select(event.currentTarget);
        }}>
        <p className="offer-price">{active ? '已选 · 点击取消' : `${price} 金币`}</p>
      </AnimalCard>;
    })}</CardRow>
  </Screen>;
}
