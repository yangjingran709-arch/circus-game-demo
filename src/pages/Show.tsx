import { changeGold } from '../mechanics/gold';
import { animalGrowth } from '../mechanics/training';
import { audienceSeatIds } from '../data/audienceSeats';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { CardFan } from '../components/cards/CardFan';
import { Screen } from '../components/Layout';
import { Button, Modal, Panel, Placeholder } from '../components/UI';
import { animalsById } from '../data/animals';
import { cardHealth } from '../mechanics/animalHealth';
import { applyMothStageExposure } from '../mechanics/mothBurn';
import { levels, seatCount } from '../data/levels';
import { settleNight } from '../mechanics/nightProgression';
import { useShowClock } from '../mechanics/useShowClock';
import { paths } from '../routes/paths';
import { useGame } from '../state/GameContext';

export function Show() {
  const { game, level, audience, transact } = useGame();
  const { settings, menuPaused, closeMenu } = useOutletContext<{ settings: boolean; menuPaused: boolean; closeMenu: () => void }>();
  const [paused, setPaused] = useState(false);
  const { secondsLeft, progress } = useShowClock(level.seconds, paused || menuPaused || settings);
  function resume() {
    setPaused(false);
    closeMenu();
  }
  const navigate = useNavigate();
  const reserves = game.carried.filter(id => !game.stage.includes(id));

  const secondsOnStage = level.seconds - secondsLeft;

  useEffect(() => {
    transact(session => session.checkpoint === paths.prep ? applyMothStageExposure(session, secondsOnStage) : null);
  }, [secondsOnStage, transact]);

  const canDemoSuccess = game.night < levels.length;
  function finish(success: boolean) {
    if (success && !canDemoSuccess) return;
    const income = success ? level.target : 0;
    const next = transact(session => {
      if (session.checkpoint !== paths.prep) return null;
      const posted = changeGold(applyMothStageExposure(session, secondsOnStage), income);
      return posted && settleNight(posted, income, success);
    });
    if (!next) return;
    navigate(next.checkpoint, { replace: true });
  }

  return <Screen title={`第 ${level.night} 夜 · 正式演出`} subtitle="演出界面样例 · 计时可用，耐心变化与收入为占位。"
    footer={<><Button onClick={() => setPaused(true)}>暂停</Button><Button onClick={() => finish(false)}>演示失败</Button>
      <Button primary disabled={!canDemoSuccess} onClick={() => finish(true)}>演示成功 →</Button></>}>
    <div className="show-grid">
      <Panel title="舞台" className="theatre">
        <div className="stage-grid">{game.stage.map((id, index) => <div key={index} className={level.stage.includes(index) ? 'position' : 'position locked'}>
          <span>演出位 {index + 1}</span>
          {level.stage.includes(index)
            ? <Placeholder label={id ? `${animalsById[id].name}立绘${cardHealth(game, id) === '伤残' ? ' · 伤残' : ''}` : '空演出位'} />
            : <small>未解锁</small>}
        </div>)}</div>
        {game.carried.length > 0 && <CardFan animals={game.carried.map(id => ({
          id,
          level: animalGrowth(game, id),
          status: cardHealth(game, id),
        }))} />}
      </Panel>
      <Panel title="演出时钟" className="show-side">
        <div className="clock" aria-hidden="true"><div className="clock-hand" style={{ rotate: `${progress * 360}deg` }} /></div>
        <p className="time-value">{Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</p>
        {game.mothBurnNight === game.night && <p role="status">白灯蛾已自灼受伤。</p>}
        {secondsLeft === 0 && <p role="status">计时结束，请选择演示结果。</p>}
        <dl className="facts"><div><dt>金币</dt><dd>{game.gold}</dd></div><div><dt>当夜净收入（占位）</dt><dd>0 / {level.target}</dd></div></dl>
        <h2>替补动物</h2>
        <div className="reserve-list">{reserves.length ? reserves.map(id => <span key={id}>{animalsById[id].name}</span>) : '暂无替补动物'}</div>
      </Panel>
      <Panel title="观众席" className="audience-panel">
        <div className="seats">{Array.from({ length: seatCount }, (_, index) => {
          const profile = audience.members[index]?.profile;
          const open = index < level.seats;
          return <div className={open ? 'seat' : 'seat locked'} key={index}>
            <strong>{index + 1} 号席{game.seats.includes(audienceSeatIds[index]) ? ' · 已升级' : ''}</strong>
            {profile ? <>
              <Placeholder label={profile.name} />
              <small>偏好 {profile.preferences.join('、')}</small>
              {profile.tagRequirements.length > 0 && <small>标签 {profile.tagRequirements.map(({ tag, count }) => `${tag}×${count}`).join('、')}</small>}
              <div role="meter" aria-label={`${index + 1} 号席初始耐心`} aria-valuemin={-100} aria-valuemax={100}
                aria-valuenow={profile.patience} className="patience" />
            </> : <span>{open ? '空席' : '未解锁'}</span>}
          </div>;
        })}</div>
      </Panel>
    </div>
    {(paused || menuPaused) && <Modal title="演出已暂停" close={resume}>
      <div className="actions"><Button primary onClick={resume}>继续演出</Button>
        <Link className="button" to={paths.prep} onClick={resume}>返回准备</Link><Link className="button" to={paths.home} onClick={resume}>返回主页</Link></div>
    </Modal>}
  </Screen>;
}
