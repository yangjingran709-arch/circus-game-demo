import { useState } from 'react';
import { AnimalCard } from '../components/AnimalCard';
import { Screen } from '../components/Layout';
import { ActionLink, Button, Modal } from '../components/UI';
import { animalsById } from '../data/animals';
import { mothSelfBurn } from '../data/animalFears';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Animals() {
  const { game } = useGame();
  const [detail, setDetail] = useState<string | null>(null);
  const status = (id: string) => id === mothSelfBurn.animalId && game.mothBurn ? '伤残' : '健康';
  return <Screen title="动物管理" subtitle={`已拥有 ${game.owned.length} 只动物。训练和治疗为后续功能。`}
    footer={<ActionLink to={game.checkpoint === paths.prep ? paths.prep : paths.briefing}>返回</ActionLink>}>
    <div className="card-grid five">{game.owned.map(id =>
      <AnimalCard key={id} animal={animalsById[id]} status={status(id)}><Button onClick={() => setDetail(id)}>查看档案</Button></AnimalCard>)}</div>
    {detail && <Modal title={animalsById[detail].name} close={() => setDetail(null)}>
      <p>{status(detail)} · 1 阶 · 演出技能：{animalsById[detail].skill}</p>
      <p>训练和治疗将在经营机制接入后开放。</p>
      <Button onClick={() => setDetail(null)}>关闭档案</Button>
    </Modal>}
  </Screen>;
}
