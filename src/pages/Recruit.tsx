import { recordAcquisition } from '../state/runStatistics';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDismissCardInspection } from '../components/cards/CardInspection';
import { useOfferMotion } from '../components/cards/useOfferMotion';
import { CardRow } from '../components/cards/CardRow';
import { AnimalCard } from '../components/AnimalCard';
import { Screen } from '../components/Layout';
import { Button, Panel } from '../components/UI';
import { animalsById } from '../data/animals';
import { tierPrices } from '../data/economy';
import { closeRecruitment } from '../mechanics/nightProgression';
import { useGame } from '../state/GameContext';

export function Recruit() {
  const { game, update } = useGame();
  const navigate = useNavigate();
  const { root, leaving, busy, purchase, startDrag, moveDrag, endDrag } = useOfferMotion();
  const offers = game.offers.filter(id => id === leaving || !game.owned.includes(id));
  const [arrived, setArrived] = useState(false);
  const dismissInspection = useDismissCardInspection();
  // A night keeps its original slot spacing so surviving slots on the left stay fixed.
  const originalOfferCount = useRef(game.offers.length);

  function removeOffer(id: string) {
    update({ ...game, offers: game.offers.filter(offer => offer !== id) });
  }

  function finishRecruitment() {
    const next = closeRecruitment(game);
    if (next === game) return;
    update(next);
    navigate(next.checkpoint, { replace: true });
  }

  return <Screen title="奇珍商人 · 动物招募" subtitle="点击卡牌招募，拖出展示区可移除本夜报价。"
    footer={<Button primary onClick={finishRecruitment} disabled={!arrived || busy}>完成招募</Button>}>
    <div ref={root} className="recruit-offers" data-entering={!arrived} inert={!arrived}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && event.animationName === 'recruit-offers-rise') setArrived(true);
      }} onDragStart={event => event.preventDefault()} onPointerDown={startDrag}
      onPointerMove={moveDrag} onPointerUp={event => endDrag(event, removeOffer)}
      onPointerCancel={event => endDrag(event)} onLostPointerCapture={event => endDrag(event)}>{offers.length === 0 ? <Panel title="本夜无剩余招募卡牌"><p>可以完成招募，返回地图。</p></Panel> :
      <CardRow count={originalOfferCount.current}>{offers.map(id => {
        const animal = animalsById[id];
        const price = tierPrices[animal.tier].recruit;
        const moving = id === leaving;
        const affordable = game.gold >= price;
        function buy(card: HTMLElement, fromPointer: boolean) {
          if (busy || game.owned.includes(id)) return;
          if (!affordable) {
            const art = card.querySelector<HTMLElement>('.animal-art-card');
            if (art) dismissInspection?.(art);
            return;
          }
          purchase(card, () => update({ ...game, statistics: recordAcquisition(game, [id]), gold: game.gold - price, owned: [...game.owned, id] }), fromPointer);
        }

        return <AnimalCard key={id} animal={animal} liftOnHover leaving={moving} inspectable={!busy}
          role="button" tabIndex={moving ? -1 : 0}
          aria-label={`招募${animal.name}，${price} 金币${affordable ? '' : '，余额不足'}`}
          aria-disabled={busy || !affordable}
          onClick={event => buy(event.currentTarget, event.detail > 0)}
          onKeyDown={event => {
            if ((event.key !== 'Enter' && event.key !== ' ') || event.repeat) return;
            event.preventDefault();
            buy(event.currentTarget, false);
          }}>
          <p className="offer-price">{price} 金币{affordable ? '' : ' · 余额不足'}</p>
        </AnimalCard>;
      })}</CardRow>}</div>
  </Screen>;
}
