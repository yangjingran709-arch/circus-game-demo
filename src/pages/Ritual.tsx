import { useState } from 'react';
import { Screen } from '../components/Layout';
import { ActionLink, Button, Panel } from '../components/UI';
import { AnimalCard } from '../components/cards/AnimalCard';
import { soulEligibleAnimals } from '../data/animalFears';
import { animalsById } from '../data/animals';
import { tierPrices } from '../data/economy';
import { sacrificeForRecruitment, summonSoul } from '../mechanics/animalRitual';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Ritual() {
  const { game, update } = useGame();
  const [target, setTarget] = useState('');
  const [donors, setDonors] = useState<string[]>([]);
  const [returned, setReturned] = useState('');
  const souls = (game.souls ?? []).filter(id => game.injuries?.[id]?.state === 'dead' && Object.hasOwn(animalsById, id));
  const dead = Object.entries(game.injuries ?? {}).flatMap(([id, injury]) =>
    injury.state === 'dead' && soulEligibleAnimals.has(id) && !souls.includes(id) && Object.hasOwn(animalsById, id) ? [id] : []);
  const healthy = game.owned.filter(id => !game.injuries?.[id] && !game.souls?.includes(id));
  const trade = sacrificeForRecruitment(game, target, donors);

  return <Screen title="召唤与献祭" subtitle="通过灵媒召唤灵魂，再与魔鬼交易，使动物回到商人的招募池。"
    footer={<ActionLink to={game.checkpoint === paths.prep ? paths.prep : paths.map}>返回</ActionLink>}>
    <div className="split">
      <Panel title="灵媒召唤">
        {dead.length === 0 && <p>暂无可召唤的死亡动物。</p>}
        <div className="actions">{dead.map(id => {
          const next = summonSoul(game, id);
          return <Button key={id} disabled={next === game} onClick={() => update(next)}>
            召唤{animalsById[id].name} · {tierPrices[animalsById[id].tier].summon} 金币
          </Button>;
        })}</div>
      </Panel>
      <Panel title="魔鬼交易">
        <div className="actions">{souls.filter(id => soulEligibleAnimals.has(id)).map(id =>
          <AnimalCard key={id} animalId={id} level={1} status="灵魂" scale={.45} inspectable={false} />)}</div>
        <label>选择要送回招募池的灵魂 <select value={target} onChange={event => setTarget(event.target.value)}>
          <option value="">请选择</option>
          {souls.map(id => <option key={id} value={id}>{animalsById[id].name}</option>)}
        </select></label>
        <p>选择两只健康动物作为代价。它们会受伤，回归的动物需要向商人购买。</p>
        <div className="actions">{healthy.map(id => <label key={id}><input type="checkbox"
          checked={donors.includes(id)} disabled={donors.length === 2 && !donors.includes(id)}
          onChange={event => setDonors(event.target.checked ? [...donors, id] : donors.filter(donor => donor !== id))} />
          {animalsById[id].name}</label>)}</div>
        <Button primary disabled={trade === game} onClick={() => {
          update(trade);
          setReturned(animalsById[target].name);
          setTarget('');
          setDonors([]);
        }}>确认献祭</Button>
        {returned && <p role="status">{returned}已回到招募池。</p>}
      </Panel>
    </div>
  </Screen>;
}
