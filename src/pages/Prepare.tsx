import { audienceSeatIds } from '../data/audienceSeats';
import { useNavigate } from 'react-router-dom';
import { Screen } from '../components/Layout';
import { ActionLink, Button, Panel } from '../components/UI';
import { animalsById } from '../data/animals';
import { audienceGroups } from '../data/audience';
import { seatUpgradePrice } from '../data/economy';
import { carryLimit, ritualNight } from '../data/levels';
import { pageSession, paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Prepare() {
  const { game, level, transact, upgradeSeat } = useGame();
  const navigate = useNavigate();
  const seatPrice = seatUpgradePrice(game.seats.length);

  function toggleCarry(id: string) {
    transact(session => {
      if (session.checkpoint !== paths.prep) return null;
      const removing = session.carried.includes(id);
      if (!removing && session.carried.length >= carryLimit) return null;
      return {
        ...session,
        carried: removing ? session.carried.filter(item => item !== id) : [...session.carried, id],
        stage: removing ? session.stage.map(item => item === id ? null : item) : session.stage,
      };
    });
  }

  return <Screen title="演出准备" subtitle={`经营收入参考 ${level.target} 金币 · ${level.seconds} 秒 · 流行技能：${game.popular.join(' / ') || '暂无'}`}
    footer={<><ActionLink to={paths.briefing}>关卡情报</ActionLink><ActionLink to={paths.animals}>动物管理</ActionLink>
      {level.night >= ritualNight && <ActionLink to={paths.ritual}>召唤与献祭</ActionLink>}
      <Button primary onClick={() => {
        if (!game.performanceTutorialComplete && !game.mapTutorialComplete) {
          navigate(paths.show, { state: { pageSession } });
          return;
        }
        if (transact(session => session.checkpoint === paths.prep
          ? { ...session, result: null, checkpoint: paths.performance } : null)) navigate(paths.performance);
      }}>开始演出 →</Button></>}>
    <div className="prepare-grid">
      <Panel title={`携带动物  ${game.carried.length} / ${carryLimit}`} className="carry">
        <div className="carry-list">{game.owned.map(id => {
          const carried = game.carried.includes(id);
          return <label key={id}><input type="checkbox" checked={carried} disabled={!carried && game.carried.length >= carryLimit}
            onChange={() => toggleCarry(id)} /><span>{animalsById[id].name}</span><small>{animalsById[id].skill}</small></label>;
        })}</div>
        <h2 className="prep-audience-title">基础观众构成</h2>
        <dl className="prep-audience">{audienceGroups.map((name, index) =>
          <div key={name}><dt>{name}</dt><dd>{level.composition[index]}%</dd></div>)}</dl>
      </Panel>
      <Panel title="初始站位">
        <div className="stage-grid">{game.stage.map((id, index) => <label className={level.stage.includes(index) ? 'position' : 'position locked'} key={index}>
          <span>演出位 {index + 1}</span>
          {level.stage.includes(index) ? <select aria-label={`演出位 ${index + 1}`} value={id ?? ''}
            onChange={event => {
              const selected = event.target.value || null;
              transact(session => session.checkpoint === paths.prep
                ? { ...session, stage: session.stage.map((item, slot) => slot === index ? selected : item) } : null);
            }}>
            <option value="">空位</option>
            {game.carried.filter(item => item === id || !game.stage.includes(item)).map(item => <option key={item} value={item}>{animalsById[item].name}</option>)}
          </select> : <small>未解锁</small>}
        </label>)}</div>
      </Panel>
      <Panel title="座椅升级" className="seat-prep">
        <p>下次升级 {seatPrice} 金币 · 永久升级一次</p>
        <div className="seat-buttons">{Array.from({ length: level.seats }, (_, index) =>
          <Button key={index} disabled={game.seats.includes(audienceSeatIds[index]) || game.gold < seatPrice}
            onClick={() => upgradeSeat(audienceSeatIds[index])}>
            {index + 1} 号席 · {game.seats.includes(audienceSeatIds[index]) ? '已升级' : game.gold < seatPrice ? '金币不足' : '升级'}
          </Button>)}</div>
      </Panel>
    </div>
  </Screen>;
}
