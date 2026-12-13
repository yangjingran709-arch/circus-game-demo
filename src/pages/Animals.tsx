import { animalGrowth } from '../mechanics/training';
import { useState } from 'react';
import { AnimalCard } from '../components/AnimalCard';
import { Screen } from '../components/Layout';
import { ActionLink, Button, Modal } from '../components/UI';
import { animalsById } from '../data/animals';
import { canTreatAnimal, cardHealth, healAnimal } from '../mechanics/animalHealth';
import { treatmentPrice } from '../data/economy';
import { useGame } from '../state/GameContext';

export function Animals() {
  const { game, transact } = useGame();
  const [detail, setDetail] = useState<string | null>(null);
  const [healing, setHealing] = useState(false);
  return <Screen title="动物管理" subtitle={`已拥有 ${game.owned.length} 只动物。`}
    footer={<ActionLink to={game.checkpoint}>返回</ActionLink>}>
    <div className="card-grid five">{game.owned.map(id =>
      <AnimalCard key={id} animal={animalsById[id]} status={cardHealth(game, id)} level={animalGrowth(game, id)}><Button onClick={() => setDetail(id)}>查看档案</Button></AnimalCard>)}</div>
    {detail && <Modal title={animalsById[detail].name} close={() => { if (!healing) setDetail(null); }}>
      <p>{cardHealth(game, detail)} · {animalGrowth(game, detail)} 阶 · 演出技能：{animalsById[detail].skill}</p>
      <div data-healing={healing || undefined} onAnimationEnd={event => {
        if (event.animationName !== 'animal-bandage-out' || !healing) return;
        transact(session => healAnimal(session, detail));
        setHealing(false);
      }}>
        <AnimalCard animal={animalsById[detail]} status={cardHealth(game, detail)} level={animalGrowth(game, detail)} />
      </div>
      {canTreatAnimal(game, detail) && <Button disabled={healing || !!game.pendingTreatment || game.gold < treatmentPrice}
        onClick={() => setHealing(true)}>治疗 · {treatmentPrice} 金币</Button>}
      <Button disabled={healing} onClick={() => setDetail(null)}>关闭档案</Button>
    </Modal>}
  </Screen>;
}
