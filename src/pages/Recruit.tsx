import { useNavigate } from 'react-router-dom';
import { useOfferMotion } from '../components/cards/useOfferMotion';
import { CardRow } from '../components/cards/CardRow';
import { AnimalCard } from '../components/AnimalCard';
import { Screen } from '../components/Layout';
import { Button, Panel } from '../components/UI';
import { animalsById } from '../data/animals';
import { tierPrices } from '../data/economy';
import { popularSkills } from '../mechanics/demo';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Recruit() {
  const { game, update } = useGame();
  const navigate = useNavigate();
  const { root, leaving, purchase } = useOfferMotion();
  const offers = game.offers.filter(id => id === leaving || !game.owned.includes(id));

  function nextNight() {
    const night = game.night + 1;
    update({ ...game, night, popular: popularSkills(night, game.owned), result: null, offers: [], checkpoint: paths.briefing });
    navigate(paths.briefing, { replace: true });
  }

  return <Screen title="动物招募" subtitle="随机卡牌样例 · 本夜卡池固定，购入的动物将在准备界面可选。"
    footer={<Button primary onClick={nextNight}>下一夜 →</Button>}>
    <div ref={root}>{offers.length === 0 ? <Panel title="本夜无剩余招募卡牌"><p>可以继续下一夜。</p></Panel> :
      <CardRow count={offers.length}>{offers.map(id => {
        const animal = animalsById[id];
        const price = tierPrices[animal.tier].recruit;
        const purchased = id === leaving;
        return <AnimalCard key={id} animal={animal} liftOnHover leaving={purchased}>
          <Button disabled={purchased || game.gold < price} aria-disabled={leaving !== null || undefined}
            onClick={event => {
              const card = event.currentTarget.closest<HTMLElement>('[data-animal-id]');
              if (!card || game.owned.includes(id) || game.gold < price) return;
              purchase(id, card, () => update({ ...game, gold: game.gold - price, owned: [...game.owned, id] }));
            }}>
            {purchased ? '已招募' : game.gold < price ? `${price} 金币 · 余额不足` : `招募 · ${price} 金币`}
          </Button>
        </AnimalCard>;
      })}</CardRow>}</div>
  </Screen>;
}
